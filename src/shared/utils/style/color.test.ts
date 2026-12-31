// src/shared/utils/style/color.test.ts

import {
  resolveColorToken,
  tintDark,
  tintLight,
} from "@/shared/utils/style/color";
import { describe, expect, it } from "vitest";

describe("color style utils", () => {
  it("converts camelCase Chakra color tokens to dash-case CSS vars", () => {
    expect(resolveColorToken("pastelOrange.solid")).toBe(
      "var(--chakra-colors-pastel-orange-solid)",
    );
    expect(resolveColorToken("colors.powderBlue.solid")).toBe(
      "var(--chakra-colors-powder-blue-solid)",
    );
    expect(resolveColorToken("{colors.bubblegumPink.solid}")).toBe(
      "var(--chakra-colors-bubblegum-pink-solid)",
    );
    expect(resolveColorToken("var(--chakra-colors-tealBlue-solid)")).toBe(
      "var(--chakra-colors-teal-blue-solid)",
    );
  });

  it("preserves virtual colorPalette tokens and raw CSS colors", () => {
    expect(resolveColorToken("{colors.colorPalette.solid}")).toBe(
      "{colors.colorPalette.solid}",
    );
    expect(resolveColorToken("#3b82f6")).toBe("#3b82f6");
  });

  it("uses resolved tokens inside tintLight and tintDark", () => {
    expect(tintLight("powderBlue.solid", 15)).toBe(
      "color-mix(in srgb, var(--chakra-colors-powder-blue-solid) 85%, white 15%)",
    );
    expect(tintDark("pastelOrange.solid", 20)).toBe(
      "color-mix(in srgb, var(--chakra-colors-pastel-orange-solid) 80%, black 20%)",
    );
  });
});
