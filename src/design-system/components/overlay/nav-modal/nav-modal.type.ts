// src/design-system/components/overlay/nav-modal/nav-modal.type.ts

import type { ComponentType, ReactNode } from "react";

export type NavModalNavEntry = {
  title: string;
  icon?: ComponentType;
};

export type NavModalGroup = {
  key?: string;
  title?: string;
  children?: readonly { readonly key: string }[];
};

export type NavModalProps = {
  modalKey: string;
  title?: string;
  navGroups: readonly NavModalGroup[];
  navs: Record<string, NavModalNavEntry>;
  defaultActiveKey?: string | null;
  activeKey?: string | null;
  onActiveKeyChange?: (key: string | null) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  renderPage?: (activeKey: string) => ReactNode;
  children: ReactNode;
};

