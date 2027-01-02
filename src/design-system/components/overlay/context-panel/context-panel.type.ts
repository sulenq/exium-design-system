// src/design-system/components/overlay/context-panel/context-panel.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { PProps } from "@/design-system/components/typography/p/p.type";
import type { BoxProps } from "@chakra-ui/react";
import type { ReactElement, ReactNode } from "react";

export type ContextPanelVariant = "push" | "overlay";

export type ContextPanelContentVariant = "default" | "full";

export type ContextPanelUrlParams = Record<string, string | null | undefined>;

export type ContextPanelOpenOptions = {
  maxW?: string;
  variant?: ContextPanelVariant;
  /** URL search param updates pushed with this history entry for refresh & deep-link support. */
  urlParams?: ContextPanelUrlParams;
};

export type ContextPanelRestoreEntry = {
  /** Stable key used to preserve mounted DOM & scrollTop across stack updates. */
  key?: string;
  content: ReactNode;
  options?: ContextPanelOpenOptions;
};

export type ContextPanelRestoreOptions = {
  /** Optional navigation overrides for URL-driven panels (e.g. useContextPanelDisclosure). */
  onBack?: () => void;
  onClose?: () => void;
};

export type ContextPanelStackEntry = {
  id: number;
  key?: string;
  content: ReactNode;
  maxW: string | null;
  variant: ContextPanelVariant | null;
  urlParams: ContextPanelUrlParams | null;
};

export type ContextPanelStateValue = {
  isOpen: boolean;
  canGoBack: boolean;
  content: ReactNode | null;
  stack: ContextPanelStackEntry[];
  maxW: string;
  variant: ContextPanelVariant;
};

export type ContextPanelActionsValue = {
  open: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  push: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  restore: (
    entries: ContextPanelRestoreEntry[],
    options?: ContextPanelRestoreOptions,
  ) => void;
  back: () => void;
  close: () => void;
  toggle: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
};

export type ContextPanelHookValue = {
  isOpen: boolean;
  canGoBack: boolean;
  open: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  push: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
  restore: (
    entries: ContextPanelRestoreEntry[],
    options?: ContextPanelRestoreOptions,
  ) => void;
  back: () => void;
  close: () => void;
  toggle: (content: ReactNode, options?: ContextPanelOpenOptions) => void;
};

export type ContextPanelRegistryEntryContext = {
  panelKey: string;
  segments: string[];
  activeKey: string;
  push: (subKey: string) => void;
  replaceSibling: (subKey: string) => void;
  back: () => void;
  close: () => void;
};

export type ContextPanelRegistryResolver = (
  ctx: ContextPanelRegistryEntryContext,
) => ReactNode | ContextPanelRestoreEntry[];

export type ContextPanelRegistry = Record<string, ContextPanelRegistryResolver>;

export type ContextPanelRootProps = {
  children: ReactNode;
  maxW?: string;
  variant?: ContextPanelVariant;
  closeOnEsc?: boolean;
  syncHistory?: boolean;
  defaultOpen?: boolean;
  defaultContent?: ReactNode;
  /** Optional URL-driven panel registry mapping `?panel=<key>.<segments>` to content. */
  registry?: ContextPanelRegistry;
};

export type ContextPanelTriggerProps = {
  content: ReactNode;
  children: ReactElement;
};

export type ContextPanelContentProps = BoxProps & {
  "aria-label"?: string;
  variant?: ContextPanelContentVariant;
};

export type ContextPanelHeaderProps = StackProps & {
  withCloseButton?: boolean;
  withBackButton?: boolean;
};

export type ContextPanelTitleProps = PProps;

export type ContextPanelBodyProps = StackProps;

export type ContextPanelFooterProps = StackProps;
