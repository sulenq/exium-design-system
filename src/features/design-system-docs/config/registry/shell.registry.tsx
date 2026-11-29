// src/features/design-system-docs/config/registry/shell.registry.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { AppNavTitle } from "@/design-system/components/shell/app-nav-title/app-nav-title";
import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";
import { GisAppShell } from "@/design-system/components/shell/gis-app-shell/gis-app-shell";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { Heading } from "@/design-system/components/typography/heading/heading";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { BellIcon } from "@phosphor-icons/react";

export const SHELL_DOCS: Record<string, ComponentDocSpec> = {
  common_app_shell: {
    key: "common_app_shell",
    title: "CommonAppShell",
    category: "Shell",
    description:
      "App shell generik. Desktop: sidebar dengan brand, navigasi, dan slot footer. Mobile (< 720 px): header dengan brand dan slot kanan, konten scroll, dan Snackbar dari `navItems` yang sama.",
    importPath:
      'import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";',
    component: CommonAppShell,
    defaultProps: {},
    propsSpec: [
      {
        name: "children",
        type: "ReactNode",
        description: "Isi halaman. Default `Outlet` dari router.",
      },
      {
        name: "...StackProps",
        type: "StackProps",
        description: "Diteruskan ke container halaman.",
      },
    ],
    generateCode: () => `<CommonAppShell h={"full"} minH={0} />`,
    renderPlayground: () => (
      <Box
        pos={"relative"}
        transform={"translateZ(0)"}
        w={"full"}
        h={"520px"}
        overflow={"hidden"}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
      >
        <CommonAppShell h={"full"} minH={0} />
      </Box>
    ),
  },

  gis_app_shell: {
    key: "gis_app_shell",
    title: "GisAppShell",
    category: "Shell",
    description:
      "App shell untuk aplikasi berbasis peta: sidebar dan navigasi per role, area konten yang bisa dibagi dengan peta (Splitter), dan Snackbar di mobile. Data layer tidak di-fetch oleh shell; app mengirimnya lewat `catalogLayers`.",
    importPath:
      'import { GisAppShell } from "@/design-system/components/shell/gis-app-shell/gis-app-shell";',
    component: GisAppShell,
    defaultProps: {},
    propsSpec: [
      {
        name: "catalogLayers",
        type: "CatalogMapLayer[]",
        description:
          "Layer yang tampil di peta. Layer dengan `defaultVisible` langsung dinyalakan, dan kamera diarahkan ke layer pertama.",
      },
      {
        name: "layerManagement",
        type: "ReactNode",
        description:
          "Kontrol layer di kanan atas peta, misalnya MapLayerManagementPanel.",
      },
      {
        name: "...StackProps",
        type: "StackProps",
        description: "Diteruskan ke container halaman.",
      },
    ],
    generateCode: () => `<GisAppShell h={"full"} minH={0} />`,
    renderPlayground: () => (
      <Box
        pos={"relative"}
        transform={"translateZ(0)"}
        w={"full"}
        h={"520px"}
        overflow={"hidden"}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
      >
        <GisAppShell h={"full"} minH={0} />
      </Box>
    ),
  },

  app_nav_title: {
    key: "app_nav_title",
    title: "AppNavTitle",
    category: "Shell",
    description:
      "Judul halaman di header yang diambil otomatis dari nav map berdasarkan pathname aktif, sehingga judul selalu sama dengan label menu.",
    importPath:
      'import { AppNavTitle } from "@/design-system/components/shell/app-nav-title/app-nav-title";',
    component: AppNavTitle,
    defaultProps: {},
    propsSpec: [
      {
        name: "navsMap",
        type: "Record<string, NavItem>",
        description:
          "Nav map yang dicocokkan dengan pathname. Default nav map app.",
      },
      {
        name: "...StackProps",
        type: "StackProps",
        description: "Diteruskan ke HeaderContainer.",
      },
    ],
    generateCode: () => `<AppNavTitle
  navsMap={{
    docs: { pathname: "/design-system/ui", titleKey: "app.navs.profile" },
  }}
  endAdornment={<Button size={"sm"} variant={"outline"}>{"Tambah"}</Button>}
/>`,
    renderPlayground: () => (
      <Box
        w={"full"}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
      >
        <AppNavTitle
          navsMap={{
            docs: {
              pathname: "/design-system/ui",
              titleKey: "app.navs.profile",
            },
          }}
        />
      </Box>
    ),
  },

  header_container: {
    key: "header_container",
    title: "HeaderContainer",
    category: "Shell",
    description:
      "Baris header halaman: tinggi minimal sesuai token `headerH`, isi rata tengah vertikal, kiri-kanan dipisah.",
    importPath:
      'import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";',
    component: HeaderContainer,
    defaultProps: {},
    propsSpec: [
      {
        name: "...StackProps",
        type: "StackProps",
        description: "Semua props HStack.",
      },
    ],
    generateCode: () => `<HeaderContainer>
  <Heading size={"md"}>{"Daftar Ternak"}</Heading>
  <IconButton variant={"ghost"} aria-label={"Notifikasi"}>
    <AppIcon icon={BellIcon} />
  </IconButton>
</HeaderContainer>`,
    renderPlayground: () => (
      <Box
        w={"full"}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
      >
        <HeaderContainer>
          <Heading size={"md"}>{"Daftar Ternak"}</Heading>
          <IconButton variant={"ghost"} aria-label={"Notifikasi"}>
            <AppIcon icon={BellIcon} />
          </IconButton>
        </HeaderContainer>
      </Box>
    ),
  },
};
