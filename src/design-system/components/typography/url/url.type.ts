// src/design-system/components/typography/url/url.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type UrlProps = Omit<StackProps, "children"> & {
  url?: string | null;
  label?: string;
  isExternalLink?: boolean;
  maxW?: StackProps["maxW"];
  lineClamp?: number;
  /** Keep N trailing characters visible while truncating the middle with ellipsis. */
  middleClamp?: number;
};
