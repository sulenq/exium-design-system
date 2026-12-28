// src/design-system/stores/theme-store.ts

import { COLOR_PALETTES_LIST } from "@/design-system/constants/colors";
import { ROUNDED_PRESETS_LIST } from "@/design-system/constants/rounded-presets";
import type {
  ThemeConfigStore,
  ThemeStore,
} from "@/design-system/stores/types/theme-store.type";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const STORAGE_KEY = "theme-config";

export const DEFAULT: ThemeStore = {
  colorPalette: COLOR_PALETTES_LIST[21].palette,
  primaryColor: `${COLOR_PALETTES_LIST[0].palette}.solid`,
  primaryColorHex: COLOR_PALETTES_LIST[0].primaryHex,
  radii: ROUNDED_PRESETS_LIST[5],
  ambienceColor: false,
  animationsEnabled: true,
  blurEffectsEnabled: true,
};

function syncThemeCssVars(theme: ThemeStore) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const rootStyle = root.style;
  rootStyle.setProperty("--theme-radius-component", theme.radii.component);
  rootStyle.setProperty("--theme-radius-container", theme.radii.container);
  rootStyle.setProperty("--theme-primary-hex", theme.primaryColorHex);
  root.dataset.animations = theme.animationsEnabled ? "on" : "off";
  root.dataset.blurEffects = theme.blurEffectsEnabled ? "on" : "off";
}

export const useThemeStore = create<ThemeConfigStore>()(
  persist(
    (set) => ({
      theme: DEFAULT,
      setTheme: (config) => {
        set((state) => {
          const update =
            typeof config === "function" ? config(state.theme) : config;
          return { theme: { ...state.theme, ...update } };
        });
      },
    }),
    {
      name: STORAGE_KEY,
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<ThemeConfigStore>
          | undefined;
        return {
          ...currentState,
          ...persisted,
          theme: {
            ...currentState.theme,
            ...persisted?.theme,
          },
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) syncThemeCssVars(state.theme);
      },
    },
  ),
);

if (typeof document !== "undefined") {
  syncThemeCssVars(useThemeStore.getState().theme);
  useThemeStore.subscribe((state, prevState) => {
    if (state.theme !== prevState.theme) {
      syncThemeCssVars(state.theme);
    }
  });
}

// Fine-grained selectors to avoid re-rendering unrelated components on partial theme updates
export const useThemeRadii = () => useThemeStore((s) => s.theme.radii);
export const useThemeColorPalette = () =>
  useThemeStore((s) => s.theme.colorPalette);
export const useThemePrimaryColor = () =>
  useThemeStore((s) => s.theme.primaryColor);
export const useThemePrimaryColorHex = () =>
  useThemeStore((s) => s.theme.primaryColorHex);
export const useThemeAmbience = () =>
  useThemeStore((s) => s.theme.ambienceColor);
export const useThemeAnimationsEnabled = () =>
  useThemeStore((s) => s.theme.animationsEnabled);
export const useThemeBlurEffectsEnabled = () =>
  useThemeStore((s) => s.theme.blurEffectsEnabled);
export const useSetTheme = () => useThemeStore((s) => s.setTheme);
