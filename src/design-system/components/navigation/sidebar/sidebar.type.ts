// src/design-system/components/navigation/sidebar/sidebar.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { VScrollContainerProps } from "@/design-system/components/layout/scroll-container/scroll-container.type";
import type { SeparatorProps } from "@/design-system/components/layout/separator/separator.type";
import type { ReactNode } from "react";

export type SidebarContextValue = {
  expanded: boolean;
  sidebarKey?: string;
  defaultExpanded: boolean;
  toggleExpanded: () => void;
};

type BaseSidebarRootProps = Omit<StackProps, "children"> & {
  children?: ReactNode;
  collapsedWidth?: number;
  expandedWidth?: number;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  showExpandToggleButton?: boolean;
};

export type ExpandableSidebarRootProps = BaseSidebarRootProps & {
  expandable: true;
  sidebarKey?: string;
};

export type NonExpandableSidebarRootProps = BaseSidebarRootProps & {
  expandable?: false;
  sidebarKey?: string;
};

export type SidebarRootProps =
  | ExpandableSidebarRootProps
  | NonExpandableSidebarRootProps;

export type SidebarHeaderProps = StackProps;

export type SidebarBodyProps = VScrollContainerProps;

export type SidebarFooterProps = StackProps;

export type SidebarSeparatorProps = SeparatorProps;

export type SidebarExpandToggleButtonProps = {
  sidebarKey?: string;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
};
