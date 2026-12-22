// src/features/panel/panel.store.ts

import type { PanelStoreState } from "@/features/panel/types/panel.type";
import { create } from "zustand";

// Transient UI state only; the active panel descriptor lives in URL search params.
export const usePanelStore = create<PanelStoreState>()((set) => ({
  isDirty: false,
  pendingTransition: null,

  setDirty: (value) => set({ isDirty: value }),

  setPendingTransition: (pendingTransition) => set({ pendingTransition }),

  reset: () => set({ isDirty: false, pendingTransition: null }),
}));

