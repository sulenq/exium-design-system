// src/features/design-system-docs/config/registry/shell.registry.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { ImageViewer } from "@/design-system/components/media/image-viewer/image-viewer";
import { Image } from "@/design-system/components/media/image/image";
import { ContextPanel } from "@/design-system/components/overlay/context-panel/context-panel";
import type { ContextPanelVariant } from "@/design-system/components/overlay/context-panel/context-panel.type";
import { AppNavTitle } from "@/design-system/components/shell/app-nav-title/app-nav-title";
import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";
import { CommonAppShell2 } from "@/design-system/components/shell/common-app-shell/common-app-shell-2";
import { GisAppShell } from "@/design-system/components/shell/gis-app-shell/gis-app-shell";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { CommonShellAppContentDemo } from "@/features/design-system-docs/components/demo/common-shell-order-demo";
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
      >
        <CommonAppShell h={"full"} minH={0} />
      </Box>
    ),
  },

  common_app_shell_2: {
    key: "common_app_shell",
    title: "CommonAppShell2",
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
        w={"full"}
        h={"720px"}
        overflow={"hidden"}
        border={"1px solid {colors.border}"}
      >
        <CommonAppShell2 h={"full"} minH={0}>
          <CommonShellAppContentDemo />
        </CommonAppShell2>
      </Box>
    ),
  },

  context_panel: {
    key: "context_panel",
    title: "ContextPanel",
    category: "Shell",
    description:
      "Side panel modular generik (push/overlay) tanpa coupling produk. `ContextPanel.Root` hanya berupa provider tanpa wrapper DOM, sehingga bisa dipasang langsung di dalam `HStack` shell mana pun.",
    importPath:
      'import { ContextPanel, useContextPanel } from "@/design-system/components/overlay/context-panel/context-panel";',
    component: ContextPanel.Root,
    defaultProps: {
      variant: "push",
      maxW: "360px",
      closeOnEsc: true,
    },
    propsSpec: [
      {
        name: "variant",
        type: '"push" | "overlay"',
        defaultValue: "push",
        description:
          "Varian layout panel: dorong konten atau mengambang tanpa scrim.",
        controlKind: "select",
        options: ["push", "overlay"],
      },
      {
        name: "maxW",
        type: "string",
        defaultValue: "420px",
        description: "Lebar panel.",
        controlKind: "text",
      },
      {
        name: "closeOnEsc",
        type: "boolean",
        defaultValue: true,
        description: "Tutup panel saat tombol Escape ditekan.",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => `<HStack h={"full"} overflow={"hidden"}>
  <ContextPanel.Root variant={"${String(props.variant || "push")}"} maxW={"${String(props.maxW || "420px")}"}>
    <Box flex={1} minW={0}>
      <ContextPanel.Trigger
        content={
          <>
            <ContextPanel.Header>{"Header"}</ContextPanel.Header>
            <ContextPanel.Body>{"Content"}</ContextPanel.Body>
            <ContextPanel.Footer>{"Footer"}</ContextPanel.Footer>
          </>
        }
      >
        <Button>{"Open"}</Button>
      </ContextPanel.Trigger>
    </Box>
    <ContextPanel.Content aria-label={"Context panel"} />
  </ContextPanel.Root>
</HStack>`,
    renderPlayground: (props) => <ContextPanelDemo {...props} />,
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
        name: "navs",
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
  navs={{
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
          navs={{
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

const ContextPanelDemo = (props: Record<string, unknown>) => {
  // Props
  const variant = (props.variant as ContextPanelVariant) || "push";
  const maxW = (props.maxW as string) || "360px";
  const closeOnEsc =
    props.closeOnEsc === undefined ? true : Boolean(props.closeOnEsc);

  const firstContent = (
    <>
      <ContextPanel.Header>
        <Heading size={"sm"}>{"Panel A"}</Heading>
      </ContextPanel.Header>

      <ContextPanel.Body>
        <P>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Reprehenderit
          quam expedita excepturi commodi, quod esse itaque repellendus quisquam
          quo ex, autem modi illum fugiat perferendis, eum id. Adipisci, non
          asperiores.
        </P>
      </ContextPanel.Body>

      <ContextPanel.Footer>
        <Button w={"full"} primary={true}>
          {"Aksi Utama"}
        </Button>
      </ContextPanel.Footer>
    </>
  );

  const secondContent = (
    <>
      <ContextPanel.Header>
        <Heading size={"sm"}>{"Panel B"}</Heading>
      </ContextPanel.Header>

      <ContextPanel.Body gap={4}>
        <P>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Reprehenderit
          quam expedita excepturi commodi, quod esse itaque repellendus quisquam
          quo ex, autem modi illum fugiat perferendis, eum id. Adipisci, non
          asperiores.
        </P>

        <VStack gap={2}>
          {Array.from({ length: 5 }).map((_, index) => (
            <ImageViewer
              modalKey={`docs-image-viewer-${index}`}
              src={`https://picsum.photos/seed/exium-viewer-${index}/1200/800`}
              alt={"Contoh Gambar"}
              key={index}
            >
              <Image
                objectFit={"cover"}
                src={`https://picsum.photos/seed/exium-viewer-${index}/400/260`}
                alt={"Contoh Gambar"}
              />
            </ImageViewer>
          ))}
        </VStack>
      </ContextPanel.Body>
    </>
  );

  return (
    <HStack
      pos={"relative"}
      w={"full"}
      h={"420px"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={"md"}
      overflow={"hidden"}
      bg={"bg.subtle"}
    >
      <ContextPanel.Root variant={variant} maxW={maxW} closeOnEsc={closeOnEsc}>
        <VStack flex={1} minW={0} overflowY={"auto"}>
          <VScrollContainer>
            <VStack gap={1} overflowY={"auto"} minH={"600px"} p={4}>
              <Heading size={"sm"}>{"Area Utama Shell"}</Heading>

              <P fontSize={"sm"} color={"fg.muted"}>
                {
                  "Pada mode push, konten utama bergeser dan tetap bisa diklik tanpa scrim."
                }
              </P>

              <P my={4}>
                Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                Nostrum facilis tempora sequi architecto. Eum, cumque maxime
                distinctio nesciunt sapiente, aspernatur incidunt atque
                doloribus repudiandae illo, ipsam voluptates similique voluptas
                optio? Lorem ipsum dolor sit amet consectetur adipisicing elit.
                Nostrum, numquam atque. Assumenda perferendis vitae nisi dolorum
                magnam neque! Soluta corrupti nemo vel dignissimos blanditiis
                eum distinctio repudiandae amet voluptate velit.
              </P>

              <HStack gap={2}>
                <ContextPanel.Trigger content={firstContent}>
                  <Button variant={"outline"}>{"Buka Detail A"}</Button>
                </ContextPanel.Trigger>

                <ContextPanel.Trigger content={secondContent}>
                  <Button variant={"outline"}>{"Buka Detail B"}</Button>
                </ContextPanel.Trigger>
              </HStack>
            </VStack>
          </VScrollContainer>
        </VStack>

        <ContextPanel.Content aria-label={"Demo context panel"} />
      </ContextPanel.Root>
    </HStack>
  );
};

// -------------------------------------------------------------------------------------
