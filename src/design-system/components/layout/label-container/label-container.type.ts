// src/design-system/components/layout/label-container/label-container.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type LabelContainerProps = StackProps & {
  children: React.ReactNode;
  targetRef?: React.RefObject<HTMLInputElement>;
  asLabel?: boolean;
};
