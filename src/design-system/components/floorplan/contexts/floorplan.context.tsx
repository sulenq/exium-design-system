// src/design-system/components/floorplan/contexts/floorplan.context.tsx

import type { FloorplanContextValue } from "@/design-system/components/floorplan/types/floorplan.type";
import { createContext, useContext, type ReactNode } from "react";

const FloorplanContext = createContext<FloorplanContextValue | null>(null);

export const FloorplanProvider = (props: {
  value: FloorplanContextValue;
  children: ReactNode;
}) => {
  const { value, children } = props;
  return (
    <FloorplanContext.Provider value={value}>
      {children}
    </FloorplanContext.Provider>
  );
};

export const useFloorplanContext = (): FloorplanContextValue => {
  const ctx = useContext(FloorplanContext);
  if (!ctx) {
    throw new Error(
      "useFloorplanContext must be used inside a FloorplanProvider",
    );
  }
  return ctx;
};

