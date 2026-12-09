// src/design-system/components/typography/types/middle-clamp.type.ts

export type MiddleClampSplitResult = {
  isMiddleClamped: boolean;
  head: string;
  tail: string;
};

export type MiddleClampContentProps = {
  head: string;
  tail: string;
};

export type MiddleClampElementParams = {
  isMiddleClamped: boolean;
  asProp?: unknown;
  textAlign?: unknown;
};
