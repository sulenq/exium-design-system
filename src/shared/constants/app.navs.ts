// src/shared/constants/app.navs.ts

import type { NavItem } from "@/shared/types/nav.type";
import {
  BookOpenIcon,
  CompassIcon,
  StackIcon,
  PaletteIcon,
  SparkleIcon,
} from "@phosphor-icons/react";

export const APP_NAVS_SSOT = {
  docs: {
    icon: BookOpenIcon,
    title: "Documentation",
    pathname: ".",
  },
  components: {
    icon: StackIcon,
    title: "Components",
    pathname: ".",
  },
  demo: {
    icon: SparkleIcon,
    title: "Demo Showcase",
    pathname: ".",
  },
  theme: {
    icon: PaletteIcon,
    title: "Theme & Tokens",
    pathname: ".",
  },
  explore: {
    icon: CompassIcon,
    title: "Explore",
    pathname: ".",
  },
} as const satisfies Record<string, NavItem>;

// Admin / Internal Navigation
export const INTERNAL_APP_NAVS_SSOT = {
  docs: {
    icon: BookOpenIcon,
    title: "Documentation",
    pathname: ".",
  },
  components: {
    icon: StackIcon,
    title: "Components",
    pathname: ".",
  },
  demo: {
    icon: SparkleIcon,
    title: "Demo Showcase",
    pathname: ".",
  },
} as const satisfies Record<string, NavItem>;
