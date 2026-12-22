// src/design-system/components/feedback/state-no-data/state.no-data.tsx

"use client";

import EmptyState from "@/design-system/components/feedback/empty-state/empty-state";
import type { EmptyStateProps } from "@/design-system/components/feedback/empty-state/empty-state.type";
import { t } from "@/shared/libs/i18n";
import { EmptyIcon } from "@phosphor-icons/react";

export const StateNoData = (props: EmptyStateProps) => {
  // Props
  const {
    icon = EmptyIcon,
    title = t["common.no_data"](),
    description,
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
