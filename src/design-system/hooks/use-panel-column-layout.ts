// src/design-system/hooks/use-panel-column-layout.ts

import type {
  PanelLayoutMetrics,
  UsePanelColumnLayoutOptions,
  UsePanelColumnLayoutReturn,
} from "@/design-system/hooks/types/use-panel-column-layout.type";
import { useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_MIN_CARD_WIDTH_PX = 300;
const DEFAULT_GAP_PX = 12;
const DEFAULT_PADDING_X_PX = 48;
const DEFAULT_OUTER_GAP_PX = 0;
const DEFAULT_MIN_PANEL_WIDTH_PX = 320;
const DEFAULT_MAX_PANEL_WIDTH_PX = 480;
const DEFAULT_FALLBACK_PANEL_WIDTH_PX = 420;

export function usePanelColumnLayout<
  TRow extends HTMLElement = HTMLDivElement,
  TScroll extends HTMLElement = HTMLDivElement,
>(
  options: UsePanelColumnLayoutOptions = {},
): UsePanelColumnLayoutReturn<TRow, TScroll> {
  // Options
  const {
    minCardWidth = DEFAULT_MIN_CARD_WIDTH_PX,
    gap = DEFAULT_GAP_PX,
    paddingX = DEFAULT_PADDING_X_PX,
    outerGap = DEFAULT_OUTER_GAP_PX,
    minPanelWidth = DEFAULT_MIN_PANEL_WIDTH_PX,
    maxPanelWidth = DEFAULT_MAX_PANEL_WIDTH_PX,
    fallbackPanelWidth = DEFAULT_FALLBACK_PANEL_WIDTH_PX,
  } = options;

  // Refs
  const rowRef = useRef<TRow | null>(null);
  const scrollRef = useRef<TScroll | null>(null);

  // States
  const [metrics, setMetrics] = useState<PanelLayoutMetrics>({
    rowWidth: 0,
    scrollbarWidth: 0,
  });

  // Effects — observe outer row width (stable across panel open/close) and vertical scrollbar width
  useEffect(() => {
    const rowEl = rowRef.current;
    const scrollEl = scrollRef.current;
    if (!rowEl) return;

    const measure = () => {
      const rowWidth = rowEl.clientWidth;
      const scrollbarWidth = scrollEl
        ? Math.max(0, scrollEl.offsetWidth - scrollEl.clientWidth)
        : 0;

      setMetrics((prev) =>
        prev.rowWidth === rowWidth && prev.scrollbarWidth === scrollbarWidth
          ? prev
          : { rowWidth, scrollbarWidth },
      );
    };

    const observer = new ResizeObserver(measure);
    observer.observe(rowEl);
    if (scrollEl) {
      observer.observe(scrollEl);
    }

    // Ensure measurement also runs immediately after HMR/remount on an already laid-out element.
    const rafId = requestAnimationFrame(measure);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Derived Values — compute exact panel width so pushing removes 1 column without resizing remaining cards
  const layout = useMemo(() => {
    const { rowWidth, scrollbarWidth } = metrics;
    if (rowWidth <= 0) {
      return {
        variant: "push" as const,
        maxW: `${fallbackPanelWidth}px`,
        closedCols: 0,
        colWidth: 0,
        canPushOneColumn: false,
        isMeasured: false,
      };
    }

    const availableGridWidth = rowWidth - paddingX - scrollbarWidth;
    const closedCols = Math.max(
      1,
      Math.floor((availableGridWidth + gap) / (minCardWidth + gap)),
    );
    const colWidth = (availableGridWidth - (closedCols - 1) * gap) / closedCols;
    const exactPanelWidth = Math.round(colWidth + gap - outerGap);
    const canPushOneColumn =
      closedCols >= 2 && exactPanelWidth >= minPanelWidth;

    if (!canPushOneColumn) {
      return {
        variant: "overlay" as const,
        maxW: `${fallbackPanelWidth}px`,
        closedCols,
        colWidth,
        canPushOneColumn: false,
        isMeasured: true,
      };
    }

    return {
      variant: "push" as const,
      maxW: `${Math.min(maxPanelWidth, exactPanelWidth)}px`,
      closedCols,
      colWidth,
      canPushOneColumn: true,
      isMeasured: true,
    };
  }, [
    metrics,
    minCardWidth,
    gap,
    paddingX,
    outerGap,
    minPanelWidth,
    maxPanelWidth,
    fallbackPanelWidth,
  ]);

  return {
    rowRef,
    scrollRef,
    ...layout,
  };
}
