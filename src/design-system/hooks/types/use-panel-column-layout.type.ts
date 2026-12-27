// src/design-system/hooks/types/use-panel-column-layout.type.ts

import type { ContextPanelVariant } from "@/design-system/components/overlay/context-panel/context-panel.type";
import type { RefObject } from "react";

export type PanelLayoutMetrics = {
  rowWidth: number;
  scrollbarWidth: number;
};

export type UsePanelColumnLayoutOptions = {
  /** Minimum card/column width in pixels when computing auto-fill columns. Defaults to `300`. */
  minCardWidth?: number;
  /** Gap between grid columns in pixels. Defaults to `12`. */
  gap?: number;
  /** Total horizontal padding (left + right) inside the scroll area around the grid in pixels. Defaults to `48`. */
  paddingX?: number;
  /** Optional gap in pixels between the main area and the docked side panel in the outer row. Defaults to `0`. */
  outerGap?: number;
  /** Minimum acceptable side-panel width in pixels before falling back to `"overlay"`. Defaults to `320`. */
  minPanelWidth?: number;
  /** Maximum side-panel width cap in pixels for push layout. Defaults to `480`. */
  maxPanelWidth?: number;
  /** Fallback panel width in pixels before measurement or when using `"overlay"`. Defaults to `420`. */
  fallbackPanelWidth?: number;
};

export type UsePanelColumnLayoutReturn<
  TRow extends HTMLElement = HTMLDivElement,
  TScroll extends HTMLElement = HTMLDivElement,
> = {
  rowRef: RefObject<TRow | null>;
  scrollRef: RefObject<TScroll | null>;
  variant: ContextPanelVariant;
  maxW: string;
  closedCols: number;
  colWidth: number;
  canPushOneColumn: boolean;
  isMeasured: boolean;
};

