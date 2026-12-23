// src/design-system/components/navigation/v-navs/v-navs.type.ts

import type { AppIconProps } from "@/design-system/components/icon/app-icon/app-icon.type";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { NavButtonProps } from "@/design-system/components/navigation/nav/nav.type";
import type { NavGroup, NavItem, NavNode } from "@/shared/types/nav.type";

export type VNavsProps<TNavKey extends string = string> = StackProps & {
  groups: NavGroup<TNavKey>[];
  navs: Record<TNavKey, NavItem>;
  activeKey?: TNavKey;
  expanded?: boolean;
  expandAll?: boolean;
  hasPermission?: (permission?: string) => boolean;
  onNavClick?: (key: TNavKey) => void;
  navNodeProps?:
    | NavButtonProps
    | ((node: NavNode<TNavKey>, nav: NavItem) => NavButtonProps);
  showChildrenNodeIcon?: boolean;
};

export type VNavsContextValue = {
  navs: Record<string, NavItem>;
  activeKey?: string;
  activePathKeys: Set<string>;
  expanded: boolean;
  expandAll: boolean;
  showChildrenNodeIcon: boolean;
  onNavClick?: (key: string) => void;
  navNodeProps?:
    | NavButtonProps
    | ((node: NavNode<string>, nav: NavItem) => NavButtonProps);
};

export type VNavNodeProps = {
  node: NavNode<string>;
  depth?: number;
};

export type VNavModeProps = {
  node: NavNode<string>;
  nav: NavItem;
  navTitle: string;
  isActive: boolean;
  isAncestorActive: boolean;
  isSubNav: boolean;
  depth: number;
  resolvedNavNodeProps: NavButtonProps;
};

export type RailMenuNodeProps = {
  node: NavNode<string>;
};

export type VNavIconProps = AppIconProps & {
  nav: NavItem;
  expanded?: boolean;
};
