// src/design-system/components/floorplan/contexts/floorplan.context.ts

import type {
  FloorplanActionsContextValue,
  FloorplanContextValue,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { createContext, useContext } from "react";

export const FloorplanContext = createContext<FloorplanContextValue | null>(
  null,
);

export const FloorplanActionsContext =
  createContext<FloorplanActionsContextValue | null>(null);

export function useFloorplanContext(): FloorplanContextValue {
  const context = useContext(FloorplanContext);
  if (!context) {
    throw new Error(
      "useFloorplanContext must be used inside a FloorplanContextProvider",
    );
  }
  return context;
}

export function useFloorplanActions(): FloorplanActionsContextValue {
  const context = useContext(FloorplanActionsContext);
  if (!context) {
    throw new Error(
      "useFloorplanActions must be used inside a FloorplanContextProvider",
    );
  }
  return context;
}

