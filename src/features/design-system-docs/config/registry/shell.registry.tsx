// src/features/design-system-docs/config/registry/shell.registry.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { Collapsible } from "@/design-system/components/disclosure/collapsible/collapsible";
import { Floorplan } from "@/design-system/components/floorplan/components/floorplan";
import type {
  FloorPlanData,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { SimpleGrid } from "@/design-system/components/layout/grid/grid";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { ImageViewer } from "@/design-system/components/media/image-viewer/image-viewer";
import { Image } from "@/design-system/components/media/image/image";
import {
  ContextPanel,
  useContextPanel,
} from "@/design-system/components/overlay/context-panel/context-panel";
import type { ContextPanelVariant } from "@/design-system/components/overlay/context-panel/context-panel.type";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { AppNavTitle } from "@/design-system/components/shell/app-nav-title/app-nav-title";
import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";
import { CommonAppShell2 } from "@/design-system/components/shell/common-app-shell/common-app-shell-2";
import { GisAppShell } from "@/design-system/components/shell/gis-app-shell/gis-app-shell";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type {
  DemoCartItem,
  DemoCartMenuGroup,
  DemoDiscountOption,
  DemoOrderCartContextValue,
  DemoOrderItem,
  DemoTableOption,
  DemoTableViewMode,
} from "@/features/design-system-docs/types/demo.type";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import {
  BellIcon,
  CaretDownIcon,
  CheckIcon,
  CoffeeIcon,
  FlameIcon,
  ListIcon,
  MapTrifoldIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SnowflakeIcon,
  TableIcon,
  TagIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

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

const DEMO_ORDER_CATEGORIES = [
  { key: "all", label: "All", count: 40 },
  { key: "coffee", label: "Coffee", count: 12 },
  { key: "main", label: "Main course", count: 8 },
  { key: "drinks", label: "Drinks", count: 14 },
  { key: "desserts", label: "Desserts", count: 6 },
];

const DEMO_ORDER_ITEMS: DemoOrderItem[] = [
  {
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "No Sugar, Less Sugar",
  },
  {
    id: "cafe-latte",
    name: "Cafe Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#B68452",
    note: "Regular, Fresh Milk",
  },
  {
    id: "spanish-latte",
    name: "Spanish Latte",
    price: 5.0,
    category: "coffee",
    isIced: true,
    tint: "#C68642",
    note: "Regular, Sweet Milk",
  },
  {
    id: "caramel-latte",
    name: "Caramel Latte",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#B0703B",
    note: "Regular, Caramel Drizzle",
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#C99E67",
    note: "Large, Oat Milk",
  },
  {
    id: "regal-latte",
    name: "Regal Latte",
    price: 5.0,
    category: "coffee",
    isIced: true,
    tint: "#A66A38",
    note: "Regular, Extra Crumble",
  },
  {
    id: "brown-sugar-latte",
    name: "Brown Sugar Latte",
    price: 5.2,
    category: "coffee",
    isIced: true,
    tint: "#8B5A2B",
    note: "Less Ice, Less Sugar",
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    price: 4.0,
    category: "coffee",
    isIced: false,
    tint: "#D4B48C",
    note: "Hot, Extra Foam",
  },
  {
    id: "single-espresso",
    name: "Single Espresso",
    price: 3.0,
    category: "coffee",
    isIced: false,
    tint: "#3B2219",
    note: "Hot, No Sugar",
  },
  {
    id: "mocha",
    name: "Mocha",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#6F4E37",
    note: "Regular, Extra Shot",
  },
  {
    id: "orange-espresso-tonic",
    name: "Orange Espresso Tonic",
    price: 5.5,
    category: "drinks",
    isIced: true,
    tint: "#D98A2B",
    note: "Iced, Fresh Orange",
  },
  {
    id: "cold-brew-strawberry",
    name: "Cold Brew Strawberry",
    price: 5.5,
    category: "drinks",
    isIced: true,
    tint: "#9E3B3B",
    note: "Iced, Light Sweet",
  },
];

const DEMO_INITIAL_CART: DemoCartItem[] = [
  {
    lineId: "americano__iced-less-sugar",
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "Iced, Less Sugar",
    qty: 2,
  },
  {
    lineId: "americano__hot-regular",
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: false,
    tint: "#4A2C20",
    note: "Hot, Regular",
    qty: 1,
  },
  {
    lineId: "vanilla-latte__large-oat-milk",
    id: "vanilla-latte",
    name: "Vanilla Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#C99E67",
    note: "Large, Oat Milk",
    qty: 4,
  },
  {
    lineId: "croisant__almond-one",
    id: "croisant",
    name: "Croisant",
    price: 4.5,
    category: "pastry",
    isIced: true,
    tint: "#C99E67",
    note: "Almond one",
    qty: 1,
  },
  {
    lineId: "mocha__regular-extra-shot",
    id: "mocha",
    name: "Mocha",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#6F4E37",
    note: "Regular, Extra Shot",
    qty: 2,
  },
];

const DEMO_DISCOUNTS: DemoDiscountOption[] = [
  {
    id: "member-10",
    name: "Member 10%",
    description: "Potongan khusus member terdaftar",
    kind: "percent",
    value: 10,
  },
  {
    id: "happy-hour-15",
    name: "Happy Hour 15%",
    description: "Berlaku pukul 14.00 - 17.00",
    kind: "percent",
    value: 15,
  },
  {
    id: "voucher-promo",
    name: "Voucher Promo",
    description: "Potongan langsung per transaksi",
    kind: "fixed",
    value: 5,
  },
];

const DEMO_TABLES: DemoTableOption[] = [
  { id: "table-1", number: "T1", capacity: 2, occupied: false, zone: "Indoor" },
  { id: "table-2", number: "T2", capacity: 2, occupied: true, zone: "Indoor" },
  { id: "table-3", number: "T3", capacity: 4, occupied: false, zone: "Indoor" },
  { id: "table-4", number: "T4", capacity: 4, occupied: false, zone: "Indoor" },
  { id: "table-5", number: "T5", capacity: 6, occupied: true, zone: "Indoor" },
  { id: "table-6", number: "T6", capacity: 2, occupied: false, zone: "Window" },
  {
    id: "table-7",
    number: "T7",
    capacity: 4,
    occupied: false,
    zone: "Terrace",
  },
  {
    id: "table-8",
    number: "T8",
    capacity: 4,
    occupied: false,
    zone: "Terrace",
  },
];

const DEMO_CAFE_FLOORS: FloorPlanData[] = [
  {
    id: "cafe-fl-1",
    name: "Main Floor",
    level: 1,
    elevationY: 0,
    width: 14,
    depth: 10,
    segments: [
      { id: "wall-top", kind: "wall", x1: -7, z1: -5, x2: 7, z2: -5 },
      { id: "wall-right", kind: "wall", x1: 7, z1: -5, x2: 7, z2: 5 },
      { id: "wall-bottom", kind: "glass-wall", x1: -7, z1: 5, x2: 7, z2: 5 },
      { id: "wall-left", kind: "wall", x1: -7, z1: -5, x2: -7, z2: 5 },
    ],
  },
];

const DEMO_CAFE_OBJECTS: PlacedFloorplanObject[] = [
  {
    id: "table-1",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T1",
    x: -4.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-2",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T2",
    x: -1.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "warning",
    occupied: true,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-3",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T3",
    x: 1.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-4",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T4",
    x: 4.6,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-5",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T5",
    x: -4.2,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "warning",
    occupied: true,
    meta: {
      shape: "rectangle",
      width: 2.4,
      depth: 1.2,
      seating: { top: 3, right: 0, bottom: 3, left: 0 },
    },
  },
  {
    id: "table-6",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T6",
    x: -0.8,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-7",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T7",
    x: 2.0,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-8",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T8",
    x: 4.9,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
];

const formatIdr = (amount: number): string => `Rp.${amount.toFixed(0)}`;

const buildLineId = (item: DemoOrderItem): string => {
  const noteKey = (item.note ?? "default").toLowerCase().replace(/\s+/g, "-");
  return `${item.id}__${noteKey}`;
};

// Hardcoded stackable discounts calculated before tax.
// Tax/discount ordering policy should come from owner configuration later.
const calculateDiscountTotal = (
  subtotal: number,
  appliedDiscountIds: string[],
): number => {
  if (subtotal <= 0 || isEmptyArray(appliedDiscountIds)) return 0;

  const rawDiscount = appliedDiscountIds.reduce((sum, id) => {
    const option = DEMO_DISCOUNTS.find((entry) => entry.id === id);
    if (!option) return sum;
    if (option.kind === "percent") {
      return sum + subtotal * (option.value / 100);
    }
    return sum + option.value;
  }, 0);

  return Math.min(rawDiscount, subtotal);
};

const groupCartItemsByMenu = (items: DemoCartItem[]): DemoCartMenuGroup[] => {
  const groups = new Map<string, DemoCartMenuGroup>();

  for (const item of items) {
    const existing = groups.get(item.id);
    if (existing) {
      existing.totalQty += item.qty;
      existing.totalPrice += item.price * item.qty;
      existing.lines.push(item);
      continue;
    }

    groups.set(item.id, {
      menuId: item.id,
      name: item.name,
      tint: item.tint,
      totalQty: item.qty,
      totalPrice: item.price * item.qty,
      lines: [item],
    });
  }

  return Array.from(groups.values());
};

const OrderCartContext = createContext<DemoOrderCartContextValue | null>(null);

const useOrderCart = (): DemoOrderCartContextValue => {
  const ctx = useContext(OrderCartContext);
  if (!ctx) {
    throw new Error("useOrderCart must be used within OrderCartContext");
  }
  return ctx;
};

const OrderCartLineStepper = (props: { item: DemoCartItem }) => {
  // Props
  const { item } = props;

  // Contexts
  const { updateQty } = useOrderCart();

  return (
    <HStack align={"center"} gap={2}>
      <IconButton
        variant={"subtle"}
        rounded={"full"}
        boxSize={"28px"}
        minW={"28px"}
        aria-label={`Kurangi ${item.name}`}
        onClick={() => updateQty(item.lineId, -1)}
      >
        <AppIcon icon={MinusIcon} size={"xs"} />
      </IconButton>

      <P
        fontSize={"sm"}
        fontWeight={"semibold"}
        minW={"20px"}
        textAlign={"center"}
        mx={1}
      >
        {item.qty}
      </P>

      <IconButton
        variant={"subtle"}
        rounded={"full"}
        boxSize={"28px"}
        minW={"28px"}
        aria-label={`Tambah ${item.name}`}
        onClick={() => updateQty(item.lineId, 1)}
      >
        <AppIcon icon={PlusIcon} size={"xs"} />
      </IconButton>
    </HStack>
  );
};

const OrderCartMenuGroupRow = (props: {
  group: DemoCartMenuGroup;
  showDivider: boolean;
}) => {
  // Props
  const { group, showDivider } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [isExpanded, setIsExpanded] = useState(false);

  // Derived Values
  const isGrouped = group.lines.length > 1;

  if (!isGrouped) {
    const singleLine = group.lines[0];

    return (
      <HStack
        gap={3}
        py={3}
        borderBottom={showDivider ? "1px solid" : "none"}
        borderColor={"border.subtle"}
      >
        <Box
          boxSize={"52px"}
          flexShrink={0}
          bg={group.tint}
          rounded={radii.component}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
        >
          <AppIcon
            icon={CoffeeIcon}
            boxSize={5}
            color={"whiteAlpha.800"}
            weight={"fill"}
          />
        </Box>

        <VStack flex={1} minW={0} gap={2}>
          <HStack justify={"space-between"} gap={2}>
            <VStack minW={0} gap={"1px"}>
              <P fontSize={"sm"} fontWeight={"semibold"} lineClamp={1}>
                {singleLine.name}
              </P>

              {singleLine.note && (
                <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
                  {singleLine.note}
                </P>
              )}
            </VStack>

            <P fontSize={"sm"} fontWeight={"semibold"} whiteSpace={"nowrap"}>
              {formatIdr(singleLine.price * singleLine.qty)}
            </P>
          </HStack>

          <OrderCartLineStepper item={singleLine} />
        </VStack>
      </HStack>
    );
  }

  return (
    <Box
      py={3}
      borderBottom={showDivider ? "1px solid" : "none"}
      borderColor={"border.subtle"}
    >
      <Collapsible.Root
        opened={isExpanded}
        onOpenChange={(details) => setIsExpanded(details.open)}
      >
        <Collapsible.Trigger>
          <Button
            variant={"plain"}
            clicky={false}
            h={"auto"}
            p={0}
            w={"full"}
            fontWeight={"normal"}
            textAlign={"left"}
            cursor={"pointer"}
          >
            <HStack w={"full"} gap={3} align={"center"}>
              <Box
                boxSize={"52px"}
                flexShrink={0}
                bg={group.tint}
                rounded={radii.component}
                display={"flex"}
                alignItems={"center"}
                justifyContent={"center"}
              >
                <AppIcon
                  icon={CoffeeIcon}
                  boxSize={5}
                  color={"whiteAlpha.800"}
                  weight={"fill"}
                />
              </Box>

              <VStack flex={1} minW={0} gap={1}>
                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <HStack align={"center"} gap={2} minW={0}>
                    <P fontSize={"sm"} fontWeight={"semibold"} lineClamp={1}>
                      {group.name}
                    </P>

                    <Badge colorPalette={"neutral"} variant={"subtle"}>
                      {`x${group.totalQty}`}
                    </Badge>
                  </HStack>

                  <P
                    fontSize={"sm"}
                    fontWeight={"semibold"}
                    whiteSpace={"nowrap"}
                  >
                    {formatIdr(group.totalPrice)}
                  </P>
                </HStack>

                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <Badge colorPalette={"neutral"} variant={"subtle"}>
                    {`${group.lines.length} varian`}
                  </Badge>

                  <Box
                    color={"fg.subtle"}
                    transform={isExpanded ? "rotate(180deg)" : "rotate(0deg)"}
                    transition={"transform 160ms ease"}
                  >
                    <AppIcon icon={CaretDownIcon} size={"xs"} />
                  </Box>
                </HStack>
              </VStack>
            </HStack>
          </Button>
        </Collapsible.Trigger>

        <Collapsible.Content>
          <Box pos={"relative"} mt={2} pl={"64px"}>
            <Box
              pos={"absolute"}
              left={"25px"}
              top={0}
              bottom={0}
              w={"2px"}
              bg={"border.subtle"}
              rounded={"full"}
            />

            <VStack>
              {group.lines.map((line, index) => (
                <VStack
                  key={line.lineId}
                  gap={2}
                  py={2}
                  borderTop={index > 0 ? "1px solid" : "none"}
                  borderColor={"border.subtle"}
                >
                  <HStack justify={"space-between"} align={"center"} gap={2}>
                    <P fontSize={"xs"} color={"fg.muted"} lineClamp={1}>
                      {line.note ?? "Regular"}
                    </P>

                    <P
                      fontSize={"xs"}
                      fontWeight={"semibold"}
                      whiteSpace={"nowrap"}
                    >
                      {formatIdr(line.price * line.qty)}
                    </P>
                  </HStack>

                  <OrderCartLineStepper item={line} />
                </VStack>
              ))}
            </VStack>
          </Box>
        </Collapsible.Content>
      </Collapsible.Root>
    </Box>
  );
};

const OrderDiscountModal = (props: {
  subtotal: number;
  discountTotal: number;
}) => {
  // Props
  const { subtotal, discountTotal } = props;

  // Contexts
  const { appliedDiscountIds, toggleDiscount } = useOrderCart();

  // Stores
  const radii = useThemeRadii();

  // Hooks
  const disclosure = usePopDisclosure({ modalKey: "order-demo-discounts" });

  // Derived Values
  const hasApplied = !isEmptyArray(appliedDiscountIds);
  const badgeLabel = hasApplied
    ? `-${formatIdr(discountTotal)}`
    : String(DEMO_DISCOUNTS.length);

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"sm"}
    >
      <Modal.Trigger>
        <Button
          flex={1}
          variant={"outline"}
          colorPalette={"neutral"}
          justifyContent={"space-between"}
        >
          <HStack align={"center"} gap={1}>
            <AppIcon icon={TagIcon} size={"sm"} />

            <span>{"Discount"}</span>
          </HStack>

          <Badge
            colorPalette={hasApplied ? "green" : "neutral"}
            variant={"subtle"}
          >
            {badgeLabel}
          </Badge>
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{"Pilih Diskon"}</Modal.Title>

          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body p={4}>
          <VStack gap={2} w={"full"}>
            {DEMO_DISCOUNTS.map((option) => {
              const isApplied = appliedDiscountIds.includes(option.id);
              const valueLabel =
                option.kind === "percent"
                  ? `${option.value}%`
                  : formatIdr(option.value);
              const estimatedSaving =
                option.kind === "percent"
                  ? subtotal * (option.value / 100)
                  : Math.min(option.value, subtotal);

              return (
                <HStack
                  key={option.id}
                  align={"center"}
                  justify={"space-between"}
                  gap={3}
                  p={3}
                  rounded={radii.component}
                  border={"1px solid"}
                  borderColor={
                    isApplied ? "border.emphasized" : "border.subtle"
                  }
                  bg={isApplied ? "bg.subtle" : "bg.body"}
                >
                  <VStack minW={0} gap={1} flex={1}>
                    <HStack align={"center"} gap={2}>
                      <P fontSize={"sm"} fontWeight={"semibold"} lineClamp={1}>
                        {option.name}
                      </P>

                      <Badge colorPalette={"neutral"} variant={"subtle"}>
                        {valueLabel}
                      </Badge>
                    </HStack>

                    <P fontSize={"xs"} color={"fg.muted"} lineClamp={1}>
                      {option.description}
                    </P>

                    {subtotal > 0 && (
                      <P fontSize={"xs"} color={"fg.subtle"}>
                        {`Hemat ${formatIdr(estimatedSaving)}`}
                      </P>
                    )}
                  </VStack>

                  <Button
                    size={"sm"}
                    variant={isApplied ? "subtle" : "outline"}
                    colorPalette={isApplied ? "red" : "neutral"}
                    onClick={() => toggleDiscount(option.id)}
                  >
                    {isApplied && (
                      <>
                        <AppIcon icon={TrashIcon} size={"xs"} />

                        <span>{"Hapus"}</span>
                      </>
                    )}

                    {!isApplied && (
                      <>
                        <AppIcon icon={PlusIcon} size={"xs"} />

                        <span>{"Tambah"}</span>
                      </>
                    )}
                  </Button>
                </HStack>
              );
            })}
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <HStack justify={"space-between"} align={"center"} w={"full"} gap={3}>
            <VStack gap={"1px"}>
              <P fontSize={"xs"} color={"fg.muted"}>
                {"Total diskon (sebelum pajak)"}
              </P>

              <P fontSize={"sm"} fontWeight={"semibold"}>
                {hasApplied ? `-${formatIdr(discountTotal)}` : "-"}
              </P>
            </VStack>

            <Button primary={true} onClick={disclosure.close}>
              {"Selesai"}
            </Button>
          </HStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

const OrderTableModal = () => {
  // Contexts
  const { selectedTableId, selectTable } = useOrderCart();

  // Stores
  const radii = useThemeRadii();

  // Hooks
  const disclosure = usePopDisclosure({ modalKey: "order-demo-tables" });

  // States
  const [viewMode, setViewMode] = useState<DemoTableViewMode>("list");

  // Derived Values
  const selectedTable = DEMO_TABLES.find((t) => t.id === selectedTableId);
  const availableCount = DEMO_TABLES.filter((t) => !t.occupied).length;
  const badgeLabel = selectedTable
    ? selectedTable.number
    : String(availableCount);

  // Handlers
  const handleSelectTable = (tableId: string) => {
    selectTable(selectedTableId === tableId ? null : tableId);
  };

  const handleFloorplanSelect = (objectId: string | null) => {
    if (!objectId) return;
    const isKnownTable = DEMO_TABLES.some((t) => t.id === objectId);
    if (!isKnownTable) return;
    selectTable(objectId);
  };

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"xl"}
    >
      <Modal.Trigger>
        <Button
          flex={1}
          variant={"outline"}
          colorPalette={"neutral"}
          justifyContent={"space-between"}
        >
          <HStack align={"center"} gap={1}>
            <AppIcon icon={TableIcon} size={"sm"} />

            <span>{"Table"}</span>
          </HStack>

          <Badge
            colorPalette={selectedTable ? "blue" : "neutral"}
            variant={"subtle"}
          >
            {badgeLabel}
          </Badge>
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <HStack align={"center"} gap={3} flex={1} minW={0}>
            <Modal.Title textAlign={"left"}>{"Pilih Meja"}</Modal.Title>

            <HStack gap={1}>
              <Button
                size={"sm"}
                variant={viewMode === "list" ? "subtle" : "ghost"}
                onClick={() => setViewMode("list")}
              >
                <AppIcon icon={ListIcon} size={"xs"} />

                <span>{"List"}</span>
              </Button>

              <Button
                size={"sm"}
                variant={viewMode === "floorplan" ? "subtle" : "ghost"}
                onClick={() => setViewMode("floorplan")}
              >
                <AppIcon icon={MapTrifoldIcon} size={"xs"} />

                <span>{"Floorplan"}</span>
              </Button>
            </HStack>
          </HStack>

          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body p={4}>
          {viewMode === "list" && (
            <SimpleGrid columns={[2, 3, 4]} gap={3} w={"full"}>
              {DEMO_TABLES.map((table) => {
                const isSelected = selectedTableId === table.id;

                return (
                  <Button
                    key={table.id}
                    variant={"outline"}
                    colorPalette={"neutral"}
                    clicky={false}
                    h={"auto"}
                    w={"full"}
                    p={3}
                    rounded={radii.component}
                    borderColor={
                      isSelected ? "border.emphasized" : "border.subtle"
                    }
                    bg={isSelected ? "bg.subtle" : "bg.body"}
                    textAlign={"left"}
                    fontWeight={"normal"}
                    onClick={() => handleSelectTable(table.id)}
                  >
                    <VStack gap={2} w={"full"}>
                      <HStack justify={"space-between"} align={"center"}>
                        <P fontSize={"md"} fontWeight={"semibold"}>
                          {table.number}
                        </P>

                        {isSelected && <AppIcon icon={CheckIcon} size={"sm"} />}
                      </HStack>

                      <P fontSize={"xs"} color={"fg.muted"}>
                        {`${table.zone} · ${table.capacity} kursi`}
                      </P>

                      <Box alignSelf={"start"}>
                        <Badge
                          colorPalette={table.occupied ? "orange" : "neutral"}
                          variant={"subtle"}
                        >
                          {table.occupied ? "Occupied" : "Available"}
                        </Badge>
                      </Box>
                    </VStack>
                  </Button>
                );
              })}
            </SimpleGrid>
          )}

          {viewMode === "floorplan" && (
            <Box w={"full"}>
              <Floorplan
                defaultFloors={DEMO_CAFE_FLOORS}
                defaultObjects={DEMO_CAFE_OBJECTS}
                selectedObjectId={selectedTableId}
                onSelectedObjectChange={handleFloorplanSelect}
                readOnly={true}
                height={"420px"}
              />
            </Box>
          )}
        </Modal.Body>

        <Modal.Footer>
          <HStack justify={"space-between"} align={"center"} w={"full"} gap={3}>
            <P fontSize={"sm"} color={"fg.muted"}>
              {selectedTable
                ? `Tujuan antar: Meja ${selectedTable.number}`
                : "Belum memilih meja tujuan"}
            </P>

            <HStack gap={2}>
              {selectedTable && (
                <Button
                  variant={"outline"}
                  colorPalette={"neutral"}
                  onClick={() => selectTable(null)}
                >
                  {"Kosongkan"}
                </Button>
              )}

              <Button primary={true} onClick={disclosure.close}>
                {"Selesai"}
              </Button>
            </HStack>
          </HStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

const OrderDetailToggleButton = () => {
  // Contexts
  const { items } = useOrderCart();
  const { isOpen, open, close } = useContextPanel();

  // Derived Values
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);

  // Handlers
  const handleClick = () => {
    if (isOpen) {
      close();
      return;
    }
    open(<OrderDetailPanelContent />);
  };

  return (
    <Button variant={"outline"} onClick={handleClick}>
      <AppIcon
        icon={ShoppingCartIcon}
        size={"sm"}
        weight={isOpen ? "fill" : "regular"}
      />

      <span>{"Order detail"}</span>

      <Badge bg={"bg.body"}>{totalQty}</Badge>
    </Button>
  );
};

const OrderDetailPanelContent = () => {
  // Contexts
  const { items, appliedDiscountIds } = useOrderCart();

  // Stores
  const radii = useThemeRadii();

  // States
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);

  // Derived Values
  const groupedItems = useMemo(() => groupCartItemsByMenu(items), [items]);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountTotal = calculateDiscountTotal(subtotal, appliedDiscountIds);
  const taxableAmount = Math.max(0, subtotal - discountTotal);
  const tax = taxableAmount * 0.1;
  const totalPayment = taxableAmount + tax;

  return (
    <VStack h={"full"} p={4} bg={"bg.body"}>
      <ContextPanel.Header>
        <HStack align={"center"} gap={2}>
          <Heading size={"sm"}>{"Order detail"}</Heading>

          <Badge colorPalette={"neutral"} variant={"subtle"}>
            {totalQty}
          </Badge>
        </HStack>
      </ContextPanel.Header>

      <ContextPanel.Body>
        {isEmptyArray(groupedItems) && (
          <VStack
            align={"center"}
            justify={"center"}
            gap={2}
            py={12}
            color={"fg.subtle"}
          >
            <AppIcon icon={ShoppingBagIcon} boxSize={8} />

            <P fontSize={"sm"}>{"Belum ada item pesanan"}</P>
          </VStack>
        )}

        {!isEmptyArray(groupedItems) && (
          <VStack w={"full"}>
            {groupedItems.map((group, index) => (
              <OrderCartMenuGroupRow
                key={group.menuId}
                group={group}
                showDivider={index < groupedItems.length - 1}
              />
            ))}
          </VStack>
        )}
      </ContextPanel.Body>

      <ContextPanel.Footer
        flexDir={"column"}
        gap={3}
        p={0}
        bg={"bg.body"}
        border={"none"}
      >
        <Box w={"full"} bg={"bg.subtle"} rounded={radii.component} p={3}>
          <Collapsible.Root
            opened={isSummaryExpanded}
            onOpenChange={(details) => setIsSummaryExpanded(details.open)}
          >
            <Collapsible.Content>
              <VStack
                gap={2}
                pb={2}
                mb={2}
                borderBottom={"1px solid"}
                borderColor={"border.subtle"}
              >
                <HStack justify={"space-between"} fontSize={"sm"}>
                  <P color={"fg.muted"}>{"Total item"}</P>

                  <P fontWeight={"medium"}>{totalQty}</P>
                </HStack>

                <HStack justify={"space-between"} fontSize={"sm"}>
                  <P color={"fg.muted"}>{"Subtotal"}</P>

                  <P fontWeight={"medium"}>{formatIdr(subtotal)}</P>
                </HStack>

                <HStack justify={"space-between"} fontSize={"sm"}>
                  <P color={"fg.muted"}>{"Discount"}</P>

                  <P fontWeight={"medium"}>
                    {discountTotal > 0 ? `-${formatIdr(discountTotal)}` : "-"}
                  </P>
                </HStack>

                <HStack justify={"space-between"} fontSize={"sm"}>
                  <P color={"fg.muted"}>{"Tax (10%)"}</P>

                  <P fontWeight={"medium"}>{formatIdr(tax)}</P>
                </HStack>
              </VStack>
            </Collapsible.Content>

            <Collapsible.Trigger>
              <Button
                variant={"plain"}
                clicky={false}
                h={"auto"}
                p={0}
                w={"full"}
                fontWeight={"normal"}
                cursor={"pointer"}
              >
                <HStack
                  w={"full"}
                  justify={"space-between"}
                  align={"center"}
                  gap={2}
                >
                  <HStack align={"center"} gap={2} minW={0}>
                    <P fontSize={"sm"} fontWeight={"semibold"}>
                      {"Total Payment"}
                    </P>

                    <P fontSize={"xs"} color={"fg.muted"}>
                      {`(${totalQty} item)`}
                    </P>

                    {discountTotal > 0 && (
                      <Badge colorPalette={"green"} variant={"subtle"}>
                        {`-${formatIdr(discountTotal)}`}
                      </Badge>
                    )}
                  </HStack>

                  <HStack align={"center"} gap={2} flexShrink={0}>
                    <P fontSize={"sm"} fontWeight={"semibold"}>
                      {formatIdr(totalPayment)}
                    </P>

                    <Box
                      color={"fg.subtle"}
                      transform={
                        isSummaryExpanded ? "rotate(180deg)" : "rotate(0deg)"
                      }
                      transition={"transform 160ms ease"}
                    >
                      <AppIcon icon={CaretDownIcon} size={"xs"} />
                    </Box>
                  </HStack>
                </HStack>
              </Button>
            </Collapsible.Trigger>
          </Collapsible.Root>
        </Box>

        <HStack gap={2} w={"full"}>
          <OrderTableModal />

          <OrderDiscountModal
            subtotal={subtotal}
            discountTotal={discountTotal}
          />
        </HStack>

        <Button
          primary
          size={"lg"}
          w={"full"}
          justifyContent={"space-between"}
          disabled={isEmptyArray(items)}
        >
          <P>{"Continue Payment"}</P>

          <P>{formatIdr(totalPayment)}</P>
        </Button>
      </ContextPanel.Footer>
    </VStack>
  );
};

const OrderCardAddButton = (props: { item: DemoOrderItem }) => {
  // Props
  const { item } = props;

  // Stores
  const radii = useThemeRadii();

  // Contexts
  const { addItem } = useOrderCart();

  // Handlers
  const handleClick = () => {
    addItem(item);
  };

  return (
    <IconButton
      variant={"solid"}
      rounded={radii.component}
      aria-label={`Tambah ${item.name}`}
      onClick={handleClick}
    >
      <AppIcon icon={PlusIcon} size={"sm"} />
    </IconButton>
  );
};

const CommonShellAppContentDemo = () => {
  // Stores
  const radii = useThemeRadii();

  // States
  const [activeCategory, setActiveCategory] = useState("all");
  const [cartItems, setCartItems] = useState<DemoCartItem[]>(DEMO_INITIAL_CART);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [appliedDiscountIds, setAppliedDiscountIds] = useState<string[]>([]);

  // Handlers
  const addItem = useCallback((item: DemoOrderItem) => {
    const lineId = buildLineId(item);

    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.lineId === lineId);
      if (existing) {
        return prev.map((entry) =>
          entry.lineId === lineId ? { ...entry, qty: entry.qty + 1 } : entry,
        );
      }
      return [...prev, { ...item, lineId, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((lineId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((entry) =>
          entry.lineId === lineId
            ? { ...entry, qty: entry.qty + delta }
            : entry,
        )
        .filter((entry) => entry.qty > 0),
    );
  }, []);

  const selectTable = useCallback((tableId: string | null) => {
    setSelectedTableId(tableId);
  }, []);

  const toggleDiscount = useCallback((discountId: string) => {
    setAppliedDiscountIds((prev) =>
      prev.includes(discountId)
        ? prev.filter((id) => id !== discountId)
        : [...prev, discountId],
    );
  }, []);

  // Derived Values
  const visibleItems =
    activeCategory === "all"
      ? DEMO_ORDER_ITEMS
      : DEMO_ORDER_ITEMS.filter((item) => item.category === activeCategory);

  const cartContextValue = useMemo<DemoOrderCartContextValue>(
    () => ({
      items: cartItems,
      selectedTableId,
      appliedDiscountIds,
      addItem,
      updateQty,
      selectTable,
      toggleDiscount,
    }),
    [
      cartItems,
      selectedTableId,
      appliedDiscountIds,
      addItem,
      updateQty,
      selectTable,
      toggleDiscount,
    ],
  );

  return (
    <OrderCartContext.Provider value={cartContextValue}>
      <ContextPanel.Root
        defaultOpen={true}
        defaultContent={<OrderDetailPanelContent />}
      >
        <HStack h={"full"}>
          <VStack gap={2} py={4} flex={1} minW={0} minH={0} overflowY={"auto"}>
            <HStack
              flexShrink={0}
              wrap={"wrap"}
              align={"center"}
              justify={"space-between"}
              gap={3}
              w={"full"}
              minH={"headerH"}
              px={6}
            >
              <Heading fontSize={"3xl"}>{"Order"}</Heading>

              <OrderDetailToggleButton />
            </HStack>

            <VStack gap={2} px={6}>
              <HStack gap={1} flexWrap={"wrap"} align={"center"}>
                {DEMO_ORDER_CATEGORIES.map((cat) => {
                  const isSelected = activeCategory === cat.key;

                  return (
                    <Button
                      key={cat.key}
                      size={"sm"}
                      variant={isSelected ? "subtle" : "ghost"}
                      bg={isSelected ? "bg.bodyAlpha" : ""}
                      onClick={() => setActiveCategory(cat.key)}
                      pr={2}
                    >
                      {cat.label}

                      <Badge bg={"bg.body"}>{cat.count}</Badge>
                    </Button>
                  );
                })}
              </HStack>

              <SimpleGrid
                // columns={[1, 2, 3]}
                gap={3}
                w={"full"}
                minChildWidth={"300px"}
              >
                {visibleItems.map((item) => (
                  <HStack
                    key={item.id}
                    overflow={"clip"}
                    aspectRatio={2 / 1}
                    justify={"space-between"}
                    gap={3}
                    bg={"bg.body"}
                    border={"1px solid"}
                    borderColor={"border.subtle"}
                    rounded={radii.container}
                  >
                    <VStack
                      justify={"space-between"}
                      flex={1}
                      gap={3}
                      minW={0}
                      p={3}
                    >
                      <VStack gap={2}>
                        <P
                          fontSize={"xl"}
                          fontWeight={"semibold"}
                          lineClamp={2}
                        >
                          {item.name}
                        </P>

                        <HStack gap={2} color={"fg.subtle"}>
                          <AppIcon icon={SnowflakeIcon} size={"sm"} />

                          <AppIcon icon={FlameIcon} size={"sm"} />
                        </HStack>
                      </VStack>

                      <HStack
                        justify={"space-between"}
                        align={"center"}
                        gap={2}
                      >
                        <OrderCardAddButton item={item} />

                        <P
                          fontSize={"lg"}
                          fontWeight={"semibold"}
                          color={"fg.muted"}
                        >
                          {formatIdr(item.price)}
                        </P>
                      </HStack>
                    </VStack>

                    <Box
                      w={"40%"}
                      minH={"108px"}
                      flexShrink={0}
                      bg={item.tint}
                      display={"flex"}
                      alignItems={"center"}
                      justifyContent={"center"}
                      rounded={radii.container}
                    >
                      <AppIcon
                        icon={CoffeeIcon}
                        boxSize={8}
                        color={"whiteAlpha.800"}
                        weight={"fill"}
                      />
                    </Box>
                  </HStack>
                ))}
              </SimpleGrid>
            </VStack>
          </VStack>

          <ContextPanel.Content />
        </HStack>
      </ContextPanel.Root>
    </OrderCartContext.Provider>
  );
};
