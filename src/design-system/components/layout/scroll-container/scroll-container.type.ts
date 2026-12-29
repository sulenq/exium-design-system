// src/design-system/components/layout/scroll-container/scroll-container.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type VScrollContainerProps = StackProps & {
  showTopBorderOnScroll?: boolean;
  showBottomBorderOnScroll?: boolean;
  showScrollButtons?: boolean;
  enableScroll?: boolean;
};

export type HScrollContainerProps = StackProps & {
  showLeftBorderOnScroll?: boolean;
  showRightBorderOnScroll?: boolean;
  showScrollButtons?: boolean;
  enableScroll?: boolean;
};

import type { IconButtonProps } from "@/design-system/components/button/button/button.type";

export type ScrollDirection = "left" | "right" | "up" | "down";

export type ScrollButtonProps = Omit<
  IconButtonProps,
  "direction" | "aria-label"
> & {
  direction: ScrollDirection;
};
