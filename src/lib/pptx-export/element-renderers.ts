/**
 * Element rendering functions for converting HTML elements to PowerPoint shapes
 * @module pptx-export/element-renderers
 */

import type PptxGenJS from "pptxgenjs";
import {
  cssColorToPptxHex,
  parseCssGradientToPptx,
} from "./color-utils";
import {
  getElementBounds,
  getFontSize,
  getTextAlign,
  isBold,
  isItalic,
} from "./position-utils";

/**
 * Background information extracted from an element
 */
interface BackgroundInfo {
  type: "solid" | "gradient";
  color?: string;
  value?: string;
}

/**
 * Extracts background information from an element
 * @param element - HTMLElement to analyze
 * @returns BackgroundInfo object or null if transparent
 */
function getElementBackground(element: HTMLElement): BackgroundInfo | null {
  const style = window.getComputedStyle(element);
  const bgColor = style.backgroundColor;
  const bgImage = style.backgroundImage;

  // Solid color background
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

  // Gradient background
  if (bgImage && bgImage.includes("gradient")) {
    return {
      type: "gradient",
      value: bgImage,
    };
  }

  return null;
}

/**
 * Adds a shape element to a PowerPoint slide
 * Handles both solid colors and gradients
 *
 * @param slide - PptxGenJS slide object
 * @param element - HTMLElement to convert to shape
 * @param container - Slide container for position calculations
 */
export function addShapeElement(
  slide: PptxGenJS.Slide,
  element: HTMLElement,
  container: HTMLElement
): void {
  const bounds = getElementBounds(element, container);
  const bg = getElementBackground(element);

  if (!bg) return;

  if (bg.type === "solid" && bg.color) {
    slide.addShape("rect", {
      x: bounds.x,
      y: bounds.y,
      w: bounds.w,
      h: bounds.h,
      fill: { color: bg.color },
      line: { type: "none" },
    });
  }

  if (bg.type === "gradient" && bg.value) {
    const parsed = parseCssGradientToPptx(bg.value, element);
    if (!parsed) return;

    // Use type assertion for gradient fill as PptxGenJS types may vary
    const gradientFill = {
      type: "gradient" as const,
      gradient: parsed.gradient,
      stops: parsed.stops,
      angle: parsed.angle,
    };

    slide.addShape("rect", {
      x: bounds.x,
      y: bounds.y,
      w: bounds.w,
      h: bounds.h,
      fill: gradientFill as unknown as PptxGenJS.ShapeFillProps,
      line: { type: "none" },
    });
  }
}

/**
 * Adds an image element to a PowerPoint slide
 *
 * @param slide - PptxGenJS slide object
 * @param element - HTMLImageElement to add
 * @param container - Slide container for position calculations
 */
export function addImageElement(
  slide: PptxGenJS.Slide,
  element: HTMLImageElement,
  container: HTMLElement
): void {
  const bounds = getElementBounds(element, container);
  const src = element.src;

  if (!src) return;

  slide.addImage({
    path: src,
    x: bounds.x,
    y: bounds.y,
    w: bounds.w,
    h: bounds.h,
  });
}

/**
 * Adds a text element to a PowerPoint slide
 * Preserves formatting (font size, color, weight, alignment)
 *
 * @param slide - PptxGenJS slide object
 * @param element - HTMLElement containing text
 * @param container - Slide container for position calculations
 */
export function addTextElement(
  slide: PptxGenJS.Slide,
  element: HTMLElement,
  container: HTMLElement
): void {
  const text = element.textContent?.trim();
  if (!text) return;

  const bounds = getElementBounds(element, container);
  const color = window.getComputedStyle(element).color;

  slide.addText(text, {
    x: bounds.x,
    y: bounds.y,
    w: bounds.w,
    h: bounds.h,
    fontSize: getFontSize(element),
    color: cssColorToPptxHex(color),
    bold: isBold(element),
    italic: isItalic(element),
    align: getTextAlign(element),
    valign: "top",
  });
}

/**
 * Renders all elements from an HTML container to a PowerPoint slide
 * Processing order: backgrounds -> images -> text
 *
 * @param slide - PptxGenJS slide object
 * @param container - HTML container with slide content
 */
export async function renderSlideContent(
  slide: PptxGenJS.Slide,
  container: HTMLElement
): Promise<void> {
  // 1. Render background shapes first (so they appear behind content)
  const allDivs = container.querySelectorAll("div");
  allDivs.forEach((div) => {
    addShapeElement(slide, div as HTMLElement, container);
  });

  // 2. Render images
  const images = container.querySelectorAll("img");
  for (const img of Array.from(images)) {
    await addImageElement(slide, img as HTMLImageElement, container);
  }

  // 3. Render text elements last (so they appear on top)
  const textElements = container.querySelectorAll(
    "h1, h2, h3, h4, h5, h6, p, span, li"
  );
  textElements.forEach((el) => {
    addTextElement(slide, el as HTMLElement, container);
  });
}
