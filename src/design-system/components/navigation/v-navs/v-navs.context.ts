// src/design-system/components/navigation/v-navs/v-navs.context.ts

import type { VNavsContextValue } from "@/design-system/components/navigation/v-navs/v-navs.type";
import { createContext, useContext } from "react";

export const VNavsContext = createContext<VNavsContextValue | null>(null);

export function useVNavsContext(): VNavsContextValue {
  const ctx = useContext(VNavsContext);
  if (!ctx) {
    throw new Error("useVNavsContext must be used within VNavs");
  }
  return ctx;
}

