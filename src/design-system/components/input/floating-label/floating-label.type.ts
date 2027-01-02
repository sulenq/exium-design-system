// src/design-system/components/input/floating-label/floating-label.type.ts

import type { BoxProps } from "@/design-system/components/layout/box/box.type";
import type { Field as ChakraField } from "@chakra-ui/react";
import type { ReactNode } from "react";

export type FloatingLabelProps = Omit<BoxProps, "children"> & {
  label: ReactNode;
  optional?: boolean;
  left?: string;
  right?: string;
  labelProps?: ChakraField.LabelProps;
};
