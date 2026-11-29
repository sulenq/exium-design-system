// src/design-system/components/shell/common-app-shell/common-app-shell.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { ReactNode } from "react";

export type CommonAppShellProps = StackProps & {
  /** Page content. Defaults to the router `Outlet`. */
  children?: ReactNode;
};
