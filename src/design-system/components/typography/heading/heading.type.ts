// src/design-system/components/typography/heading/heading.type.ts

import type { HeadingProps as ChakraHeadingProps } from "@chakra-ui/react";

export type HeadingProps = ChakraHeadingProps & {
  noTooltip?: boolean;
  /** Keep N trailing characters visible while truncating the middle with ellipsis. */
  middleClamp?: number;
};
