// src/design-system/components/layout/separator/separator.tsx

import { Box } from "@/design-system/components/layout/box/box";
import type { SeparatorProps } from "@/design-system/components/layout/separator/separator.type";

export const Separator = (props: SeparatorProps) => {
  // Props
  const { orientation = "horizontal", borderColor, ...restProps } = props;

  // Derived Values
  const isVertical = orientation === "vertical";

  return (
    <Box
      flexShrink={0}
      alignSelf={isVertical ? "stretch" : undefined}
      w={isVertical ? "1px" : "full"}
      h={isVertical ? undefined : "1px"}
      bg={borderColor || "border"}
      {...restProps}
    />
  );
};
