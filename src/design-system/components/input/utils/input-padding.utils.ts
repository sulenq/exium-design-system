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
    endPaddingPx: 32,
  },
  xs: {
    space: 2,
    padX: 8,
    px: "8px",
    endPaddingPx: 32,
  },
  sm: {
    space: 2.5,
    padX: 10,
    px: "10px",
    endPaddingPx: 34,
  },
  md: {
    space: 3,
    padX: 12,
    px: "12px",
    endPaddingPx: 36,
  },
  lg: {
    space: 4,
    padX: 16,
    px: "16px",
    endPaddingPx: 44,
  },
  xl: {
    space: 4.5,
    padX: 18,
    px: "18px",
    endPaddingPx: 46,
  },
  "2xl": {
    space: 5,
    padX: 20,
    px: "20px",
    endPaddingPx: 48,
  },
};

export function getInputPaddingConfig(size?: string): InputPaddingConfig {
  if (size && size in INPUT_PADDING_MAP) {
    return INPUT_PADDING_MAP[size as InputSizeKey];
  }
  return INPUT_PADDING_MAP.md;
}
