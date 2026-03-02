/**
 * PPTX Export Module
 *
 * Provides utilities for converting HTML slides to PowerPoint format
 * using PptxGenJS.
 *
 * @example
 * ```typescript
 * import { exportSlidesToPPTX } from '@/lib/pptx-export';
 *
 * const container = document.getElementById('slides-container');
 * await exportSlidesToPPTX(container, 'MyPresentation.pptx');
 * ```
 *
 * @module pptx-export
 */

// Export all utilities
export * from "./color-utils";
export * from "./position-utils";
export * from "./element-renderers";
export * from "./export-service";
