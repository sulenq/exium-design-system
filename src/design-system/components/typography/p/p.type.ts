// src/design-system/components/typography/p/p.type.ts

import type { SpanProps, TextProps } from "@chakra-ui/react";

export type PProps = TextProps & {
  href?: string;
  target?: string;
  rel?: string;
  noTooltip?: boolean;
};

export type TNumProps = {
  numberFont?: boolean;
} & SpanProps;
