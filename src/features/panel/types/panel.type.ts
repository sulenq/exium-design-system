// src/features/panel/types/panel.type.ts

import type { UserRole } from "@/shared/types/common-response.type";
import type { ComponentType, ReactNode } from "react";

// Reuse the project's UserRole as Permission (no separate RBAC table exists in this repo)
export type Permission = UserRole;

// Add new kinds here; each kind maps to one registry entry
export type PanelKind = "table" | "order";

export type PanelDescriptor = {
  kind: PanelKind;
  id: string;
};

export type PanelContentProps = {
  id: string;
  onClose: () => void;
};

export type PanelRegistryEntry = {
  component: ComponentType<PanelContentProps>;
  // Reuse the project's generated/local Permission type. Omit = no permission required
  permission?: Permission;
  // i18n message key for the header title (Paraglide)
  titleKey: "panel.table.title" | "panel.order.title";
};

export type PanelRegistry = Record<PanelKind, PanelRegistryEntry>;

export type PanelPendingTransition =
  | { type: "close" }
  | { type: "open"; descriptor: PanelDescriptor };

export type PanelStoreState = {
  isDirty: boolean;
  pendingTransition: PanelPendingTransition | null;
  setDirty: (value: boolean) => void;
  setPendingTransition: (transition: PanelPendingTransition | null) => void;
  reset: () => void;
};

export type PanelShellProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export type DirtyConfirmDialogProps = {
  opened: boolean;
  onDiscard: () => void;
  onContinue: () => void;
};

export type TablePanelDetail = {
  id: string;
  name: string;
  status: "available" | "occupied" | "reserved";
  capacity: number;
  note: string;
};

export type TablePanelFormValues = {
  note: string;
};

export type OrderPanelItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
};

export type OrderPanelDetail = {
  id: string;
  status: "open" | "preparing" | "served";
  tableName: string;
  items: OrderPanelItem[];
  note: string;
};

export type OrderPanelFormValues = {
  note: string;
};

export type UsePanelReturn = {
  active: PanelDescriptor | null;
  isOpen: boolean;
  open: (descriptor: PanelDescriptor) => void;
  close: () => void;
  confirmDiscard: () => void;
  cancelDiscard: () => void;
  hasPendingDiscard: boolean;
};

