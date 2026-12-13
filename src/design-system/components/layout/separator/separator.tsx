// src/design-system/components/layout/separator/separator.tsx

import { Box } from "@/design-system/components/layout/box/box";
import type { SeparatorProps } from "@/design-system/components/layout/separator/separator.type";

export const Separator = (props: SeparatorProps) => {
  // Props
  const { orientation = "vertical", ...restProps } = props;

  // Derived Values
  const isVertical = orientation === "vertical";

  return (
    <Box
      alignSelf={"stretch"}
      w={isVertical ? "1px" : "full"}
      bg={"border"}
      my={1}
      {...restProps}
    />
  );
};
