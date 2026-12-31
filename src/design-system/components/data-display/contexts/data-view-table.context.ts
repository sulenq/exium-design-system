// src/design-system/components/data-display/contexts/data-view-table.context.ts

import type {
  DataViewTableMetaContextValue,
  DataViewTableStateContextValue,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import { createContext, useContext } from "react";

export const DataViewTableMetaContext =
  createContext<DataViewTableMetaContextValue | null>(null);

export const DataViewTableStateContext =
  createContext<DataViewTableStateContextValue | null>(null);

export const useDataViewTableMetaContext = () => {
  const ctx = useContext(DataViewTableMetaContext);
  if (!ctx) {
    throw new Error(
      "DataViewTable compound components must be used within <DataViewTable.Root>",
    );
  }
  return ctx;
};

export const useDataViewTableStateContext = () => {
  const ctx = useContext(DataViewTableStateContext);
  if (!ctx) {
    throw new Error(
      "DataViewTable compound components must be used within <DataViewTable.Root>",
    );
  }
  return ctx;
};
