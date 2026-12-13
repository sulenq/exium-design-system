// src/design-system/components/layout/separator/separator.type.ts

import type { BoxProps } from "@/design-system/components/layout/box/box.type";

export type SeparatorProps = BoxProps & {
  orientation?: "vertical" | "horizontal";
};
