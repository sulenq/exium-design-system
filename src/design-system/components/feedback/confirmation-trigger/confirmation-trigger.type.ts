// src/design-system/components/feedback/confirmation-trigger/confirmation-trigger.type.ts

import type { ButtonProps } from "@/design-system/components/button/button/button.type";
import type { ComponentType, ReactNode } from "react";

export type ConfirmationTriggerProps = {
  children?: ReactNode;
  icon?: ComponentType | ReactNode;
  title?: string;
  desc?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  colorPalette?: string;
  modalKey: string;
  /**
   * Props passed to the confirm button. Note: `loading` is ignored/deprecated as the dialog closes immediately upon confirmation.
   */
  confirmButtonProps?: Partial<ButtonProps>;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void | Promise<void>;
};

export type SlideToConfirmProps = {
  label: string;
  colorPalette: string;
  disabled?: boolean;
  resetKey?: string | number;
  onConfirm: () => void | boolean | Promise<void | boolean>;
};

export type ConfirmOptions = Omit<
  ConfirmationTriggerProps,
  "children" | "modalKey"
> & {
  modalKey?: string;
};

export type ConfirmationAlerterItem = {
  key: string;
  options: ConfirmOptions;
};

export type ConfirmationAlerterStore = {
  items: ConfirmationAlerterItem[];
  open: (key: string, options: ConfirmOptions) => void;
  close: (key: string) => void;
};
