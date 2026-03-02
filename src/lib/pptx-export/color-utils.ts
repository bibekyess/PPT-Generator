/**
 * Color utility functions for converting CSS colors to PowerPoint format
 * @module pptx-export/color-utils
 */

/**
 * Converts a CSS color string to PowerPoint hex format (6 characters, no #)
 * @param color - CSS color string (hex, rgb, or named color)
 * @returns PowerPoint hex color string
 */
export function cssColorToPptxHex(color: string): string {
  if (!color) return "000000";

  // Handle hex colors
  if (color.startsWith("#")) {
    return color.replace("#", "").toUpperCase();
  }

  // Handle rgb/rgba colors
  if (color.startsWith("rgb")) {
    const match = color.match(/\d+/g);
    if (match) {
      const [r, g, b] = match.map(Number);
      return ((r << 16) | (g << 8) | b)
        .toString(16)
        .padStart(6, "0")
        .toUpperCase();
    }
  }

  // Handle CSS variables
  if (color.startsWith("var(")) {
    // This requires the element context to resolve
    // Should be handled by resolveCssColor
    return "000000";
  }

  // Named colors map
  const colorMap: Record<string, string> = {
    white: "FFFFFF",
    black: "000000",
    red: "FF0000",
    blue: "0000FF",
    green: "008000",
    yellow: "FFFF00",
    gray: "808080",
    grey: "808080",
    orange: "FFA500",
    purple: "800080",
    pink: "FFC0CB",
    cyan: "00FFFF",
    magenta: "FF00FF",
    lime: "00FF00",
    navy: "000080",
    teal: "008080",
    silver: "C0C0C0",
    maroon: "800000",
    olive: "808000",
  };

  return colorMap[color.toLowerCase()] || "000000";
}

/**
 * Resolves a CSS custom property (variable) to its actual color value
 * @param color - CSS variable string (e.g., "var(--color-primary)")
 * @param element - HTMLElement to resolve the variable against
 * @returns Resolved hex color string
 */
export function resolveCssColor(color: string, element: HTMLElement): string {
  if (color.startsWith("var(")) {
    const varName = color.match(/var\((--[^)]+)\)/)?.[1];
    if (!varName) return "000000";

    const resolved = getComputedStyle(element).getPropertyValue(varName);
    return cssColorToPptxHex(resolved.trim());
  }

  return cssColorToPptxHex(color);
}

/**
 * Parses a CSS linear gradient to PowerPoint gradient format
 * @param bgImage - CSS background-image value with gradient
 * @param element - HTMLElement for resolving CSS variables
 * @returns PowerPoint gradient configuration or null
 */
export function parseCssGradientToPptx(
  bgImage: string,
  element: HTMLElement
): {
  gradient: "linear";
  stops: { color: string; position: number }[];
  angle: number;
} | null {
  // Extract color stops from linear-gradient CSS
  const rawColors = bgImage
    .replace(/linear-gradient|\(|\)/g, "")
    .split(",")
    .slice(1) // Remove direction (first item)
    .map((c) => c.trim());

  if (rawColors.length < 2) return null;

  const stops = rawColors.map((c, i) => ({
    color: resolveCssColor(c, element),
    position: i === 0 ? 0 : 100,
  }));

  return {
    gradient: "linear",
    stops,
    angle: 45, // Default angle
  };
}
