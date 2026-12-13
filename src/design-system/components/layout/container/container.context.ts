// src/design-system/components/layout/container/container.context.ts

import type { ContainerContextValue } from "@/design-system/components/layout/container/container.type";
import { createContext, useContext } from "react";

export const ContainerContext = createContext<ContainerContextValue | null>(
  null,
);

export function useContainerContext() {
  const context = useContext(ContainerContext);
  if (!context) {
    throw new Error("useContainerContext must be used inside Container.Root");
  }
  return context;
}

