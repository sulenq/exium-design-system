// src/shared/utils/style/color.ts

function resolveColorToken(color: string): string {
  const trimmed = color.trim();
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("var(") ||
    trimmed.startsWith("rgb") ||
    trimmed.startsWith("oklch") ||
    trimmed.startsWith("hsl") ||
    trimmed.includes("colorPalette")
  ) {
    return trimmed;
  }

  const token = trimmed
    .replace(/^\{|\}$/g, "")
    .replace(/^colors\./, "")
    .replace(/\./g, "-");

  return `var(--chakra-colors-${token})`;
}

export function tintDark(color: string, percent: number): string {
  const resolved = resolveColorToken(color);
  return `color-mix(in srgb, ${resolved} ${100 - percent}%, black ${percent}%)`;
}

export function tintLight(color: string, percent: number): string {
  const resolved = resolveColorToken(color);
  return `color-mix(in srgb, ${resolved} ${100 - percent}%, white ${percent}%)`;
}

export function tintAlpha(color: string, opacity: number): string {
  return `${color}/${opacity}`;
}
