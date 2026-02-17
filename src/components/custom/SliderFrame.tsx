import { DEFAULT_HTML_TEMPLATE } from "@/configs/prompts";
import type { DesignColors } from "@/interface/types"
import React, { useEffect, useMemo, useRef, useState } from "react";
import FloatingActionTool from "./FloatingActionTool";



type SliderFrameProps = {
  index: number,
  slide: { code: string },
  colors: DesignColors | null,
  onUpdateSlider: (index: number, updateSlideCode: string) => void
}

const IFRAME_ROOT_ID = "__ppt_slide_root__";

function SliderFrame({ index, slide, colors, onUpdateSlider }: SliderFrameProps) {
  
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);
  const [iframeReady, setIframeReady] = useState(false);
  const pendingCodeRef = useRef<string>("");
  const rafIdRef = useRef<number | null>(null);

  const [ cardPosition, setCardPosition ] = useState<{x: number, y: number} | null>(null);
  const [ loading, setLoading ] = useState(false);

  const iframeBootstrapHtml = useMemo(() => {
    const safeColors = JSON.stringify(colors ?? {});

    // Load all external libs once; then update slide HTML via postMessage.
    const body = `
<body class="m-0 p-0 bg-white">
  <div id="${IFRAME_ROOT_ID}"></div>
  <script>
    (function () {
      var ROOT_ID = ${JSON.stringify(IFRAME_ROOT_ID)};

      function setSlideHtml(html) {
        var root = document.getElementById(ROOT_ID);
        if (!root) return;
        root.innerHTML = html || "";

        // Best-effort re-init for libs that rely on DOMContentLoaded.
        try { if (typeof window.initFlowbite === "function") window.initFlowbite(); } catch (e) {}
        try { if (window.AOS && typeof window.AOS.refreshHard === "function") window.AOS.refreshHard(); } catch (e) {}
        try { if (window.AOS && typeof window.AOS.refresh === "function") window.AOS.refresh(); } catch (e) {}
        try { if (window.tailwind && typeof window.tailwind.refresh === "function") window.tailwind.refresh(); } catch (e) {}
      }

      window.addEventListener("message", function (event) {
        var data = event && event.data;
        if (!data || data.type !== "PPT_SLIDE_UPDATE") return;
        setSlideHtml(data.code);
      });

      // Let parent know iframe is ready.
      try { window.parent && window.parent.postMessage({ type: "PPT_IFRAME_READY" }, "*"); } catch (e) {}
    })();
  </script>
</body>
    `.trim();

    return DEFAULT_HTML_TEMPLATE
      .replace("{colorCodes}", safeColors)
      .replace("{code}", body);
  }, [colors]);

  const postSlideUpdate = (code: string) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: "PPT_SLIDE_UPDATE", code }, "*");
  };
  
  useEffect(() => {
      const iframe = iframeRef.current;
      const doc = iframe?.contentDocument;
      if (!iframe || !doc) return;

      // (Re)bootstrap the iframe document (loads Tailwind/Flowbite/etc once).
      doc.open();
      doc.write(iframeBootstrapHtml);
      doc.close();

      let hoverEl: HTMLElement | null = null;
      let selectedEl: HTMLElement | null = null;

      const pickEditableTarget = (el: HTMLElement) => {
        // Avoid selecting the iframe document container itself.
        const tag = el.tagName?.toLowerCase?.() ?? "";
        if (tag === "html" || tag === "body") return null;
        if (el.id === IFRAME_ROOT_ID) return null;

        // For non-text elements, try to select a sensible parent.
        if (["img", "svg", "path"].includes(tag)) {
          const parent =
            (el.closest("p,span,div,h1,h2,h3,h4,h5,h6,li,button") as HTMLElement | null) ??
            el.parentElement;
          return parent ?? el;
        }

        return el;
      };

      const handleMouseOver = (e: MouseEvent) => {
          if (selectedEl) return;
          const target = e.target as HTMLElement;
          if (hoverEl && hoverEl !== target) hoverEl.style.outline = "";
          hoverEl = target;
          hoverEl.style.outline = "2px dotted blue";
      };

      const handleMouseOut = () => {
          if (selectedEl) return;
          if (hoverEl) {
              hoverEl.style.outline = "";
              hoverEl = null;
          }
      };

      const handleClick = (e: MouseEvent) => {
          const rawTarget = e.target as HTMLElement;
          const target = pickEditableTarget(rawTarget);
          if (!target) return;

          if (selectedEl && selectedEl !== target) {
              selectedEl.style.outline = '';
              selectedEl.removeAttribute('contenteditable')
          }

          selectedEl = target;

          selectedElRef.current = target;


          if (selectedEl && selectedEl !== target) {
              selectedEl.style.outline = "";
              selectedEl.removeAttribute("contenteditable");
          }

          selectedEl = target;
          selectedEl.style.outline = "2px solid blue";
          selectedEl.setAttribute("contenteditable", "true");
          selectedEl.focus();

          console.log("Selected element:", selectedEl);
          // ✅ Attach blur event dynamically
          // selectedEl?.addEventListener("blur", handleBlur);

          // ✅ Calculate position relative to iframe container
          const rect = target.getBoundingClientRect();
          const iframeRect = iframe.getBoundingClientRect();
          const wrapperRect = wrapperRef.current?.getBoundingClientRect();

          // Position relative to wrapper so the overlay isn't clipped weirdly.
          const baseLeft = wrapperRect ? (iframeRect.left - wrapperRect.left) : 0;
          const baseTop = wrapperRect ? (iframeRect.top - wrapperRect.top) : 0;

          setCardPosition({
            x: baseLeft + rect.left + rect.width / 2,
            y: baseTop + rect.bottom
          })

      };

      const handleBlur = () => {
          if (selectedEl) {
              console.log("Final edited element:", selectedEl.outerHTML);
              const updatedSliderCode = iframe.contentDocument?.body?.innerHTML
              console.log(updatedSliderCode);
              onUpdateSlider(index, updatedSliderCode ?? "")
          }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === "Escape" && selectedEl) {
              selectedEl.style.outline = "";
              selectedEl.removeAttribute("contenteditable");
              selectedEl.removeEventListener("blur", handleBlur);
              selectedEl = null;

          }
      };

      // Attach listeners after the iframe document is ready.
      // Use capture so we still see clicks even if slide JS calls stopPropagation().
      const attach = () => {
        const liveDoc = iframe.contentDocument;
        if (!liveDoc) return;

        liveDoc.addEventListener("mouseover", handleMouseOver, true);
        liveDoc.addEventListener("mouseout", handleMouseOut, true);
        liveDoc.addEventListener("click", handleClick, true);
        liveDoc.addEventListener("keydown", handleKeyDown, true);
      };

      const detach = () => {
        const liveDoc = iframe.contentDocument;
        if (!liveDoc) return;

        liveDoc.removeEventListener("mouseover", handleMouseOver, true);
        liveDoc.removeEventListener("mouseout", handleMouseOut, true);
        liveDoc.removeEventListener("click", handleClick, true);
        liveDoc.removeEventListener("keydown", handleKeyDown, true);
      };

      const attachTimer = window.setTimeout(attach, 0);

      // ✅ Cleanup listeners on unmount
      return () => {
          window.clearTimeout(attachTimer);
          detach();
      };
  }, [iframeBootstrapHtml, index, onUpdateSlider]);

  // Mark iframe ready when it signals readiness or when the iframe load event fires.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event?.data?.type === "PPT_IFRAME_READY") {
        setIframeReady(true);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Stream updates into the iframe without reloading it (throttled to animation frames).
  useEffect(() => {
    pendingCodeRef.current = slide?.code ?? "";
    if (!iframeReady) return;

    if (rafIdRef.current != null) return;

    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      postSlideUpdate(pendingCodeRef.current);
    });
  }, [iframeReady, slide?.code]);

  const handleAIChange = async (userAIPrompt: string) => {
    console.log(userAIPrompt);
    setLoading(true);
    const selectedEl = selectedElRef.current;
    const iframe = iframeRef.current;

    if (!selectedEl || !iframe) return;

    // Get the current HTML of the selected element
    const oldHTML = selectedEl.outerHTML;

    // Build AI prompt
    const prompt = `
      Regenerate or rewrite the following HTML code based on the user instruction:
      "User Instruction is: ${userAIPrompt}"
      HTML Code:
      ${oldHTML}
      Important to give only the HTML code without any explanations or instructions.
    `;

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
          stream: false, // no need to stream for this case
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const apiResult = await response.json();
      console.log(apiResult);
      // The API result is already parsed as JSON (apiResult). Typically, with OpenAI-compatible chat completions, the final text is in apiResult.choices[0].message.content.
      let newHTML = (apiResult.choices?.[0]?.message?.content ?? "").trim();

      // We are using qwen thinking models so lets do this postprocessing as a safety
      // 1️⃣ Remove <think>...</think> blocks
      newHTML = newHTML.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

      // 2️⃣ Remove ```html code fences
      newHTML = newHTML
        .replace(/^```html\s*/i, "")
        .replace(/```$/i, "")
        .trim();


      console.log(newHTML)

      // ✅ Replace only the selected element
      const tempDiv = iframe.contentDocument?.createElement("div");
      if (tempDiv) {
        tempDiv.innerHTML = newHTML;
        const newNode = tempDiv.firstElementChild;

        if (newNode && selectedEl.parentNode) {
          selectedEl.parentNode.replaceChild(newNode, selectedEl);
          selectedElRef.current = newNode as HTMLElement;
          console.log("✅ Element replaced successfully");
        }
      }
    } catch (err) {
      console.error("AI generation failed:", err);
    } finally {
      setLoading(false);
    }
  }


  return (
      <div className='mb-5 relative' ref={wrapperRef}>
          <iframe
              ref={iframeRef}
              className="w-[800px] h-[500px] border-0 rounded-2xl"
              sandbox="allow-scripts allow-same-origin allow-modals allow-forms allow-popups" // ✅ full sandbox permissions
              onLoad={() => setIframeReady(true)}
          />

          <FloatingActionTool
            position={cardPosition} onClose={() => setCardPosition(null)}
            loading={loading}
            handleAIChange={handleAIChange}
            />
      </div>
  );

}
export default React.memo(SliderFrame)