// src/design-system/components/input/utils/input-padding.utils.ts

import type {
  InputPaddingConfig,
  InputSizeKey,
} from "@/design-system/components/input/utils/input-padding.utils.type";

// Right-icon padding keeps a 16px (spacing 4) gap between label text and trailing icon
const INPUT_PADDING_MAP: Record<InputSizeKey, InputPaddingConfig> = {
  "2xs": {
    space: 2,
    padX: 8,
    px: "8px",
    endPaddingPx: 40,
  },
  xs: {
    space: 2,
    padX: 8,
    px: "8px",
    endPaddingPx: 40,
  },
  sm: {
    space: 2.5,
    padX: 10,
    px: "10px",
    endPaddingPx: 42,
  },
  md: {
    space: 3,
    padX: 12,
    px: "12px",
    endPaddingPx: 48,
  },
  lg: {
    space: 4,
    padX: 16,
    px: "16px",
    endPaddingPx: 52,
  },
  xl: {
    space: 4.5,
    padX: 18,
    px: "18px",
    endPaddingPx: 54,
  },
  "2xl": {
    space: 5,
    padX: 20,
    px: "20px",
    endPaddingPx: 56,
  },
};

export function getInputPaddingConfig(size?: string): InputPaddingConfig {
  if (size && size in INPUT_PADDING_MAP) {
    return INPUT_PADDING_MAP[size as InputSizeKey];
  }
  return INPUT_PADDING_MAP.md;
}
