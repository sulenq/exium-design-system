// src/design-system/stores/layout-store.ts

import type {
  LayoutConfig,
  LayoutStore,
} from "@/design-system/stores/types/layout-store.type";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const STORAGE_KEY = "layout-config";

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  maxW: "1280px",
  showSnackbarLabels: true,
};

export const useLayoutStore = create<LayoutStore>()(
  persist(
    (set) => ({
      layout: DEFAULT_LAYOUT_CONFIG,
      setLayout: (config) => {
        set((state) => {
          const update =
            typeof config === "function" ? config(state.layout) : config;
          return { layout: { ...state.layout, ...update } };
        });
      },
      setMaxW: (maxW) => {
        set((state) => ({
          layout: { ...state.layout, maxW },
        }));
      },
      setShowSnackbarLabels: (showSnackbarLabels) => {
        set((state) => ({
          layout: { ...state.layout, showSnackbarLabels },
        }));
      },
      resetLayout: () => {
        set({ layout: DEFAULT_LAYOUT_CONFIG });
      },
    }),
    {
      name: STORAGE_KEY,
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<LayoutStore> | undefined;
        return {
          ...currentState,
          ...persisted,
          layout: {
            ...currentState.layout,
            ...persisted?.layout,
          },
        };
      },
    },
  ),
);

export const useShowSnackbarLabels = () =>
  useLayoutStore((s) => s.layout.showSnackbarLabels ?? true);
