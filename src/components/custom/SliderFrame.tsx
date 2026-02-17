import { DEFAULT_HTML_TEMPLATE } from "@/configs/prompts";
import type { DesignColors } from "@/interface/types"
import React, { useEffect, useMemo, useRef, useState } from "react";



type SliderFrameProps = {
  index: number,
  slide: { code: string },
  colors: DesignColors | null,
  onUpdateSlider: (index: number, updateSlideCode: string) => void
}

const IFRAME_ROOT_ID = "__ppt_slide_root__";

function SliderFrame({ index, slide, colors, onUpdateSlider }: SliderFrameProps) {
  
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);
  const [iframeReady, setIframeReady] = useState(false);
  const pendingCodeRef = useRef<string>("");
  const rafIdRef = useRef<number | null>(null);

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
          e.stopPropagation(); // ✅ allow editing text inside
          const target = e.target as HTMLElement;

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
          void iframeRect; // (kept for future floating tools)
          void rect;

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

      // Attach listeners (event delegation) once body exists.
      doc.body?.addEventListener("mouseover", handleMouseOver);
      doc.body?.addEventListener("mouseout", handleMouseOut);
      doc.body?.addEventListener("click", handleClick);
      doc.body?.addEventListener("keydown", handleKeyDown);

      // ✅ Cleanup listeners on unmount
      return () => {
          doc.body?.removeEventListener("mouseover", handleMouseOver);
          doc.body?.removeEventListener("mouseout", handleMouseOut);
          doc.body?.removeEventListener("click", handleClick);
          doc.body?.removeEventListener("keydown", handleKeyDown);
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


  return (
      <div className='mb-5'>
          <iframe
              ref={iframeRef}
              className="w-[800px] h-[500px] border-0 rounded-2xl"
              sandbox="allow-scripts allow-same-origin allow-modals allow-forms allow-popups" // ✅ full sandbox permissions
              onLoad={() => setIframeReady(true)}
          />

          {/* <FloatingActionTool position={cardPosition}
              onClose={() => setCardPosition(null)}
              loading={loading}
              handleAiChange={(value: string) => handleAiSectionChange(value)}
          /> */}
      </div>
  );

}
export default React.memo(SliderFrame)