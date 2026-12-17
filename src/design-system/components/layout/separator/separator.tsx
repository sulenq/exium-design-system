// src/design-system/components/layout/separator/separator.tsx

import { Box } from "@/design-system/components/layout/box/box";
import type { SeparatorProps } from "@/design-system/components/layout/separator/separator.type";

export const Separator = (props: SeparatorProps) => {
  // Props
  const { orientation = "vertical", borderColor, ...restProps } = props;

  // Derived Values
  const isVertical = orientation === "horizontal";

  return (
    <Box
      flexShrink={0}
      alignSelf={"stretch"}
      w={isVertical ? "1px" : "full"}
      h={isVertical ? "full" : "1px"}
      bg={borderColor || "border"}
      my={1}
      {...restProps}
    />
  );
};
