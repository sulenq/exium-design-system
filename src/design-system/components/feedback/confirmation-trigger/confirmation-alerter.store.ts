// src/design-system/components/feedback/confirmation-trigger/confirmation-alerter.store.ts

import type { ConfirmationAlerterStore } from "@/design-system/components/feedback/confirmation-trigger/confirmation-trigger.type";
import { create } from "zustand";

export const useConfirmationAlerterStore = create<ConfirmationAlerterStore>(
  (set) => ({
    items: [],
    open: (key, options) =>
      set((state) => ({
        items: [
          ...state.items.filter((item) => item.key !== key),
          { key, options },
        ],
      })),
    close: (key) =>
      set((state) => ({
        items: state.items.filter((item) => item.key !== key),
      })),
  }),
);

