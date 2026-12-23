// src/design-system/components/navigation/h-navs/h-navs.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { NavItem, NavNode } from "@/shared/types/nav.type";

export type HNavsProps<TNavKey extends string = string> = StackProps & {
  navs: Record<TNavKey, NavItem>;
  navKeys?: TNavKey[];
  items?: NavNode<TNavKey>[];
  activeKey?: TNavKey | null;
  hasPermission?: (permission?: string) => boolean;
  showChildrenNodeIcon?: boolean;
  onNavClick?: (key: TNavKey) => void;
};

export type HNavsContextValue = {
  navs: Record<string, NavItem>;
  activeKey?: string | null;
  activePathKeys: Set<string>;
  showChildrenNodeIcon: boolean;
  onNavClick?: (key: string) => void;
};

export type HNavModeProps = {
  node: NavNode<string>;
  nav: NavItem;
  label: string;
  isActive: boolean;
  isHighlighted: boolean;
};

export type HNavMenuNodeProps = {
  node: NavNode<string>;
  parentModalKey: string;
  onLeafSelect: () => void;
};
