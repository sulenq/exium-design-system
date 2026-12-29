// src/design-system/chakra/chakra-system.contrast.test.ts

import { chakraSystem } from "@/design-system/chakra/chakra-system";
import { describe, expect, it } from "vitest";

// -------------------------------------------------------------------------------------
// Helpers: resolve a semantic token (including color-mix in oklch) to hex
// and compute APCA (SAPC 0.0.98G-4g) lightness contrast (Lc)
// -------------------------------------------------------------------------------------

function rawValue(name: string, condition: "base" | "_dark"): string {
  const token = chakraSystem.tokens.getByName(name);
  if (!token) throw new Error(`missing token ${name}`);
  const conditions = token.extensions.conditions as
    Record<string, string> | undefined;
  const picked = conditions
    ? conditions[condition]
    : (token.originalValue as string);
  return picked.replace("!important", "").trim();
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`bad hex ${hex}`);
  }
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function rgbToHex(rgb: [number, number, number]): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * 255)))
      .toString(16)
      .padStart(2, "0");
  return `#${toByte(rgb[0])}${toByte(rgb[1])}${toByte(rgb[2])}`;
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308
    ? clamped * 12.92
    : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function rgbToOklch(rgb: [number, number, number]): [number, number, number] {
  const r = srgbToLinear(rgb[0]);
  const g = srgbToLinear(rgb[1]);
  const b = srgbToLinear(rgb[2]);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.hypot(a, bk);
  let H = (Math.atan2(bk, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [L, C, H];
}

function oklchToRgb(oklch: [number, number, number]): [number, number, number] {
  const [L, C, H] = oklch;
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const bk = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * bk;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * bk;
  const s_ = L - 0.0894841775 * a - 1.291485548 * bk;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return [linearToSrgb(r), linearToSrgb(g), linearToSrgb(b)];
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of input) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseColorMixStop(stop: string): {
  expr: string;
  weight: number | null;
} {
  const match = stop.match(/^(.*?)\s+([0-9.]+)%$/);
  if (match) {
    return { expr: match[1].trim(), weight: parseFloat(match[2]) / 100 };
  }
  return { expr: stop.trim(), weight: null };
}

function resolveColorExpr(
  expr: string,
  condition: "base" | "_dark",
  depth = 0,
): string {
  if (depth > 8) throw new Error(`cyclic token resolution for ${expr}`);
  const value = expr.trim();

  if (value.startsWith("{") && value.endsWith("}")) {
    return resolveColorExpr(
      rawValue(value.slice(1, -1), condition),
      condition,
      depth + 1,
    );
  }
  if (value === "white") return "#ffffff";
  if (value === "black") return "#000000";

  // Resolve CSS var(--name, fallback) using its default fallback.
  const varMatch = value.match(/^var\(\s*--[^,]+,\s*(.+)\)$/);
  if (varMatch) {
    return resolveColorExpr(varMatch[1], condition, depth + 1);
  }

  // Resolve color-mix(in oklch, stopA, stopB)
  const mixMatch = value.match(/^color-mix\(\s*in\s+oklch\s*,\s*(.+)\)$/i);
  if (mixMatch) {
    const parts = splitTopLevelCommas(mixMatch[1]);
    if (parts.length !== 2) {
      throw new Error(`unsupported color-mix arguments: ${value}`);
    }
    const a = parseColorMixStop(parts[0]);
    const b = parseColorMixStop(parts[1]);

    let wa: number;
    let wb: number;
    if (a.weight === null && b.weight === null) {
      wa = 0.5;
      wb = 0.5;
    } else if (a.weight !== null && b.weight === null) {
      wa = a.weight;
      wb = 1 - wa;
    } else if (a.weight === null && b.weight !== null) {
      wb = b.weight;
      wa = 1 - wb;
    } else {
      const sum = a.weight! + b.weight!;
      wa = a.weight! / sum;
      wb = b.weight! / sum;
    }

    const oklchA = rgbToOklch(
      hexToRgb(resolveColorExpr(a.expr, condition, depth + 1)),
    );
    const oklchB = rgbToOklch(
      hexToRgb(resolveColorExpr(b.expr, condition, depth + 1)),
    );

    const L = oklchA[0] * wa + oklchB[0] * wb;
    const C = oklchA[1] * wa + oklchB[1] * wb;
    // Shorter-arc hue interpolation; ignore hue of achromatic stops.
    let H: number;
    if (oklchA[1] < 0.0001) {
      H = oklchB[2];
    } else if (oklchB[1] < 0.0001) {
      H = oklchA[2];
    } else {
      let diff = oklchB[2] - oklchA[2];
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      H = (oklchA[2] + diff * wb + 360) % 360;
    }

    return rgbToHex(oklchToRgb([L, C, H]));
  }

  // Validate final hex string early to fail loudly instead of returning NaN.
  hexToRgb(value);
  return value;
}

function resolveHex(name: string, condition: "base" | "_dark"): string {
  return resolveColorExpr(rawValue(name, condition), condition);
}

// APCA-W3 0.0.98G-4g constants
const APCA_MAIN_TRC = 2.4;
const APCA_S_RCO = 0.2126729;
const APCA_S_GCO = 0.7151522;
const APCA_S_BCO = 0.072175;
const APCA_NORM_BG = 0.56;
const APCA_NORM_TXT = 0.57;
const APCA_REV_TXT = 0.62;
const APCA_REV_BG = 0.65;
const APCA_BLK_THRS = 0.022;
const APCA_BLK_CLMP = 1.414;
const APCA_SCALE_BOW = 1.14;
const APCA_SCALE_WOB = 1.14;
const APCA_LO_BOW_OFFSET = 0.027;
const APCA_LO_WOB_OFFSET = 0.027;
const APCA_LO_CLIP = 0.1;
const APCA_DELTA_Y_MIN = 0.0005;

function apcaLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  const y =
    APCA_S_RCO * r ** APCA_MAIN_TRC +
    APCA_S_GCO * g ** APCA_MAIN_TRC +
    APCA_S_BCO * b ** APCA_MAIN_TRC;
  return y > APCA_BLK_THRS ? y : y + (APCA_BLK_THRS - y) ** APCA_BLK_CLMP;
}

// Returns signed APCA lightness contrast (Lc); take Math.abs() for magnitude.
function apcaContrast(textHex: string, bgHex: string): number {
  const txtY = apcaLuminance(textHex);
  const bgY = apcaLuminance(bgHex);
  if (Math.abs(bgY - txtY) < APCA_DELTA_Y_MIN) return 0;

  let sapc: number;
  if (bgY > txtY) {
    // Dark text on light background (positive Lc)
    sapc = (bgY ** APCA_NORM_BG - txtY ** APCA_NORM_TXT) * APCA_SCALE_BOW;
    return sapc < APCA_LO_CLIP ? 0 : (sapc - APCA_LO_BOW_OFFSET) * 100;
  }
  // Light text on dark background (negative Lc)
  sapc = (bgY ** APCA_REV_BG - txtY ** APCA_REV_TXT) * APCA_SCALE_WOB;
  return sapc > -APCA_LO_CLIP ? 0 : (sapc + APCA_LO_WOB_OFFSET) * 100;
}

// -------------------------------------------------------------------------------------
// Tests
// -------------------------------------------------------------------------------------

const TEXT_ON_WHITE = [
  "colors.fg.muted",
  "colors.fg.subtle",
  "colors.fg.error",
  "colors.fg.warning",
  "colors.fg.success",
  "colors.fg.info",
  "colors.green.fg",
  "colors.orange.fg",
  "colors.red.fg",
  "colors.blue.fg",
];

const SOLID_PAIRS: Array<[string, string]> = [
  ["colors.green.contrast", "colors.green.solid"],
  ["colors.orange.contrast", "colors.orange.solid"],
  ["colors.red.contrast", "colors.red.solid"],
  ["colors.blue.contrast", "colors.blue.solid"],
];

// APCA Lc 60 = minimum for readable UI/content text;
// APCA Lc 45 = minimum for secondary/subtle metadata, solid labels, and
// dark-mode chroma-preserving .300 red/blue semantic tokens (sRGB gamut ceiling ~50 Lc).
const MIN_LC_TEXT = 60;
const MIN_LC_SUBTLE = 45;
const MIN_LC_DARK_VIVID = 45;
const MIN_LC_SOLID = 45;

const DARK_VIVID_TOKENS = new Set([
  "colors.fg.error",
  "colors.fg.info",
  "colors.red.fg",
  "colors.blue.fg",
]);

function minLcForToken(token: string, mode: "base" | "_dark"): number {
  if (token === "colors.fg.subtle") return MIN_LC_SUBTLE;
  if (mode === "_dark" && DARK_VIVID_TOKENS.has(token)) {
    return MIN_LC_DARK_VIVID;
  }
  return MIN_LC_TEXT;
}

describe("light-mode contrast (APCA, |Lc| >= 60 text / 45 solid)", () => {
  const lightSurfaces = [
    "colors.bg.body",
    "colors.bg.panel",
    "colors.bg.subtle",
  ];

  it.each(TEXT_ON_WHITE)("%s on white", (name) => {
    expect(
      Math.abs(apcaContrast(resolveHex(name, "base"), "#ffffff")),
    ).toBeGreaterThanOrEqual(MIN_LC_TEXT);
  });

  it.each(
    TEXT_ON_WHITE.flatMap((name) => lightSurfaces.map((bg) => [name, bg])),
  )("%s on %s", (fg, bg) => {
    expect(
      Math.abs(apcaContrast(resolveHex(fg, "base"), resolveHex(bg, "base"))),
    ).toBeGreaterThanOrEqual(MIN_LC_TEXT);
  });

  it.each(SOLID_PAIRS)("%s on %s", (fg, bg) => {
    expect(
      Math.abs(apcaContrast(resolveHex(fg, "base"), resolveHex(bg, "base"))),
    ).toBeGreaterThanOrEqual(MIN_LC_SOLID);
  });
});

describe("dark-mode contrast (APCA, |Lc| >= 60 text / 45 solid)", () => {
  const darkSurfaces = [
    "colors.bg.body",
    "colors.bg.panel",
    "colors.bg.subtle",
  ];

  it.each(
    TEXT_ON_WHITE.flatMap((name) => darkSurfaces.map((bg) => [name, bg])),
  )("%s on %s", (fg, bg) => {
    expect(
      Math.abs(apcaContrast(resolveHex(fg, "_dark"), resolveHex(bg, "_dark"))),
    ).toBeGreaterThanOrEqual(minLcForToken(fg, "_dark"));
  });

  it.each(SOLID_PAIRS)("%s on %s", (fg, bg) => {
    expect(
      Math.abs(apcaContrast(resolveHex(fg, "_dark"), resolveHex(bg, "_dark"))),
    ).toBeGreaterThanOrEqual(MIN_LC_SOLID);
  });
});

describe("light-mode values win over Chakra's _light defaults", () => {
  it.each(TEXT_ON_WHITE)("%s base is !important", (name) => {
    const conditions = chakraSystem.tokens.getByName(name)?.extensions
      .conditions as Record<string, string>;
    expect(conditions.base).toContain("!important");
  });
});
