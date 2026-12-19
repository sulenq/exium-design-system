// src/design-system/components/input/utils/input-padding.utils.type.ts

export type InputSizeKey = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type InputPaddingConfig = {
  /** Chakra spacing token for horizontal padding (pl / icon right offset). */
  space: number;
  /** Numeric horizontal padding in px (matches Chakra space * 4). */
  padX: number;
  /** CSS pixel string for horizontal padding (e.g. "8px", "12px"). */
  px: string;
  /** Adaptive icon size token matching the input size. */
  iconSize: "xs" | "sm" | "md" | "lg";
  /** Adaptive right padding in px when a single trailing icon/addon is shown. */
  endPaddingPx: number;
};

