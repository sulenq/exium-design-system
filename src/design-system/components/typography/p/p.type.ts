// src/design-system/components/typography/p/p.type.ts

import type { SpanProps, TextProps } from "@chakra-ui/react";

export type PProps = TextProps & {
  href?: string;
  target?: string;
  rel?: string;
  noTooltip?: boolean;
  /** Keep N trailing characters visible while truncating the middle with ellipsis. */
  middleClamp?: number;
};

export type TNumProps = {
  numberFont?: boolean;
} & SpanProps;
