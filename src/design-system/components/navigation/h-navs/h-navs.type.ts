// src/design-system/components/navigation/h-navs/h-navs.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { NavItem, NavNode } from "@/shared/types/nav.type";

export type HNavsProps<TNavKey extends string = string> = StackProps & {
  navs: Record<TNavKey, NavItem>;
  navKeys?: TNavKey[];
  items?: NavNode<TNavKey>[];
  activeKey?: TNavKey | null;
  hasPermission?: (permission?: string) => boolean;
  onNavClick?: (key: TNavKey) => void;
};
