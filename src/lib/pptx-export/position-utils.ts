/**
 * Position and bounds calculation utilities for PPTX export
 * @module pptx-export/position-utils
 */

/**
 * Slide dimensions in inches (16:9 aspect ratio)
 */
export const SLIDE_DIMENSIONS = {
  width: 10,
  height: 5.625,
} as const;

/**
 * Calculates element position and size relative to slide container
 * Converts pixel measurements to PowerPoint inches
 *
 * @param element - The HTML element to measure
 * @param container - The slide container element
 * @returns Object with x, y, width, height in inches
 */
export function getElementBounds(
  element: HTMLElement,
  container: HTMLElement
): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const containerRect = container.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();

  const { width: slideWidth, height: slideHeight } = SLIDE_DIMENSIONS;

  return {
    x: ((elementRect.left - containerRect.left) / containerRect.width) * slideWidth,
    y: ((elementRect.top - containerRect.top) / containerRect.height) * slideHeight,
    w: (elementRect.width / containerRect.width) * slideWidth,
    h: (elementRect.height / containerRect.height) * slideHeight,
  };
}

/**
 * Converts font size from pixels to points
 * PowerPoint uses points (pt) for font sizing
 *
 * @param element - HTMLElement to get font size from
 * @returns Font size in points
 */
export function getFontSize(element: HTMLElement): number {
  const fontSize = window.getComputedStyle(element).fontSize;
  const pxSize = parseFloat(fontSize);
  // Convert px to points (1pt = 1.333px approximately)
  return Math.round(pxSize * 0.75);
}

/**
 * Checks if an element has bold font weight
 * @param element - HTMLElement to check
 * @returns True if font weight is bold (>=600)
 */
export function isBold(element: HTMLElement): boolean {
  const fontWeight = window.getComputedStyle(element).fontWeight;
  return parseInt(fontWeight) >= 600 || fontWeight === "bold";
}

/**
 * Checks if an element has italic font style
 * @param element - HTMLElement to check
 * @returns True if font style is italic
 */
export function isItalic(element: HTMLElement): boolean {
  return window.getComputedStyle(element).fontStyle === "italic";
}

/**
 * Gets the text alignment from an element
 * @param element - HTMLElement to check
 * @returns Alignment value: 'left', 'center', or 'right'
 */
export function getTextAlign(element: HTMLElement): "left" | "center" | "right" {
  const textAlign = window.getComputedStyle(element).textAlign;
  if (textAlign === "center") return "center";
  if (textAlign === "right") return "right";
  return "left";
}
