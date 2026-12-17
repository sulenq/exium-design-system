// src/design-system/components/feedback/state-retry/state.retry.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import type { StateRetryProps } from "@/design-system/components/feedback/feedback-state/feedback-state.type";
import FeedbackState from "@/design-system/components/feedback/feedback-state/feedback-state";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { WarningIcon as AlertTriangleIcon } from "@phosphor-icons/react";

export const StateRetry = (props: StateRetryProps) => {
  // Props
  const {
    icon = AlertTriangleIcon,
    title = t["common.something_went_wrong"](),
    description = t["common.please_try_again"](),
    onRetry,
    children,
    ...restProps
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <FeedbackState
      icon={icon}
      title={title}
      description={description}
      {...restProps}
    >
      <VStack gap={1}>
        <Button
          className={"clicky"}
          variant={"ghost"}
          colorPalette={colorPalette}
          mx={"auto"}
          size={"sm"}
          onClick={onRetry}
        >
          {t["action.retry"]()}
        </Button>

        {children}
      </VStack>
    </FeedbackState>
  );
};
