// src/design-system/components/layout/separator/separator.tsx

import { Box } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import type { SeparatorProps } from "@/design-system/components/layout/separator/separator.type";

const SEPARATOR_COLOR = "border";

export const Separator = (props: SeparatorProps) => {
  // Props
  const { orientation = "horizontal", borderColor, mx, ...restProps } = props;

  // Derived Values
  const isVertical = orientation === "vertical";

  if (isVertical)
    return (
      <Box
        flexShrink={0}
        alignSelf={"stretch"}
        w={"1px"}
        bg={borderColor || SEPARATOR_COLOR}
        {...restProps}
      />
    );

  return (
    <Center px={mx}>
      <Box
        flexShrink={0}
        alignSelf={isVertical ? "stretch" : undefined}
        w={isVertical ? "1px" : "full"}
        h={isVertical ? undefined : "1px"}
        bg={borderColor || SEPARATOR_COLOR}
        {...restProps}
      />
    </Center>
  );
};
