// src/features/shared/types/page-title.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { ReactNode } from "react";

export type PageTitleProps = Omit<StackProps, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};
