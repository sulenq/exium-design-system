// src/design-system/components/feedback/verification-trigger/verification-trigger.type.ts

import type { ButtonProps } from "@/design-system/components/button/button/button.type";
import type { ReactNode } from "react";

export type VerificationDecision = "approve" | "reject";

export type VerificationFormValues = {
  decision: VerificationDecision;
  note: string;
};

export type VerificationTriggerButtonProps = ButtonProps & {
  label?: string;
};

export type VerificationTriggerModalProps = {
  modalKey: string;
  trigger?: ReactNode;
  title: string;
  description?: string;
  approveLabel?: string;
  rejectLabel?: string;
  defaultDecision?: VerificationDecision;
  isSubmitting?: boolean;
  onConfirm: (
    decision: VerificationDecision,
    note: string,
  ) => Promise<void> | void;
};

export type VerificationTriggerProps = Omit<
  VerificationTriggerModalProps,
  "trigger"
> & {
  children?: ReactNode;
  triggerLabel?: string;
  triggerProps?: ButtonProps;
};
