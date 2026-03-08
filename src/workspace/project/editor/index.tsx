import OutlineSection from "@/components/custom/OutlineSection"
import SliderFrame from "@/components/custom/SliderFrame"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { MAX_SLIDES_TO_GENERATE } from "@/configs/aiConfig"
import { firebaseDb } from "@/configs/firebaseConfig"
import { DUMMY_SLIDER, SLIDER_PROMPT } from "@/configs/prompts"
import type { ProjectDetail, Sliders } from "@/interface/types"
import { exportSlidesToPPTX } from "@/lib/pptx-export"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { FileDown, InfoIcon, Loader2 } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"

/**
 * Editor page component
 *
 * Displays generated slides and allows editing and exporting to PowerPoint.
 * Handles slide generation via streaming LLM API and manages slide state.
 */
function Editor() {
  const { projectId } = useParams();
  const [projectDetail, setProjectDetail] = useState<ProjectDetail>();
  const [loadingOutline, setLoadingOutline] = useState<boolean>(false);
  const [sliders, setSliders] = useState<Sliders[]>([]);
  const [slidesUpdatedAt, setSlidesUpdatedAt] = useState<number>();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [downloadLoading, setDownloadLoading] = useState<boolean>(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number | null>(null);

  // Fetch project details on mount
  useEffect(() => {
    const getProjectDetail = async () => {
      setLoadingOutline(true);
      const docRef = doc(firebaseDb, "projects", projectId ?? "");
      const docSnap = await getDoc(docRef);
      const data = docSnap.data() as ProjectDetail;

      if (!data) {
        console.log("Project Detail not found");
        setLoadingOutline(false);
        return;
      }

      console.log(`Project Details: ${JSON.stringify(data)}`);
      setProjectDetail(data);
      setLoadingOutline(false);
    };

    if (projectId) getProjectDetail();
  }, [projectId]);

  /**
   * Calls the LLM endpoint to generate slide HTML
   * Uses streaming for progressive UI updates (custom endpoint)
   * Falls back to Gemini via Firebase AI if no custom endpoint configured
   */
  const vllmSlideCall = useCallback(async (prompt: string, index: number) => {
    try {
      const customEndpoint = import.meta.env.VITE_CUSTOM_LLM_ENDPOINT;
      const llmAPIKey = import.meta.env.VITE_LLM_API_KEY;

      if (customEndpoint && llmAPIKey) {
        // Use custom OpenAI-compatible LLM endpoint with streaming
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };

        // Add OpenRouter authorization if API key is configured
        if (llmAPIKey) {
          headers["Authorization"] = `Bearer ${llmAPIKey}`;
        }

        const response = await fetch(`${customEndpoint}/chat/completions`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: "stepfun/step-3.5-flash:free",
            messages: [
              { role: "user", content: prompt },
              { role: "user", content: "/no_think" },
            ],
            stream: true,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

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
          const lines = chunk.split("\n").filter((line) => line.trim() !== "");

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

                // Throttle UI updates to avoid excessive re-renders
                pendingFinalText = finalText;
                if (Date.now() - lastUiUpdate > 120) scheduleFlush();
              }
            } catch {
              // Partial JSON chunks are expected, ignore and continue
            }
          }
        }

        // Final flush
        pendingFinalText = fullText
          .replace(/```html/g, "")
          .replace(/```/g, "")
          .trim();
        scheduleFlush();
      } else {
        // Fallback to Firebase AI (Gemini) - non-streaming
        const { geminiModel } = await import('@/configs/firebaseConfig');
        const result = await geminiModel.generateContent(prompt);
        const response = result.response;
        const text = response.text()
          .replace(/```html/g, "")
          .replace(/```/g, "")
          .trim();

        setSliders((prev: Sliders[]) => {
          const updated = prev ? [...prev] : [];
          updated[index] = { code: text };
          return updated;
        });
      }

      console.log("✅ Slide", index + 1, "complete");
    } catch (error) {
      console.error("❌ Error calling LLM for slide", index + 1, error);
    }
  }, []);

  /**
   * Generates all slides from the project outline
   * Uses dummy data in dev mode or calls LLM API in production
   */
  const generateSlides = useCallback(
    async (detail: ProjectDetail) => {
      if (!detail?.outline || detail.outline.length === 0) return;

      console.log("Starting slide generation");

      const viteDummyMode = import.meta.env.VITE_DUMMY_MODE;
      if (viteDummyMode === "true") {
        setSliders(detail.outline.map(() => ({ code: DUMMY_SLIDER })));
        setSlidesUpdatedAt(Date.now());
      } else {
        // Initialize sliders with empty states
        setSliders(detail.outline.map(() => ({ code: "" })));

        // Generate each slide sequentially
        const maxSlides = MAX_SLIDES_TO_GENERATE ?? 1000;
        for (let index = 0; index < detail.outline.length && index < maxSlides; index++) {
          const metaData = detail.outline[index];
          const prompt = SLIDER_PROMPT
            .replace("{DESIGN_STYLE}", detail?.designStyle?.designGuide ?? "")
            .replace("{COLORS_CODE}", JSON.stringify(detail?.designStyle?.colors))
            .replace("{METADATA}", JSON.stringify(metaData));

          console.log(`Generating slide: ${index + 1}`);
          await vllmSlideCall(prompt, index);
          console.log(`Finished slide: ${index + 1}`);

          // Trigger save after each slide completes
          setSlidesUpdatedAt(Date.now());
        }
      }

      console.log("All slides generated");
      toast.success("All Slides are generated successfully.");
    },
    [vllmSlideCall]
  );

  // Trigger slide generation when project details are loaded
  useEffect(() => {
    if (projectDetail && !projectDetail?.sliders?.length) {
      void generateSlides(projectDetail);
    } else {
      setSliders(projectDetail?.sliders ?? []);
    }
  }, [projectDetail, generateSlides]);

  // Auto-save slides to Firestore when updated
  useEffect(() => {
    const saveSlides = async () => {
      const refDoc = doc(firebaseDb, "projects", projectId ?? "");
      await setDoc(
        refDoc,
        { sliders: sliders },
        { merge: true }
      );
    };

    if (slidesUpdatedAt && projectId) {
      saveSlides();
    }
  }, [projectId, slidesUpdatedAt, sliders]);

  /**
   * Updates a specific slide's HTML code
   */
  const updateSliderCode = useCallback((index: number, updatedSlideCode: string) => {
    setSliders((prev: Sliders[]) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        code: updatedSlideCode,
      };
      return updated;
    });
    setSlidesUpdatedAt(Date.now());
  }, []);

  /**
   * Exports all slides to an editable PowerPoint file
   */
  const handleExportToPPT = async () => {
    if (!containerRef.current) return;

    setDownloadLoading(true);

    try {
      await exportSlidesToPPTX(containerRef.current, {
        filename: "MyProjectSlides_Editable",
        onProgress: (current: number, total: number) => {
          console.log(`Exporting slide ${current} of ${total}`);
        },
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
              isActive={activeSlideIndex === index}
              onActivate={setActiveSlideIndex}
            />
          ))}
        </div>
      </div>

      <Button
        onClick={handleExportToPPT}
        size={"lg"}
        className="fixed bottom-6 translate left-1/2 -translate-x-1/2"
        disabled={downloadLoading}
      >
        {downloadLoading ? <Loader2 className="animate-spin" /> : <FileDown />}
        Export to Editable PPT
      </Button>
    </div>
  );
}

export default Editor;
