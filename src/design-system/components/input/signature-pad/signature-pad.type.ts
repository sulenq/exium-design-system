// src/design-system/components/input/signature-pad/signature-pad.type.ts

import type { BoxProps } from "@/design-system/components/layout/box/box.type";

export type SignatureStrokePoint = { x: number; y: number };

export type SignaturePadProps = Omit<BoxProps, "onChange"> & {
  value?: string | null;
  onChange?: (dataUrl: string | null, file: File | null) => void;
  height?: number;
  strokeColor?: string;
  strokeWidth?: number;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
};
