// src/design-system/components/typography/utils/middle-clamp.utils.ts

import type {
  MiddleClampElementParams,
  MiddleClampSplitResult,
} from "@/design-system/components/typography/types/middle-clamp.type";
import type { ReactNode } from "react";

/**
 * Splits plain text or numeric content into a truncatable head and a fixed-length
 * trailing segment so the ellipsis appears in the middle while keeping `middleClamp`
 * characters visible at the end.
 */
export function splitMiddleClampText(
  children: ReactNode,
  middleClamp?: number,
): MiddleClampSplitResult {
  if (
    middleClamp === undefined ||
    middleClamp === null ||
    !Number.isFinite(middleClamp)
  ) {
    return { isMiddleClamped: false, head: "", tail: "" };
  }

  const tailLength = Math.floor(middleClamp);
  if (tailLength <= 0) {
    return { isMiddleClamped: false, head: "", tail: "" };
  }

  if (typeof children !== "string" && typeof children !== "number") {
    return { isMiddleClamped: false, head: "", tail: "" };
  }

  const normalized = String(children).replace(/\r?\n/g, " ");
  if (!normalized) {
    return { isMiddleClamped: false, head: "", tail: "" };
  }

  const chars = Array.from(normalized);
  if (chars.length <= tailLength) {
    return { isMiddleClamped: true, head: "", tail: normalized };
  }

  const splitIndex = chars.length - tailLength;
  return {
    isMiddleClamped: true,
    head: chars.slice(0, splitIndex).join(""),
    tail: chars.slice(splitIndex).join(""),
  };
}

/**
 * Resolves flex container alignment for middle-clamped typography elements.
 */
export function resolveMiddleClampJustify(
  textAlign: unknown,
): "center" | "flex-end" | undefined {
  if (textAlign === "center") return "center";
  if (textAlign === "right" || textAlign === "end") return "flex-end";
  return undefined;
}

/**
 * Returns layout props needed on the outer text/heading container when
 * middle clamping is active.
 */
export function getMiddleClampElementProps(params: MiddleClampElementParams) {
  const { isMiddleClamped, asProp, textAlign } = params;
  if (!isMiddleClamped) return {};

  const isInlineTag = asProp === "span" || asProp === "a";

  return {
    display: isInlineTag ? "inline-flex" : "flex",
    alignItems: "baseline",
    justifyContent: resolveMiddleClampJustify(textAlign),
    overflow: "hidden",
  } as const;
}
