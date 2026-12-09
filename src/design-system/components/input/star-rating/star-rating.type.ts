// src/design-system/components/input/star-rating/star-rating.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type StarRatingProps = Omit<StackProps, "onChange"> & {
  value?: number;
  onChange?: (value: number) => void;
  max?: number;
  allowHalf?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  colorPalette?: string;
};

