import { DEFAULT_HTML_TEMPLATE } from "@/configs/prompts";
import type { DesignColors } from "@/interface/types"
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import FloatingActionTool from "./FloatingActionTool";



type SliderFrameProps = {
  index: number,
  slide: { code: string },
  colors: DesignColors | null,
  onUpdateSlider: (index: number, updateSlideCode: string) => void,
  isActive: boolean,
  onActivate: (index: number) => void
}

const IFRAME_ROOT_ID = "__ppt_slide_root__";

// Strips any editor outline styles before we read innerHTML back.
// This prevents baked-in "outline: 2px solid blue" from being saved
// and re-rendered on the next postMessage update.
function getCleanInnerHTML(doc: Document): string {
  const root = doc.getElementById(IFRAME_ROOT_ID);
  if (!root) return doc.body.innerHTML;

  // Temporarily remove outline from every element that has one set by us.
  const styled = root.querySelectorAll<HTMLElement>('[style*="outline"]');
  const saved: { el: HTMLElement; outline: string }[] = [];
  styled.forEach((el) => {
    saved.push({ el, outline: el.style.outline });
    el.style.outline = "";
  });

  const html = root.innerHTML;

  // Restore so the UI doesn't flicker.
  saved.forEach(({ el, outline }) => {
    el.style.outline = outline;
  });

  return html;
}

function SliderFrame({ index, slide, colors, onUpdateSlider, isActive, onActivate }: SliderFrameProps) {

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);
  const [iframeReady, setIframeReady] = useState(false);
  const pendingCodeRef = useRef<string>("");
  const rafIdRef = useRef<number | null>(null);

  const [ cardPosition, setCardPosition ] = useState<{x: number, y: number} | null>(null);
  const [ loading, setLoading ] = useState(false);

  // Track if this slide is currently active (has selection)
  const isSlideActiveRef = useRef(false);
  // Track if we're in the middle of an AI operation (to prevent blur from firing)
  const isProcessingAIRef = useRef(false);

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

  // Helper: deselect whatever is currently selected, cleaning up all visual
  // indicators and DOM attributes. Safe to call even when nothing is selected.
  const clearSelection = useCallback(() => {
    const el = selectedElRef.current;
    if (el && el.parentNode) {
      el.style.outline = "";
      el.removeAttribute("contenteditable");
    }
    selectedElRef.current = null;
    isSlideActiveRef.current = false;
    setCardPosition(null);
  }, []);
  
  useEffect(() => {
      const iframe = iframeRef.current;
      const doc = iframe?.contentDocument;
      if (!iframe || !doc) return;

      // (Re)bootstrap the iframe document (loads Tailwind/Flowbite/etc once).
      doc.open();
      doc.write(iframeBootstrapHtml);
      doc.close();

      let hoverEl: HTMLElement | null = null;

      const pickEditableTarget = (el: HTMLElement) => {
        // Avoid selecting the iframe document container itself.
        const tag = el.tagName?.toLowerCase?.() ?? "";
        if (tag === "html" || tag === "body") return null;
        if (el.id === IFRAME_ROOT_ID) return null;

        // For images and SVG elements, return the element itself (not parent)
        // The AI will regenerate the entire element including its wrapper
        if (["img", "svg", "path"].includes(tag)) {
          // For path elements, select the parent SVG instead
          if (tag === "path") {
            return el.closest("svg") as HTMLElement | null ?? el;
          }
          return el;
        }

        return el;
      };

      const handleMouseOver = (e: MouseEvent) => {
          // Don't show hover outline when something is already selected.
          if (selectedElRef.current) return;
          const target = e.target as HTMLElement;
          if (hoverEl && hoverEl !== target) hoverEl.style.outline = "";
          hoverEl = target;
          hoverEl.style.outline = "2px dotted blue";
      };

      const handleMouseOut = () => {
          if (selectedElRef.current) return;
          if (hoverEl) {
              hoverEl.style.outline = "";
              hoverEl = null;
          }
      };

      const handleClick = (e: MouseEvent) => {
          // Notify parent that this slide is now active
          onActivate(index);
          isSlideActiveRef.current = true;

          const rawTarget = e.target as HTMLElement;
          const target = pickEditableTarget(rawTarget);
          if (!target) return;

          const prevSelected = selectedElRef.current;

          // If clicking the same element, do nothing.
          if (prevSelected === target) return;

          // Deselect the previously selected element before selecting the new one.
          if (prevSelected) {
            prevSelected.style.outline = "";
            prevSelected.removeAttribute("contenteditable");
          }

          // Clear the hover outline since we're now selecting.
          if (hoverEl) {
            hoverEl.style.outline = "";
            hoverEl = null;
          }

          // Select the new element.
          selectedElRef.current = target;
          target.style.outline = "2px solid blue";

          // Only set contenteditable for text elements, not images
          const targetTag = target.tagName?.toLowerCase?.() ?? "";
          if (!["img", "svg"].includes(targetTag)) {
            target.setAttribute("contenteditable", "true");
            target.focus();
          }

          // Calculate position relative to the wrapper div, not the viewport,
          // so the FloatingActionTool is positioned correctly even after scroll.
          const rect = target.getBoundingClientRect();
          const iframeRect = iframe.getBoundingClientRect();
          const wrapperRect = wrapperRef.current?.getBoundingClientRect();

          const baseLeft = wrapperRect ? (iframeRect.left - wrapperRect.left) : 0;
          const baseTop  = wrapperRect ? (iframeRect.top  - wrapperRect.top)  : 0;

          setCardPosition({
            x: baseLeft + rect.left + rect.width / 2,
            y: baseTop  + rect.bottom
          });
      };

      const handleBlur = () => {
          // Skip if we're processing an AI change (prevents stale saves)
          if (isProcessingAIRef.current) return;

          const selectedEl = selectedElRef.current;
          if (selectedEl) {
              // Strip outlines before capturing HTML so they don't get baked in.
              const updatedSliderCode = getCleanInnerHTML(iframe.contentDocument!);
              onUpdateSlider(index, updatedSliderCode);
          }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === "Escape" && selectedElRef.current) {
              clearSelection();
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
        liveDoc.addEventListener("blur", handleBlur, true);
        liveDoc.addEventListener("keydown", handleKeyDown, true);
      };

      const detach = () => {
        const liveDoc = iframe.contentDocument;
        if (!liveDoc) return;

        liveDoc.removeEventListener("mouseover", handleMouseOver, true);
        liveDoc.removeEventListener("mouseout", handleMouseOut, true);
        liveDoc.removeEventListener("click", handleClick, true);
        liveDoc.removeEventListener("blur", handleBlur, true);
        liveDoc.removeEventListener("keydown", handleKeyDown, true);
      };

      const attachTimer = window.setTimeout(attach, 0);

      // Cleanup listeners on unmount
      return () => {
          window.clearTimeout(attachTimer);
          detach();
          // Also clear any lingering selection state when the effect re-runs
          // (e.g. when iframeBootstrapHtml changes and the doc is rewritten).
          selectedElRef.current = null;
      };
  }, [iframeBootstrapHtml, index, onUpdateSlider, onActivate, clearSelection]);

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

  // Clear selection when this slide becomes inactive (user clicked another slide)
  useEffect(() => {
    if (!isActive && isSlideActiveRef.current) {
      clearSelection();
    }
  }, [isActive, clearSelection]);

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
    setLoading(true);
    isProcessingAIRef.current = true;
    const iframe = iframeRef.current;
    const selectedEl = selectedElRef.current;

    if (!selectedEl || !iframe) {
      console.warn("handleAIChange: No selected element or iframe");
      setLoading(false);
      return;
    }

    // Verify the selected element is still in the DOM (not detached)
    if (!selectedEl.parentNode || !iframe.contentDocument?.contains(selectedEl)) {
      console.warn("handleAIChange: Selected element is no longer in DOM");
      clearSelection();
      setLoading(false);
      return;
    }

    // Snapshot the HTML before we touch anything.
    const oldHTML = selectedEl.outerHTML;

    console.log(`Old html snippet to be replaced: ${oldHTML}`);

    const prompt = `
      Regenerate or rewrite the following HTML code based on this user instruction.
      If user asked to change the image/regenerate the image then make sure to use
      ImageKit:
      'https://ik.imagekit.io/ikmedia/ik-genimg-prompt-{imagePrompt}/{altImageName}.jpg'
      Replace {imagePrompt} with relevant image prompt and altImageName with a random image name.
      if user want to crop image, or remove background or scale image or optimze image then add image kit ai transfromation by providing ?tr=fo-auto,<other transfromation> etc.
      "User Instruction is :${userAIPrompt}"
      HTML code:
      ${oldHTML}
      **Important** to give only the HTML code without any explanations or instructions.
    `;

    try {
      const customEndpoint = import.meta.env.VITE_CUSTOM_LLM_ENDPOINT;
      const llmAPIKey = import.meta.env.VITE_LLM_API_KEY;

      let newHTML: string;

      if (customEndpoint && llmAPIKey) {
        // Use custom OpenAI-compatible LLM endpoint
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
            messages: [{ role: "user", content: prompt }, { role: "user", content: "/no_think"}],
            stream: false,
          }),
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const apiResult = await response.json();
        newHTML = (apiResult.choices?.[0]?.message?.content ?? "").trim();
      } else {
        // Fallback to Firebase AI (Gemini)
        const { geminiModel } = await import('@/configs/firebaseConfig');
        const result = await geminiModel.generateContent(prompt);
        const response = result.response;
        newHTML = response.text().trim();
      }

      // Remove <think>...</think> blocks (Qwen thinking models).
      newHTML = newHTML.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

      // Remove ```html code fences.
      newHTML = newHTML
        .replace(/^```html\s*/i, "")
        .replace(/```$/i, "")
        .trim();

      console.log(`Generated HTML: ${newHTML}`);

      // Re-verify the selected element is still valid before replacing
      if (!selectedEl.parentNode || !iframe.contentDocument?.contains(selectedEl)) {
        console.warn("handleAIChange: Selected element was removed during AI call");
        clearSelection();
        setLoading(false);
        return;
      }

      const tempDiv = iframe.contentDocument?.createElement("div");
      if (tempDiv) {
        tempDiv.innerHTML = newHTML;
        const newNode = tempDiv.firstElementChild as HTMLElement | null;

        if (newNode && selectedEl.parentNode) {
          // ✅ Clear the outline on the OLD node before replacing it so that
          //    the style isn't baked into the saved HTML.
          selectedEl.style.outline = "";
          selectedEl.removeAttribute("contenteditable");

          selectedEl.parentNode.replaceChild(newNode, selectedEl);

          // Point the ref at the new node and apply selection styling to it.
          selectedElRef.current = newNode;
          newNode.style.outline = "2px solid blue";

          // Only set contenteditable for text elements, not images
          const newNodeTag = newNode.tagName?.toLowerCase?.() ?? "";
          if (!["img", "svg"].includes(newNodeTag)) {
            newNode.setAttribute("contenteditable", "true");
          }

          console.log(`Element replaced successfully! New element tag: ${newNodeTag}`);

          // Save the updated HTML (outlines already stripped on the old node;
          // getCleanInnerHTML will strip the new selection outline too).
          const updatedCode = getCleanInnerHTML(iframe.contentDocument!);
          onUpdateSlider(index, updatedCode);
        } else {
          console.warn("handleAIChange: Could not create new node or parent is missing. newNode:", newNode, "parentNode:", selectedEl.parentNode);
        }
      }
    } catch (err) {
      console.error("AI generation failed:", err);
    } finally {
      isProcessingAIRef.current = false;
      setLoading(false);
    }
  };


  return (
      <div className='mb-5 relative' ref={wrapperRef}>
          <iframe
              ref={iframeRef}
              className="w-[800px] h-[500px] border-0 rounded-2xl"
              sandbox="allow-scripts allow-same-origin allow-modals allow-forms allow-popups"
              onLoad={() => setIframeReady(true)}
          />

          <FloatingActionTool
            position={cardPosition}
            onClose={() => {
              clearSelection();
            }}
            loading={loading}
            handleAIChange={handleAIChange}
          />
      </div>
  );

}
export default React.memo(SliderFrame);