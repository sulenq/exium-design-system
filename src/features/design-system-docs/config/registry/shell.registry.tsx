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
import { SimpleGrid } from "@/design-system/components/layout/grid/grid";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { ImageViewer } from "@/design-system/components/media/image-viewer/image-viewer";
import { Image } from "@/design-system/components/media/image/image";
import {
  ContextPanel,
  useContextPanel,
} from "@/design-system/components/overlay/context-panel/context-panel";
import type { ContextPanelVariant } from "@/design-system/components/overlay/context-panel/context-panel.type";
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
  DemoOrderCartContextValue,
  DemoOrderItem,
} from "@/features/design-system-docs/types/demo.type";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import {
  BellIcon,
  CoffeeIcon,
  FlameIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SnowflakeIcon,
  TableIcon,
  TagIcon,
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
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "No Sugar, Less Sugar",
    qty: 2,
  },
  {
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

const formatIdr = (amount: number): string => `Rp.${amount.toFixed(0)}`;

const OrderCartContext = createContext<DemoOrderCartContextValue | null>(null);

const useOrderCart = (): DemoOrderCartContextValue => {
  const ctx = useContext(OrderCartContext);
  if (!ctx) {
    throw new Error("useOrderCart must be used within OrderCartContext");
  }
  return ctx;
};

const OrderDetailPanel = () => {
  // Contexts
  const { items, updateQty } = useOrderCart();

  // Stores
  const radii = useThemeRadii();

  // Derived Values
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = 0;
  const tax = subtotal * 0.1;
  const totalPayment = subtotal - discount + tax;

  return (
    <VStack h={"full"} p={4} bg={"bg.body"}>
      <ContextPanel.Header
        borderBottom={"1px solid"}
        borderColor={"border.subtle"}
      >
        <HStack align={"center"} gap={2}>
          <Heading size={"sm"}>{"Order detail"}</Heading>

          <Badge colorPalette={"neutral"} variant={"subtle"}>
            {totalQty}
          </Badge>
        </HStack>
      </ContextPanel.Header>

      <ContextPanel.Body>
        {isEmptyArray(items) && (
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

        {!isEmptyArray(items) && (
          <VStack w={"full"}>
            {items.map((item, index) => (
              <HStack
                key={item.id}
                gap={3}
                py={3}
                borderBottom={index < items.length - 1 ? "1px solid" : "none"}
                borderColor={"border.subtle"}
              >
                <Box
                  boxSize={"48px"}
                  flexShrink={0}
                  bg={item.tint}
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
                        {item.name}
                      </P>

                      {item.note && (
                        <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
                          {item.note}
                        </P>
                      )}
                    </VStack>

                    <P
                      fontSize={"sm"}
                      fontWeight={"semibold"}
                      whiteSpace={"nowrap"}
                    >
                      {formatIdr(item.price * item.qty)}
                    </P>
                  </HStack>

                  <HStack align={"center"} gap={2}>
                    <IconButton
                      variant={"solid"}
                      rounded={"full"}
                      boxSize={"28px"}
                      minW={"28px"}
                      aria-label={`Kurangi ${item.name}`}
                      onClick={() => updateQty(item.id, -1)}
                    >
                      <AppIcon icon={MinusIcon} size={"xs"} />
                    </IconButton>

                    <P
                      fontSize={"sm"}
                      fontWeight={"semibold"}
                      minW={"20px"}
                      textAlign={"center"}
                    >
                      {item.qty}
                    </P>

                    <IconButton
                      variant={"solid"}
                      rounded={"full"}
                      boxSize={"28px"}
                      minW={"28px"}
                      aria-label={`Tambah ${item.name}`}
                      onClick={() => updateQty(item.id, 1)}
                    >
                      <AppIcon icon={PlusIcon} size={"xs"} />
                    </IconButton>
                  </HStack>
                </VStack>
              </HStack>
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
        <VStack
          gap={2}
          w={"full"}
          p={3}
          bg={"bg.subtle"}
          rounded={radii.component}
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

            <P fontWeight={"medium"}>{"-"}</P>
          </HStack>

          <HStack justify={"space-between"} fontSize={"sm"}>
            <P color={"fg.muted"}>{"Tax (10%)"}</P>

            <P fontWeight={"medium"}>{formatIdr(tax)}</P>
          </HStack>

          <HStack
            justify={"space-between"}
            pt={2}
            borderTop={"1px solid"}
            borderColor={"border.subtle"}
          >
            <P fontSize={"sm"} fontWeight={"semibold"}>
              {"Total Payment"}
            </P>

            <P fontSize={"sm"} fontWeight={"semibold"}>
              {formatIdr(totalPayment)}
            </P>
          </HStack>
        </VStack>

        <HStack gap={2} w={"full"}>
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

            <Badge colorPalette={"neutral"} variant={"subtle"}>
              {"7"}
            </Badge>
          </Button>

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

            <Badge colorPalette={"neutral"} variant={"subtle"}>
              {"3"}
            </Badge>
          </Button>
        </HStack>

        <Button
          primary
          size={"lg"}
          w={"full"}
          justifyContent={"space-between"}
          disabled={isEmptyArray(items)}
        >
          Continue Payment
          <Badge variant={"solid"} rounded={"full"} fontWeight={"semibold"}>
            {formatIdr(345000)}
          </Badge>
        </Button>
      </ContextPanel.Footer>
    </VStack>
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
    open(<OrderDetailPanel />);
  };

  return (
    <Button
      size={"sm"}
      variant={isOpen ? "subtle" : "outline"}
      colorPalette={"neutral"}
      onClick={handleClick}
    >
      <AppIcon icon={ShoppingCartIcon} size={"sm"} />

      <span>{"Order detail"}</span>

      <Badge bg={"bg.body"}>{totalQty}</Badge>
    </Button>
  );
};

const OrderCardAddButton = (props: { item: DemoOrderItem }) => {
  // Props
  const { item } = props;

  // Contexts
  const { addItem } = useOrderCart();
  const { isOpen, open } = useContextPanel();

  // Handlers
  const handleClick = () => {
    addItem(item);
    if (!isOpen) {
      open(<OrderDetailPanel />);
    }
  };

  return (
    <IconButton
      variant={"solid"}
      rounded={"full"}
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

  // Handlers
  const addItem = useCallback((item: DemoOrderItem) => {
    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id ? { ...entry, qty: entry.qty + 1 } : entry,
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((entry) =>
          entry.id === id ? { ...entry, qty: entry.qty + delta } : entry,
        )
        .filter((entry) => entry.qty > 0),
    );
  }, []);

  // Derived Values
  const visibleItems =
    activeCategory === "all"
      ? DEMO_ORDER_ITEMS
      : DEMO_ORDER_ITEMS.filter((item) => item.category === activeCategory);

  const cartContextValue = useMemo<DemoOrderCartContextValue>(
    () => ({ items: cartItems, addItem, updateQty }),
    [cartItems, addItem, updateQty],
  );

  return (
    <OrderCartContext.Provider value={cartContextValue}>
      <ContextPanel.Root
        defaultOpen={true}
        defaultContent={<OrderDetailPanel />}
      >
        <HStack h={"full"}>
          <VStack gap={4} py={4} flex={1} minW={0} minH={0} overflowY={"auto"}>
            <HStack
              flexShrink={0}
              wrap={"wrap"}
              align={"center"}
              justify={"space-between"}
              gap={3}
              w={"full"}
              minH={"headerH"}
              px={4}
            >
              <Heading fontSize={"3xl"}>{"Order"}</Heading>

              <OrderDetailToggleButton />
            </HStack>

            <VStack gap={2} px={4}>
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
