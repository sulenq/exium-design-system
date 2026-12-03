// src/design-system/components/layout/label-container/label-container.tsx

import type { LabelContainerProps } from "@/design-system/components/layout/label-container/label-container.type";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { chakra } from "@chakra-ui/react";
import type { MouseEvent } from "react";

export const LabelContainer = (props: LabelContainerProps) => {
  const { children, targetRef, asLabel = true } = props;

  if (asLabel) {
    return (
      <chakra.label display={"flex"} alignItems={"center"} cursor={"pointer"}>
        {children}
      </chakra.label>
    );
  }

  return (
    <HStack
      cursor={"pointer"}
      onClick={(e: MouseEvent<HTMLDivElement>) => {
        if (targetRef?.current?.contains(e.target as Node)) return;
        targetRef?.current?.click();
      }}
    >
      {children}
    </HStack>
  );
};
