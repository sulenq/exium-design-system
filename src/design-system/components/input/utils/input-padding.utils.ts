// src/design-system/components/input/utils/input-padding.utils.ts

import type {
  InputPaddingConfig,
  InputSizeKey,
} from "@/design-system/components/input/utils/input-padding.utils.type";

const INPUT_PADDING_MAP: Record<InputSizeKey, InputPaddingConfig> = {
  "2xs": {
    space: 2,
    padX: 8,
    px: "8px",
    iconSize: "xs",
    endPaddingPx: 26,
  },
  xs: {
    space: 2,
    padX: 8,
    px: "8px",
    iconSize: "xs",
    endPaddingPx: 26,
  },
  sm: {
    space: 2.5,
    padX: 10,
    px: "10px",
    iconSize: "sm",
    endPaddingPx: 32,
  },
  md: {
    space: 3,
    padX: 12,
    px: "12px",
    iconSize: "md",
    endPaddingPx: 36,
  },
  lg: {
    space: 4,
    padX: 16,
    px: "16px",
    iconSize: "md",
    endPaddingPx: 44,
  },
  xl: {
    space: 4.5,
    padX: 18,
    px: "18px",
    iconSize: "lg",
    endPaddingPx: 50,
  },
  "2xl": {
    space: 5,
    padX: 20,
    px: "20px",
    iconSize: "lg",
    endPaddingPx: 52,
  },
};

export function getInputPaddingConfig(size?: string): InputPaddingConfig {
  if (size && size in INPUT_PADDING_MAP) {
    return INPUT_PADDING_MAP[size as InputSizeKey];
  }
  return INPUT_PADDING_MAP.md;
}
