// src/design-system/components/shell/header-container/header-container.tsx

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { forwardRef } from "react";

export const HeaderContainer = forwardRef<HTMLDivElement, StackProps>(
  function HeaderContainer(props, ref) {
    // Props
    const { children, ...restProps } = props;

    return (
      <HStack
        ref={ref}
        flexShrink={0}
        align={"center"}
        justify={"space-between"}
        gap={4}
        minH={"headerH"}
        py={2}
        px={4}
        {...restProps}
      >
        {children}
      </HStack>
    );
  },
);
