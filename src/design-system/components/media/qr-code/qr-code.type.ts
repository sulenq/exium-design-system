// src/design-system/components/media/qr-code/qr-code.type.ts

import type { BoxProps } from "@/design-system/components/layout/box/box.type";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { ReactNode } from "react";

export type QrCodeSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type QrCodeVariant = "square" | "circle";

export type QrCodeShape = "square" | "circle";

/** Share of the code that can be damaged or covered and still scan: L 7%, M 15%, Q 25%, H 30%. */
export type QrCodeErrorCorrection = "L" | "M" | "Q" | "H";

export type QrCodeProps = Omit<StackProps, "children"> & {
  /** Text or URL to encode. */
  value: string;
  size?: QrCodeSize;
  /** Container shape: "square" (default) or "circle". */
  variant?: QrCodeVariant;
  /** Module dot shape: "square" (default) or "circle". */
  shape?: QrCodeShape;
  /** Chakra color palette for the QR modules. */
  colorPalette?: string;
  /** Default "M"; "H" when an `overlay` covers part of the code. */
  errorCorrection?: QrCodeErrorCorrection;
  /** Element centered on the code, e.g. a logo. Keep it small. */
  overlay?: ReactNode;
  /** Props forwarded to the overlay wrapper. */
  overlayProps?: BoxProps;
  /** Accessible description. Default: localized "QR code". */
  label?: string;
  /** Show a download button below the code. */
  downloadable?: boolean;
  /** File name of the downloaded PNG. Default "qr-code.png". */
  downloadFileName?: string;
};
