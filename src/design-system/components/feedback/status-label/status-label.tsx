// src/design-system/components/feedback/status-label/status-label.tsx

import type { StatusLabelProps } from "@/design-system/components/feedback/status-label/status-label.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Circle } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";

export const StatusLabel = (props: StatusLabelProps) => {
  // Props
  const {
    colorPalette = "neutral",
    variant = "dot",
    icon,
    children,
    ...restProps
  } = props;

  // Derived Values
  const isSubtle = variant === "subtle";
  const showIcon = variant === "icon" && icon !== undefined;
  const showDot = !showIcon;

  return (
    <HStack
      display={"inline-flex"}
      align={"center"}
      gap={2}
      px={isSubtle ? 2 : 0}
      py={isSubtle ? 1 : 0}
      bg={isSubtle ? `${colorPalette}.subtle` : undefined}
      rounded={isSubtle ? "full" : undefined}
      flexShrink={0}
      {...restProps}
    >
      {showDot && (
        <Circle
          flexShrink={0}
          aspectRatio={1}
          w={"6px"}
          h={"6px"}
          mb={"1px"}
          bg={`${colorPalette}.solid`}
        />
      )}

      {showIcon && (
        <AppIcon
          icon={icon}
          boxSize={3.5}
          color={`${colorPalette}.fg`}
          flexShrink={0}
        />
      )}

      <P
        fontSize={"sm"}
        color={isSubtle ? `${colorPalette}.fg` : "fg.muted"}
        whiteSpace={"nowrap"}
      >
        {children}
      </P>
    </HStack>
  );
};
