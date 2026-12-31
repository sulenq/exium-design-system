// src/shared/types/nav.type.ts

import type { ParameterlessTranslationKey } from "@/shared/libs/i18n/translation.type";
import type { ComponentType } from "react";

export type NavItemFlag = {
  label: string;
  /** Supports semantic Chakra palette names or `"themeColorPalette"` to follow the active theme. */
  colorPalette?: string;
};

export type NavItem = {
  icon?: ComponentType;
  title?: string;
  titleKey?: ParameterlessTranslationKey;
  descriptionKey?: ParameterlessTranslationKey;
  keywords?: string[];
  pathname?: string;
  permission?: string;
  flag?: NavItemFlag;
  disabled?: boolean;
};

export type NavNode<TNavKey extends string = string> = {
  key: TNavKey;
  children?: NavNode<TNavKey>[];
};

export type NavGroup<TNavKey extends string = string> = {
  title?: string;
  titleKey?: ParameterlessTranslationKey;
  items: NavNode<TNavKey>[];
};
