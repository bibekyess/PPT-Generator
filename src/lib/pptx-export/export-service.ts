/**
 * Main export service for converting HTML slides to PowerPoint
 * @module pptx-export/export-service
 */

import PptxGenJS from "pptxgenjs";
import { renderSlideContent } from "./element-renderers";

/**
 * Options for PPTX export
 */
export interface ExportOptions {
  /** Output filename (without extension) */
  filename?: string;
  /** Slide layout preset */
  layout?: "LAYOUT_16x9" | "LAYOUT_4x3" | "LAYOUT_16x10";
  /** Callback for export progress */
  onProgress?: (current: number, total: number) => void;
}

/**
 * Default export options
 */
const DEFAULT_OPTIONS: Required<ExportOptions> = {
  filename: "Presentation",
  layout: "LAYOUT_16x9",
  onProgress: () => {},
};

/**
 * Exports HTML slides from a container to a PowerPoint file
 *
 * @param container - HTMLElement containing slide iframes
 * @param options - Export configuration options
 * @returns Promise that resolves when export is complete
 *
 * @example
 * ```typescript
 * const container = document.getElementById('editor-container');
 * await exportSlidesToPPTX(container, {
 *   filename: 'MyPresentation',
 *   onProgress: (current, total) => console.log(`${current}/${total}`)
 * });
 * ```
 */
export async function exportSlidesToPPTX(
  container: HTMLElement,
  options: ExportOptions = {}
): Promise<void> {
  const config = { ...DEFAULT_OPTIONS, ...options };

  // Initialize PowerPoint presentation
  const pptx = new PptxGenJS();
  pptx.layout = config.layout;

  // Find all slide iframes
  const iframes = container.querySelectorAll("iframe");

  if (iframes.length === 0) {
    throw new Error("No slides found in container");
  }

  // Process each slide
  for (let i = 0; i < iframes.length; i++) {
    const iframe = iframes[i] as HTMLIFrameElement;
    const doc = iframe.contentDocument;

    if (!doc) {
      console.warn(`Slide ${i + 1}: Could not access iframe content`);
      continue;
    }

    // Find the slide container within the iframe
    const slideContainer =
      doc.querySelector("body > div") || doc.body;

    if (!slideContainer) {
      console.warn(`Slide ${i + 1}: No content found`);
      continue;
    }

    // Add new slide to presentation
    const slide = pptx.addSlide();

    // Render all content from HTML to PowerPoint
    await renderSlideContent(slide, slideContainer as HTMLElement);

    // Report progress
    config.onProgress(i + 1, iframes.length);
  }

  // Generate and download the file
  await pptx.writeFile({
    fileName: `${config.filename}.pptx`,
  });
}

/**
 * Gets the total number of slides in a container
 *
 * @param container - HTMLElement containing slide iframes
 * @returns Number of slides
 */
export function getSlideCount(container: HTMLElement): number {
  return container.querySelectorAll("iframe").length;
}
