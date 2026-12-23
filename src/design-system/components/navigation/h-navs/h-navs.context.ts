// src/design-system/components/navigation/h-navs/h-navs.context.ts

import type { HNavsContextValue } from "@/design-system/components/navigation/h-navs/h-navs.type";
import { createContext, useContext } from "react";

export const HNavsContext = createContext<HNavsContextValue | null>(null);

export function useHNavsContext(): HNavsContextValue {
  const ctx = useContext(HNavsContext);
  if (!ctx) {
    throw new Error("useHNavsContext must be used within HNavs");
  }
  return ctx;
}

