// src/design-system/components/feedback/state-access-denied/state.access-denied.tsx

"use client";

import type { EmptyStateProps } from "@/design-system/components/feedback/empty-state/empty-state.type";
import EmptyState from "@/design-system/components/feedback/empty-state/empty-state";
import { t } from "@/shared/libs/i18n";
import { ProhibitIcon as BanIcon } from "@phosphor-icons/react";

export const StateAccessDenied = (props: EmptyStateProps) => {
  // Props
  const {
    icon = BanIcon,
    title = t["common.forbidden"](),
    description = t["common.dont_have_access"](),
    children,
    ...restProps
  } = props;

  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      {...restProps}
    >
      {children}
    </EmptyState>
  );
};
