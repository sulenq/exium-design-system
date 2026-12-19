// src/design-system/components/floorplan/utils/floorplan.color.utils.ts

import { FLOORPLAN_3D_COLORS } from "@/design-system/components/floorplan/constants/floorplan.structure-colors.constants";
import { useThemeStore } from "@/design-system/stores/theme-store";

/**
 * Subtle OKLab theme tint strength for floorplan neutral surfaces.
 * Light mode needs a higher ratio because bright surfaces + lighting wash out chroma.
 */
export const FLOORPLAN_THEME_TINT_RATIO = 0.025;
export const FLOORPLAN_THEME_TINT_RATIO_LIGHT = 0.03;

const FALLBACK_THEME_HEX = "#808080";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  const num = Number.parseInt(normalized, 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b))
    .toString(16)
    .slice(1)}`;
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  const v = Math.max(0, Math.min(1, c));
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return s * 255;
}

function linearRgbToOklab(
  r: number,
  g: number,
  b: number,
): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinearRgb(
  L: number,
  a: number,
  b: number,
): [number, number, number] {
  const l = L + 0.3963377774 * a + 0.2158037573 * b;
  const m = L - 0.1055613458 * a - 0.0638541728 * b;
  const s = L - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l * l * l;
  const m3 = m * m * m;
  const s3 = s * s * s;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

export function getActiveThemeHex(): string {
  return useThemeStore.getState().theme.primaryColorHex || FALLBACK_THEME_HEX;
}

/**
 * Reads the active palette token directly from Chakra CSS variables so
 * `chakra-system.ts` remains the single source of truth (no duplicated hex map).
 */
export function getChakraPaletteHex(
  shade: "solid" | "500" | "600" | "700" = "600",
): string {
  const palette = useThemeStore.getState().theme.colorPalette || "neutral";
  if (typeof document === "undefined") return getActiveThemeHex();

  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(`--chakra-colors-${palette}-${shade}`)
    .trim();
  if (!raw) return getActiveThemeHex();
  if (/^#[0-9a-f]{3,8}$/i.test(raw)) return raw;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return getActiveThemeHex();
    ctx.fillStyle = raw;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return rgbToHex(r, g, b);
  } catch {
    return getActiveThemeHex();
  }
}

/**
 * Mixes a neutral hex color with the active theme's primaryColorHex in OKLab
 * space, matching CSS `color-mix(in oklch, <base>, var(--theme-primary-hex) 1.5%)`.
 */
export function tintNeutralHex(
  baseHex: string,
  amount = FLOORPLAN_THEME_TINT_RATIO,
  themeHex = getActiveThemeHex(),
): string {
  const [br, bg, bb] = hexToRgb(baseHex);
  const [tr, tg, tb] = hexToRgb(themeHex);

  const [bL, ba, bB] = linearRgbToOklab(
    srgbToLinear(br),
    srgbToLinear(bg),
    srgbToLinear(bb),
  );
  const [tL, ta, tB] = linearRgbToOklab(
    srgbToLinear(tr),
    srgbToLinear(tg),
    srgbToLinear(tb),
  );

  const inv = 1 - amount;
  const [r, g, b] = oklabToLinearRgb(
    bL * inv + tL * amount,
    ba * inv + ta * amount,
    bB * inv + tB * amount,
  );
  return rgbToHex(linearToSrgb(r), linearToSrgb(g), linearToSrgb(b));
}

export function getTintedFloorplan3DPalette(isDark: boolean) {
  const base = isDark ? FLOORPLAN_3D_COLORS.dark : FLOORPLAN_3D_COLORS.light;
  const themeHex = getActiveThemeHex();
  const ratio = isDark
    ? FLOORPLAN_THEME_TINT_RATIO
    : FLOORPLAN_THEME_TINT_RATIO_LIGHT;
  const tint = (hex: string) => tintNeutralHex(hex, ratio, themeHex);

  return {
    blockTop: tint(base.blockTop),
    blockBody: tint(base.blockBody),
    wallTop: tint(base.wallTop),
    wallBody: tint(base.wallBody),
    openingFrame: tint(base.openingFrame),
    windowGlass: tintNeutralHex(base.windowGlass, 0.28, themeHex),
    stairwellHole: tint(base.stairwellHole),
    floor: tint(base.floor),
    stairFace: tint(base.stairFace),
    stairStepLine: tint(base.stairStepLine),
    labelBg: tint(base.labelBg),
    labelBorder: tint(base.labelBorder),
    labelText: tint(base.labelText),
  };
}

export function getFloorplanSceneBgHex(isDark: boolean): string {
  return tintNeutralHex(
    isDark ? "#1b1b1b" : "#f7f7f7",
    isDark ? FLOORPLAN_THEME_TINT_RATIO : FLOORPLAN_THEME_TINT_RATIO_LIGHT,
  );
}

/**
 * Single source of truth for object marker/legend color across palette,
 * 2D view, 2D legend, and print sheet.
 */
export function resolveObjectLegendColor(
  type: string,
  templateColor?: string,
  fallback = "#475569",
): string {
  if (type === "dining-table") {
    return getChakraPaletteHex("solid");
  }
  return templateColor ?? fallback;
}
