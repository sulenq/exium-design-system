// src/design-system/components/overlay/nav-modal/nav-modal.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { VScrollContainerProps } from "@/design-system/components/layout/scroll-container/scroll-container.type";
import type {
  ModalContentProps,
  ModalTriggerProps,
} from "@/design-system/components/overlay/modal/modal.type";
import type { ReactNode } from "react";

export type NavModalContextValue = {
  modalKey: string;
  activeKey: string | null;
  setActiveKey: (key: string | null) => void;
  open: () => void;
  close: () => void;
  back: () => void;
  isSmallViewport: boolean;
};

export type NavModalRootProps = {
  modalKey: string;
  defaultActiveKey?: string | null;
  activeKey?: string | null;
  onActiveKeyChange?: (key: string | null) => void;
  clearSearchKeys?: string[];
  children: ReactNode;
};

export type NavModalTriggerProps = ModalTriggerProps;
export type NavModalContentProps = ModalContentProps;
export type NavModalSidebarProps = StackProps;
export type NavModalSidebarHeaderProps = StackProps;
export type NavModalSidebarBodyProps = StackProps;
export type NavModalSidebarFooterProps = StackProps;
export type NavModalPageProps = StackProps;
export type NavModalPageHeaderProps = StackProps;
export type NavModalPageBodyProps = VScrollContainerProps;
export type NavModalPageFooterProps = StackProps;
