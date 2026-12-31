// src/design-system/stores/app-config-store.ts

import type { AppConfigStore } from "@/design-system/stores/types/app-config-store.type";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAppConfigStore = create<AppConfigStore>()(
  persist(
    (set) => ({
      dateFormat: "dmy",
      setDateFormat: (dateFormat) => set({ dateFormat }),
      numberFormat: "id-ID",
      setNumberFormat: (numberFormat) => set({ numberFormat }),
    }),
    {
      name: "exium-app-config",
      partialize: (state) => ({
        dateFormat: state.dateFormat,
        numberFormat: state.numberFormat,
      }),
    },
  ),
);
