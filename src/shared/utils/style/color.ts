// src/shared/utils/style/color.ts

function toChakraDashCase(value: string): string {
  return value.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
}

export function resolveColorToken(color: string): string {
  const trimmed = color.trim();
  if (trimmed.includes("colorPalette")) {
    return trimmed;
  }

  // Normalize camelCase palette names even if caller already wrapped in var(--chakra-colors-...)
  if (trimmed.startsWith("var(--chakra-colors-")) {
    return toChakraDashCase(trimmed);
  }

  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("var(") ||
    trimmed.startsWith("rgb") ||
    trimmed.startsWith("oklch") ||
    trimmed.startsWith("hsl")
  ) {
    return trimmed;
  }

  const token = toChakraDashCase(
    trimmed
      .replace(/^\{|\}$/g, "")
      .replace(/^colors\./, "")
      .replace(/\./g, "-"),
  );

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
