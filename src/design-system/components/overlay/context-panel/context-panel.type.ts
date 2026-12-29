// src/design-system/components/overlay/context-panel/context-panel.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { BoxProps } from "@chakra-ui/react";
import type { ReactElement, ReactNode } from "react";

export type ContextPanelVariant = "push" | "overlay";

export type ContextPanelOpenOptions = {
  maxW?: string;
  variant?: ContextPanelVariant;
};

export type ContextPanelStackEntry = {
  id: number;
  content: ReactNode;
  maxW: string | null;
  variant: ContextPanelVariant | null;
};

export type ContextPanelStateValue = {
  isOpen: boolean;
  canGoBack: boolean;
  content: ReactNode | null;
  maxW: string;
  variant: ContextPanelVariant;
};

export type ContextPanelActionsValue = {
  open: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  push: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  back: () => void;
  close: () => void;
  toggle: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
};

export type ContextPanelHookValue = {
  isOpen: boolean;
  canGoBack: boolean;
  open: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  push: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  back: () => void;
  close: () => void;
  toggle: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
};

export type ContextPanelRootProps = {
  children: ReactNode;
  maxW?: string;
  variant?: ContextPanelVariant;
  closeOnEsc?: boolean;
  syncHistory?: boolean;
  defaultOpen?: boolean;
  defaultContent?: ReactNode;
};

export type ContextPanelTriggerProps = {
  content: ReactNode;
  children: ReactElement;
};

export type ContextPanelContentProps = BoxProps & {
  "aria-label"?: string;
};

export type ContextPanelHeaderProps = StackProps & {
  withCloseButton?: boolean;
  withBackButton?: boolean;
};

export type ContextPanelBodyProps = StackProps;

export type ContextPanelFooterProps = StackProps;
