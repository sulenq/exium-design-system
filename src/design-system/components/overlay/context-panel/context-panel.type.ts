// src/design-system/components/overlay/context-panel/context-panel.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { BoxProps } from "@chakra-ui/react";
import type { ReactElement, ReactNode } from "react";

export type ContextPanelVariant = "push" | "overlay";

export type ContextPanelOpenOptions = {
  maxW?: string;
  variant?: ContextPanelVariant;
};

export type ContextPanelStateValue = {
  isOpen: boolean;
  content: ReactNode | null;
  maxW: string;
  variant: ContextPanelVariant;
};

export type ContextPanelActionsValue = {
  open: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  close: () => void;
  toggle: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
};

export type ContextPanelHookValue = {
  isOpen: boolean;
  open: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  close: () => void;
  toggle: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
};

export type ContextPanelRootProps = {
  children: ReactNode;
  maxW?: string;
  variant?: ContextPanelVariant;
  closeOnEsc?: boolean;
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
};

export type ContextPanelBodyProps = StackProps;

export type ContextPanelFooterProps = StackProps;
