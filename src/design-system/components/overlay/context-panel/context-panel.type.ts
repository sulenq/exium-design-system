// src/design-system/components/overlay/context-panel/context-panel.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { BoxProps } from "@chakra-ui/react";
import type { ReactElement, ReactNode } from "react";

export type ContextPanelMode = "push" | "overlay";

export type ContextPanelStateValue = {
  isOpen: boolean;
  content: ReactNode | null;
  width: string;
  mode: ContextPanelMode;
};

export type ContextPanelActionsValue = {
  open: (content: ReactNode) => void;
  close: () => void;
  toggle: (content: ReactNode) => void;
};

export type ContextPanelHookValue = {
  isOpen: boolean;
  open: (content: ReactNode) => void;
  close: () => void;
  toggle: (content: ReactNode) => void;
};

export type ContextPanelRootProps = {
  children: ReactNode;
  width?: string;
  mode?: ContextPanelMode;
  closeOnEsc?: boolean;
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
