// src/design-system/components/layout/flex-box/flex-box.type.ts

import type { StackProps as ChakraStackProps } from "@chakra-ui/react";

export type StackProps = ChakraStackProps;

export type StackFlexDirection = Exclude<
  NonNullable<StackProps["flexDir"]>,
  readonly unknown[] | Record<string, unknown>
>;

export type AStackProps = StackProps & {
  smFlexDir?: StackFlexDirection;
  lgSmallFlexDir?: StackFlexDirection;
};
