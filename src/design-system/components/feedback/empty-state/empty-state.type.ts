// src/design-system/components/feedback/empty-state/empty-state.type.ts

import type { AppIconProps } from "@/design-system/components/icon/app-icon/app-icon.type";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { ComponentType } from "react";

export type EmptyStateProps = StackProps & {
  icon?: ComponentType;
  iconProps?: AppIconProps;
  title?: string;
  description?: string;
};

export type StateNoResultProps = EmptyStateProps & {
  icon?: ComponentType;
  query?: string;
};

export type StateRetryProps = EmptyStateProps & {
  onRetry?: () => void;
};
