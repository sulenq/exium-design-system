// src/design-system/components/input/input-group/input-group.tsx

import type { InputGroupProps } from "@/design-system/components/input/input-group/input-group.type";
import { InputGroup as ChakraInputGroup } from "@chakra-ui/react";

export const InputGroup = (props: InputGroupProps) => {
  // Props
  const { endElementProps, w = "full", ...restProps } = props;

  return (
    <ChakraInputGroup
      w={w}
      endElementProps={{ zIndex: 2, ...endElementProps }}
      {...restProps}
    />
  );
};
