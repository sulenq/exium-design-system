// src/design-system/components/floorplan/contexts/floorplan.context.ts

import type { FloorplanContextValue } from "@/design-system/components/floorplan/types/floorplan.type";
import { createContext, useContext } from "react";

export const FloorplanContext = createContext<FloorplanContextValue | null>(
  null,
);

export function useFloorplanContext(): FloorplanContextValue {
  const context = useContext(FloorplanContext);
  if (!context) {
    throw new Error(
      "useFloorplanContext must be used inside a FloorplanContextProvider",
    );
  }
  return context;
}

