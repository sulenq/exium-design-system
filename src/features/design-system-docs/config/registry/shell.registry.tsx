// src/features/design-system-docs/config/registry/shell.registry.tsx

import { AppNavTitle } from "@/design-system/components/shell/app-nav-title/app-nav-title";
import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";
import { GisAppShell } from "@/design-system/components/shell/gis-app-shell/gis-app-shell";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { Box } from "@/design-system/components/layout/box/box";
import { P } from "@/design-system/components/typography/p/p";
import { DS_NAVS_MAP } from "@/features/design-system-docs/constants/ds.navs";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";

export const SHELL_DOCS: Record<string, ComponentDocSpec> = {
  app_nav_title: {
    key: "app_nav_title",
    title: "AppNavTitle",
    category: "cat_shell",
    description: "Judul halaman otomatis berdasarkan route aktif dari navsMap.",
    importPath:
      'import { AppNavTitle } from "@/design-system/components/shell/app-nav-title/app-nav-title";',
    component: AppNavTitle,
    propsSpec: [],
    defaultProps: {},
    generateCode: () => `<AppNavTitle navsMap={DS_NAVS_MAP} />`,
    renderPlayground: () => <AppNavTitle navsMap={DS_NAVS_MAP} />,
  },

  common_app_shell: {
    key: "common_app_shell",
    title: "CommonAppShell",
    category: "cat_shell",
    description:
      "Kerangka aplikasi standar dengan header, sidebar/bottom nav, dan area konten.",
    importPath:
      'import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";',
    component: CommonAppShell,
    propsSpec: [],
    defaultProps: {},
    generateCode: () =>
      `<CommonAppShell header={<HeaderContainer>Header</HeaderContainer>}>\n  <Box p={4}>Konten</Box>\n</CommonAppShell>`,
    renderPlayground: () => (
      <Box w={"full"} p={4} borderWidth={"1px"} rounded={"md"}>
        <P fontSize={"sm"} color={"fg.muted"}>
          {
            "CommonAppShell merender layout aplikasi penuh (header + nav + main)."
          }
        </P>
      </Box>
    ),
  },

  gis_app_shell: {
    key: "gis_app_shell",
    title: "GisAppShell",
    category: "cat_shell",
    description:
      "Kerangka aplikasi GIS full-viewport dengan sidebar/overlay panel untuk peta.",
    importPath:
      'import { GisAppShell } from "@/design-system/components/shell/gis-app-shell/gis-app-shell";',
    component: GisAppShell,
    propsSpec: [],
    defaultProps: {},
    generateCode: () =>
      `<GisAppShell>\n  <Box>Map Canvas</Box>\n</GisAppShell>`,
    renderPlayground: () => (
      <Box w={"full"} p={4} borderWidth={"1px"} rounded={"md"}>
        <P fontSize={"sm"} color={"fg.muted"}>
          {"GisAppShell merender layout peta full-viewport."}
        </P>
      </Box>
    ),
  },

  header_container: {
    key: "header_container",
    title: "HeaderContainer",
    category: "cat_shell",
    description:
      "Container header standar dengan tinggi dan padding konsisten.",
    importPath:
      'import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";',
    component: HeaderContainer,
    propsSpec: [],
    defaultProps: {},
    generateCode: () =>
      `<HeaderContainer>\n  <P>App Header</P>\n</HeaderContainer>`,
    renderPlayground: () => (
      <HeaderContainer borderWidth={"1px"} rounded={"md"}>
        <P fontWeight={"medium"}>{"App Header"}</P>
      </HeaderContainer>
    ),
  },
};
