// src/design-system/components/feedback/status-label/status-label.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export type StatusLabelVariant = "dot" | "icon" | "subtle";

export type StatusLabelProps = Omit<StackProps, "children"> & {
  colorPalette?: string;
  variant?: StatusLabelVariant;
  icon?: Icon;
  children: ReactNode;
};
