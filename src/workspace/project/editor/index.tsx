import OutlineSection from "@/components/custom/OutlineSection"
import SliderFrame from "@/components/custom/SliderFrame"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MAX_SLIDES_TO_GENERATE } from "@/configs/aiConfig"
import { firebaseDb, geminiLiveModel } from "@/configs/firebaseConfig"
import { DUMMY_SLIDER, SLIDER_PROMPT } from "@/configs/prompts"
import type { Outline, ProjectDetail, Sliders } from "@/interface/types"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { InfoIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"

function Editor() {
  const { projectId } = useParams();
  const [ projectDetail, setProjectDetail ] = useState<ProjectDetail>();
  const [ loadingOutline, setLoadingOutline ] = useState<boolean>(false);
  const [ sliders, setSliders ] = useState<Sliders[] | []>([])
  const [ slidesUpdatedAt, setSlidesUpdatedAt ] = useState<number>();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [downloadLoading, setDownloadLoading] = useState<boolean>(false);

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

  const generateSlides = async() => {
    if (!projectDetail?.outline || projectDetail.outline.length === 0) return;

    console.log('Starting slide generation');

    const viteDummyMode = import.meta.env.VITE_DUMMY_MODE;
    if (viteDummyMode === 'true') {
      setSliders(projectDetail.outline.map(() => { return {code: DUMMY_SLIDER} }));
      setSlidesUpdatedAt(Date.now());
    } else {
      // Optional: Initialize sliders with all empty states
      setSliders(projectDetail.outline.map(() => { return {code: ""} }));
      
      for (let index=0; index < projectDetail.outline.length && index < (MAX_SLIDES_TO_GENERATE ?? 1000); index++) {
        const metaData = projectDetail.outline[index];
        const prompt = SLIDER_PROMPT  
          .replace("{DESIGN_STYLE}", projectDetail?.designStyle?.designGuide ?? "")
          .replace("{COLORS_CODE}", JSON.stringify(projectDetail?.designStyle?.colors))
          .replace("{METADATA}", JSON.stringify(metaData));
  
        console.log(`Generating slide: ${index+1}`);
        
        await vllmSlideCall(prompt, index); // wait for one slide to finish before calling next
        console.log(`Finished slide: ${index+1}`);
  
        // This makes sure that as soon as the single slide is generated it is updated to the db
        setSlidesUpdatedAt(Date.now());
      }
    }
    

    console.log("All slides generated");

    // Toggle this on to save to db after all slides are generated
    // For now, it is saved after each slide is generated
    // setSlidesUpdatedAt(Date.now());
  }

  useEffect(() => {
    if (projectDetail && !projectDetail?.sliders?.length) {
        generateSlides();
    } else {
        setSliders(projectDetail?.sliders ?? [])
    }
}, [projectDetail])



  const geminiSlideCall = async (prompt: string, index: number) => {
    try {
      const session = await geminiLiveModel.connect();
      await session.send(prompt);

      let text = "";

      // Read stream
      for await (const message of session.receive()) {
          if (message.type === "serverContent") {
              const parts = message.modelTurn?.parts;
              if (parts && parts.length > 0) {
                  text += parts?.map((p) => p.text).join("");

                  const finalText = text
                      .replace(/```html/g, "")
                      .replace(/```/g, "")
                      .trim();

                  // Live update the slider
                  setSliders((prev: Sliders[]) => {
                      const updated = prev ? [...prev] : [];
                      updated[index] = { code: finalText };
                      return updated;
                  });
              }

              if (message.turnComplete) {
                  console.log("✅ Slide", index + 1, "complete");
                  break; // important: exit loop when done
              }
          }
      }

      session.close();
      
    } catch (error) {
      console.error("❌ Error generating slide", index + 1, error);
    }
  }

  const vllmSlideCall = async (prompt: string, index: number) => {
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

              setSliders((prev: Sliders[]) => {
                const updated = prev ? [...prev] : [];
                updated[index] = { code: finalText };
                return updated;
              });
            }
          } catch (e) {
            // Sometimes chunks are partial JSON, we ignore and wait for the next
          }
        }
      }

      console.log("✅ Slide", index + 1, "complete");

    } catch (error) {
      console.error("❌ Error calling vLLM for slide", index + 1, error);
    }
  };


  useEffect(() => {
    const saveSlides = async() => {
      const refDoc = doc(firebaseDb, "projects", projectId ?? '');
      await setDoc(refDoc, {
        sliders: sliders
      }, {
        merge: true
      })
    }

    if (slidesUpdatedAt) {
      saveSlides();
    }
  }, [slidesUpdatedAt])

  const updateSliderCode = (updatedSlideCode: string, index: number) => {
    setSliders((prev: Sliders[]) => {
      const updated = [...prev]
      updated[index] = {
        ...updated[index],
        code: updatedSlideCode
      }
      return updated;
    });
    setSlidesUpdatedAt(Date.now());
  }

  const exportAllIframesToPPT = async () => {
    return "TO BE IMPLEMENTED"
  }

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
              slide={slide}
              key={index}
              colors={projectDetail?.designStyle?.colors ?? null}
              setUpdateSlider={(updateSlideCode: string) => updateSliderCode(updateSlideCode, index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
export default Editor
