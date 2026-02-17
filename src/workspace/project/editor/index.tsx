import OutlineSection from "@/components/custom/OutlineSection"
import SliderFrame from "@/components/custom/SliderFrame"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MAX_SLIDES_TO_GENERATE } from "@/configs/aiConfig"
import { firebaseDb } from "@/configs/firebaseConfig"
import { DUMMY_SLIDER, SLIDER_PROMPT } from "@/configs/prompts"
import type { ProjectDetail, Sliders } from "@/interface/types"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { InfoIcon } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"

function Editor() {
  const { projectId } = useParams();
  const [ projectDetail, setProjectDetail ] = useState<ProjectDetail>();
  const [ loadingOutline, setLoadingOutline ] = useState<boolean>(false);
  const [ sliders, setSliders ] = useState<Sliders[] | []>([])
  const [ slidesUpdatedAt, setSlidesUpdatedAt ] = useState<number>();
  const containerRef = useRef<HTMLDivElement | null>(null);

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
          // "Authorization": "Bearer YOUR_TOKEN" // Uncomment if your vLLM has an API key
        },
        body: JSON.stringify({
          model: "default-model", // e.g., "meta-llama/Llama-3-8B-Instruct"
          messages: [{ role: "user", content: prompt }, { role: "user", content: "/no_think"}],
          stream: true, // This enables the typing effect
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

              // Clean markdown and update state exactly like your previous code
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
      // Optional: Initialize sliders with all empty states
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

        // This makes sure that as soon as the single slide is generated it is updated to the db
        setSlidesUpdatedAt(Date.now());
      }
    }


    console.log("All slides generated");
    toast.success('All Slides are generated succesfully.')

    // Toggle this on to save to db after all slides are generated
    // For now, it is saved after each slide is generated
    // setSlidesUpdatedAt(Date.now());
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
    </div>
  )
}
export default Editor
