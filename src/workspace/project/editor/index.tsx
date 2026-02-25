import OutlineSection from "@/components/custom/OutlineSection"
import SliderFrame from "@/components/custom/SliderFrame"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { MAX_SLIDES_TO_GENERATE } from "@/configs/aiConfig"
import { firebaseDb } from "@/configs/firebaseConfig"
import { DUMMY_SLIDER, SLIDER_PROMPT } from "@/configs/prompts"
import type { ProjectDetail, Sliders } from "@/interface/types"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { FileDown, InfoIcon, Loader2 } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import PptxGenJS from "pptxgenjs";


// Helper to convert CSS color to PowerPoint hex format
function cssColorToPptxHex(color: string): string {
  if (color.startsWith('#')) {
    return color.replace('#', '');
  }
  if (color.startsWith('rgb')) {
    const match = color.match(/\d+/g);
    if (match) {
      const [r, g, b] = match.map(Number);
      return ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
    }
  }
  // Default colors for common CSS color names
  const colorMap: Record<string, string> = {
    'white': 'FFFFFF',
    'black': '000000',
    'red': 'FF0000',
    'blue': '0000FF',
    'green': '008000',
    'yellow': 'FFFF00',
    'gray': '808080',
    'grey': '808080',
  };
  return colorMap[color.toLowerCase()] || '000000';
}

// Helper to extract background color from element
function getBackgroundColor(element: HTMLElement): string | null {
  const bgColor = window.getComputedStyle(element).backgroundColor;
  if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
    return cssColorToPptxHex(bgColor);
  }
  return null;
}

// Helper to extract text color
function getTextColor(element: HTMLElement): string {
  const color = window.getComputedStyle(element).color;
  return cssColorToPptxHex(color);
}

// Helper to get font size in points
function getFontSize(element: HTMLElement): number {
  const fontSize = window.getComputedStyle(element).fontSize;
  // Convert px to points (1pt = 1.333px approximately)
  const pxSize = parseFloat(fontSize);
  return Math.round(pxSize * 0.75);
}

// Helper to check if element is bold
function isBold(element: HTMLElement): boolean {
  const fontWeight = window.getComputedStyle(element).fontWeight;
  return parseInt(fontWeight) >= 600 || fontWeight === 'bold';
}

// Helper to check if element is italic
function isItalic(element: HTMLElement): boolean {
  return window.getComputedStyle(element).fontStyle === 'italic';
}

// Helper to get element position and size relative to slide
function getElementBounds(element: HTMLElement, container: HTMLElement) {
  const containerRect = container.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();
  
  // Convert to inches (PowerPoint uses inches)
  // Slide is typically 10" x 5.625" (16:9 aspect ratio)
  const slideWidth = 10;
  const slideHeight = 5.625;
  
  return {
    x: ((elementRect.left - containerRect.left) / containerRect.width) * slideWidth,
    y: ((elementRect.top - containerRect.top) / containerRect.height) * slideHeight,
    w: (elementRect.width / containerRect.width) * slideWidth,
    h: (elementRect.height / containerRect.height) * slideHeight,
  };
}

function Editor() {
  const { projectId } = useParams();
  const [ projectDetail, setProjectDetail ] = useState<ProjectDetail>();
  const [ loadingOutline, setLoadingOutline ] = useState<boolean>(false);
  const [ sliders, setSliders ] = useState<Sliders[] | []>([])
  const [ slidesUpdatedAt, setSlidesUpdatedAt ] = useState<number>();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ downloadLoading, setDownloadLoading ] = useState<boolean>(false);

  useEffect(() => {
    const getProjectDetail = async() => {
      setLoadingOutline(true);
      const docRef = doc(firebaseDb, "projects", projectId ?? '');
      const docSnap = await getDoc(docRef);
      const data = docSnap.data() as ProjectDetail;
      if (!data) {
        console.log('Project Detail not found');
        return;
      } else {
        console.log(`Project Details: ${JSON.stringify(data)}`)
        setProjectDetail(data);
      }
      setLoadingOutline(false);
    }
        
    if (projectId) getProjectDetail();
  }, [projectId])

  const vllmSlideCall = useCallback(async (prompt: string, index: number) => {
    try {
      const customEndpoint = import.meta.env.VITE_CUSTOM_LLM_ENDPOINT;
      const response = await fetch(`${customEndpoint}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "default-model", // FIXME Change as per customEndpoint config
          messages: [{ role: "user", content: prompt }, { role: "user", content: "/no_think"}],
          stream: true,
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      let lastUiUpdate = 0;
      let scheduled = false;
      let pendingFinalText = "";

      const flush = () => {
        scheduled = false;
        lastUiUpdate = Date.now();
        const finalText = pendingFinalText;
        setSliders((prev: Sliders[]) => {
          const updated = prev ? [...prev] : [];
          updated[index] = { code: finalText };
          return updated;
        });
      };

      const scheduleFlush = () => {
        if (scheduled) return;
        scheduled = true;
        if (typeof window !== "undefined" && "requestAnimationFrame" in window) {
          window.requestAnimationFrame(flush);
        } else {
          setTimeout(flush, 0);
        }
      };

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // OpenAI format sends data as: data: {"choices": [{"delta": {"content": "..."}}]}
        const lines = chunk.split("\n").filter(line => line.trim() !== "");

        for (const line of lines) {
          const message = line.replace(/^data: /, "");
          if (message === "[DONE]") break;

          try {
            const parsed = JSON.parse(message);
            const content = parsed.choices[0].delta.content;
            
            if (content) {
              fullText += content;
              const finalText = fullText
                .replace(/```html/g, "")
                .replace(/```/g, "")
                .trim();

              // Live update (throttled) to avoid excessive re-renders.
              pendingFinalText = finalText;
              if (Date.now() - lastUiUpdate > 120) scheduleFlush();
            }
          } catch {
            // Sometimes chunks are partial JSON, we ignore and wait for the next
          }
        }
      }

      pendingFinalText = fullText
        .replace(/```html/g, "")
        .replace(/```/g, "")
        .trim();
      scheduleFlush();

      console.log("✅ Slide", index + 1, "complete");

    } catch (error) {
      console.error("❌ Error calling vLLM for slide", index + 1, error);
    }
  }, []);

  const generateSlides = useCallback(async(detail: ProjectDetail) => {
    if (!detail?.outline || detail.outline.length === 0) return;

    console.log('Starting slide generation');

    const viteDummyMode = import.meta.env.VITE_DUMMY_MODE;
    if (viteDummyMode === 'true') {
      setSliders(detail.outline.map(() => { return {code: DUMMY_SLIDER} }));
      setSlidesUpdatedAt(Date.now());
    } else {
      // Calling AI service for slide generation, initialize sliders with all empty states
      setSliders(detail.outline.map(() => { return {code: ""} }));

      for (let index=0; index < detail.outline.length && index < (MAX_SLIDES_TO_GENERATE ?? 1000); index++) {
        const metaData = detail.outline[index];
        const prompt = SLIDER_PROMPT
          .replace("{DESIGN_STYLE}", detail?.designStyle?.designGuide ?? "")
          .replace("{COLORS_CODE}", JSON.stringify(detail?.designStyle?.colors))
          .replace("{METADATA}", JSON.stringify(metaData));

        console.log(`Generating slide: ${index+1}`);
        await vllmSlideCall(prompt, index); // wait for one slide to finish before calling next
        console.log(`Finished slide: ${index+1}`);

        // Saves the slides to db right after it finishes
        setSlidesUpdatedAt(Date.now());
      }
    }

    console.log("All slides generated");
    toast.success('All Slides are generated succesfully.')
  }, [vllmSlideCall])

  useEffect(() => {
    if (projectDetail && !projectDetail?.sliders?.length) {
      void generateSlides(projectDetail);
    } else {
      setSliders(projectDetail?.sliders ?? [])
    }
  }, [projectDetail, generateSlides])

  useEffect(() => {
    const saveSlides = async() => {
      const refDoc = doc(firebaseDb, "projects", projectId ?? '');
      await setDoc(refDoc, {
        sliders: sliders
      }, {
        merge: true
      })
    }

    if (slidesUpdatedAt && projectId) {
      saveSlides();
    }
  }, [projectId, slidesUpdatedAt, sliders])

  const updateSliderCode = useCallback((index: number, updatedSlideCode: string) => {
    setSliders((prev: Sliders[]) => {
      const updated = [...prev]
      updated[index] = {
        ...updated[index],
        code: updatedSlideCode
      }
      return updated;
    });
    setSlidesUpdatedAt(Date.now());
  }, [])


  // ===============================
  // 🎨 COLOR UTILITIES
  // ===============================

  function cssColorToPptxHex(color: string): string {
    if (!color) return "000000";

    if (color.startsWith("#")) {
      return color.replace("#", "");
    }

    if (color.startsWith("rgb")) {
      const match = color.match(/\d+/g);
      if (match) {
        const [r, g, b] = match.map(Number);
        return ((r << 16) | (g << 8) | b)
          .toString(16)
          .padStart(6, "0")
          .toUpperCase();
      }
    }

    return "000000";
  }


  // ===============================
  // 🎨 BACKGROUND PARSER
  // ===============================

  function getElementBackground(element: HTMLElement) {
    const style = window.getComputedStyle(element);
    const bgColor = style.backgroundColor;
    const bgImage = style.backgroundImage;

    // Solid color
    if (
      bgColor &&
      bgColor !== "rgba(0, 0, 0, 0)" &&
      bgColor !== "transparent"
    ) {
      return {
        type: "solid",
        color: cssColorToPptxHex(bgColor),
      };
    }

    // Gradient
    if (bgImage && bgImage.includes("gradient")) {
      return {
        type: "gradient",
        value: bgImage,
      };
    }

    return null;
  }

  function resolveCssColor(color: string, element: HTMLElement): string {
    if (color.startsWith("var(")) {
      const varName = color.match(/var\((--[^)]+)\)/)?.[1];
      if (!varName) return "000000";

      const resolved = getComputedStyle(element).getPropertyValue(varName);
      return cssColorToPptxHex(resolved.trim());
    }

    return cssColorToPptxHex(color);
  }

  function parseCssGradientToPptx(bgImage: string, element: HTMLElement) {
    const rawColors = bgImage
      .replace(/linear-gradient|\(|\)/g, "")
      .split(",")
      .slice(1) // remove direction
      .map(c => c.trim());

    if (rawColors.length < 2) return null;

    const stops = rawColors.map((c, i) => ({
      color: resolveCssColor(c, element),
      position: i === 0 ? 0 : 100,
    }));

    return {
      gradient: "linear",
      stops,
      angle: 45,
    };
  }



  // ===============================
  // ✍️ TEXT STYLE UTILITIES
  // ===============================

  function getFontSize(element: HTMLElement): number {
    const px = parseFloat(window.getComputedStyle(element).fontSize);
    return Math.round(px * 0.75); // px → pt
  }

  function getTextColor(element: HTMLElement): string {
    const color = window.getComputedStyle(element).color;
    return cssColorToPptxHex(color);
  }

  function isBold(element: HTMLElement): boolean {
    const weight = window.getComputedStyle(element).fontWeight;
    return parseInt(weight) >= 600 || weight === "bold";
  }

  function isItalic(element: HTMLElement): boolean {
    return window.getComputedStyle(element).fontStyle === "italic";
  }



  // ===============================
  // 📐 POSITION CALCULATOR
  // ===============================

  function getElementBounds(element: HTMLElement, container: HTMLElement) {
    const containerRect = container.getBoundingClientRect();
    const rect = element.getBoundingClientRect();

    const slideWidth = 10;
    const slideHeight = 5.625;

    return {
      x: ((rect.left - containerRect.left) / containerRect.width) * slideWidth,
      y: ((rect.top - containerRect.top) / containerRect.height) * slideHeight,
      w: (rect.width / containerRect.width) * slideWidth,
      h: (rect.height / containerRect.height) * slideHeight,
    };
  }


  // ===============================
  // 🟦 SHAPE RENDERER
  // ===============================

  function addShapeElement(
    slide: any,
    element: HTMLElement,
    container: HTMLElement
  ) {
    const bounds = getElementBounds(element, container);
    const bg = getElementBackground(element);
    if (!bg) return;

    if (bg.type === "solid") {
      slide.addShape("rect", {
        ...bounds,
        fill: { color: bg.color },
        line: { type: "none" },
      });
    }

    if (bg.type === "gradient") {
      const parsed = parseCssGradientToPptx(bg.value);
      if (!parsed) return;

      slide.addShape("rect", {
        ...bounds,
        fill: {
          type: "gradient",
          gradient: parsed.gradient,
          stops: parsed.stops,
          angle: parsed.angle,
        },
        line: { type: "none" },
      });
    }
  }


  // ===============================
  // 🖼 IMAGE RENDERER
  // ===============================

  async function addImageElement(
    slide: any,
    element: HTMLImageElement,
    container: HTMLElement
  ) {
    const bounds = getElementBounds(element, container);
    const src = element.src;
    if (!src) return;

    slide.addImage({
      path: src,
      ...bounds,
    });
  }


  // ===============================
  // 📝 TEXT RENDERER
  // ===============================

  function addTextElement(
    slide: any,
    element: HTMLElement,
    container: HTMLElement
  ) {
    if (!element.textContent?.trim()) return;

    const bounds = getElementBounds(element, container);

    const textAlign = window.getComputedStyle(element).textAlign;
    let align: "left" | "center" | "right" = "left";
    if (textAlign === "center") align = "center";
    if (textAlign === "right") align = "right";

    slide.addText(element.textContent.trim(), {
      ...bounds,
      fontSize: getFontSize(element),
      color: getTextColor(element),
      bold: isBold(element),
      italic: isItalic(element),
      align,
      valign: "top",
    });
  }


  const exportAllIframesToPPT = async () => {
    if (!containerRef.current) return;

    setDownloadLoading(true);

    try {
      const pptx = new PptxGenJS();
      pptx.layout = "LAYOUT_16x9";

      const iframes = containerRef.current.querySelectorAll("iframe");

      for (let i = 0; i < iframes.length; i++) {
        const iframe = iframes[i] as HTMLIFrameElement;
        const doc = iframe.contentDocument;
        if (!doc) continue;

        const slideContainer =
          doc.querySelector("body > div") || doc.body;
        if (!slideContainer) continue;

        const slide = pptx.addSlide();

        // 1️⃣ BACKGROUNDS FIRST
        const allDivs = slideContainer.querySelectorAll("div");
        allDivs.forEach((div) => {
          addShapeElement(
            slide,
            div as HTMLElement,
            slideContainer as HTMLElement
          );
        });

        // 2️⃣ IMAGES
        const images = slideContainer.querySelectorAll("img");
        for (const img of Array.from(images)) {
          await addImageElement(
            slide,
            img as HTMLImageElement,
            slideContainer as HTMLElement
          );
        }

        // 3️⃣ TEXT LAST
        const textElements = slideContainer.querySelectorAll(
          "h1, h2, h3, h4, h5, h6, p, span, li"
        );

        textElements.forEach((el) => {
          addTextElement(
            slide,
            el as HTMLElement,
            slideContainer as HTMLElement
          );
        });
      }

      await pptx.writeFile({
        fileName: "MyProjectSlides_Editable.pptx",
      });

      toast.success("Editable PowerPoint exported successfully!");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export PowerPoint.");
    } finally {
      setDownloadLoading(false);
    }
  };

  return (
    <div>
      {MAX_SLIDES_TO_GENERATE && (
        <div className="flex items-center justify-center mt-4">
          <Alert variant={"destructive"} className="max-w-lg">
            <InfoIcon />
            <AlertDescription>
              This is Application Demo, Maximum {MAX_SLIDES_TO_GENERATE} slider can be generated.
            </AlertDescription>
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-5 p-8 gap-8">
        <div className="col-span-2 h-screen overflow-auto">
          <OutlineSection 
            loading={loadingOutline} 
            outline={projectDetail?.outline || []} 
            onOutlineUpdate={() => {}}
          />
        </div>
        <div className="col-span-3 h-screen overflow-auto" ref={containerRef}>
          {sliders?.map((slide: Sliders, index: number) => (
            <SliderFrame 
              index={index}
              slide={slide}
              key={index}
              colors={projectDetail?.designStyle?.colors ?? null}
              onUpdateSlider={updateSliderCode}
            />
          ))}
        </div>
      </div>

      <Button onClick={exportAllIframesToPPT} 
        size={'lg'} 
        className="fixed bottom-6 translate left-1/2 -translate-x-1/2"
        disabled={downloadLoading}
      >
        {downloadLoading ? <Loader2 className="animate-spin" /> :
          <FileDown />
        }  
        Export to Editable PPT        
      </Button>
    </div>
  )
}
export default Editor
