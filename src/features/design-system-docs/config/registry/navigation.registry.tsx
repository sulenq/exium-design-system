import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { HNavs } from "@/design-system/components/navigation/h-navs/h-navs";
import { NavButton } from "@/design-system/components/navigation/nav/nav";
import { P } from "@/design-system/components/typography/p/p";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import type { NavItem } from "@/shared/types/nav.type";
import {
  HouseIcon,
  PawPrintIcon,
  ScanIcon,
  SyringeIcon,
  GrainsIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Logo } from "@/design-system/components/branding/logo/logo";
import { Snackbar } from "@/design-system/components/navigation/snackbar/snackbar";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Sidebar } from "@/design-system/components/navigation/sidebar/sidebar";
import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { Badge } from "@/design-system/components/typography/badge/badge";
import {
  BellRingingIcon,
  UserCircleIcon,
  ClipboardTextIcon,
  SlidersHorizontalIcon,
} from "@phosphor-icons/react";
import { Breadcrumb } from "@/design-system/components/disclosure/breadcrumb/breadcrumb";
import { ExternalLink } from "@/design-system/components/navigation/link/link";

export const NAVIGATION_DOCS: Record<string, ComponentDocSpec> = {
  h_navs: {
    key: "h_navs",
    title: "HNavs",
    category: "Navigation",
    description:
      "Navigasi horizontal yang bisa digulir, misalnya tab sub-halaman di header. Item diambil dari map `navs` dan urutannya dari `navKeys` atau `items`.",
    importPath:
      'import { HNavs } from "@/design-system/components/navigation/h-navs/h-navs";',
    component: HNavs,
    defaultProps: {},
    propsSpec: [
      {
        name: "navs",
        type: "Record<TNavKey, NavItem>",
        required: true,
        description:
          "Definisi tiap item: ikon, judul atau `titleKey`, dan pathname.",
      },
      {
        name: "navKeys / items",
        type: "TNavKey[] | NavNode<TNavKey>[]",
        description: "Urutan item; `items` mendukung anak bertingkat.",
      },
      {
        name: "activeKey",
        type: "TNavKey | null",
        description: "Item yang sedang aktif.",
      },
      {
        name: "onNavClick",
        type: "(key: TNavKey) => void",
        description: "Dipanggil saat item dipilih.",
      },
    ],
    generateCode: () => `<HNavs
  navGroups={DEMO_NAV_GROUPS}
  navsMap={DEMO_NAVS_MAP}
  activePath={active}
  onNavClick={(nav) => setActive(nav.pathname)}
/>`,
    renderPlayground: () =>
      (() => {
        const DEMO_NAV_KEYS = ["home", "livestock", "health", "feed"] as const;
        const DEMO_NAVS: Record<(typeof DEMO_NAV_KEYS)[number], NavItem> = {
          home: { icon: HouseIcon, title: "Beranda" },
          livestock: { icon: PawPrintIcon, title: "Ternak" },
          health: { icon: SyringeIcon, title: "Kesehatan" },
          feed: { icon: GrainsIcon, title: "Pakan" },
        };
        const HNavsDemo = () => {
          // States
          const [activeKey, setActiveKey] =
            useState<(typeof DEMO_NAV_KEYS)[number]>("home");

          return (
            <Box w={"full"} maxW={"420px"}>
              <HNavs<(typeof DEMO_NAV_KEYS)[number]>
                navs={DEMO_NAVS}
                navKeys={[...DEMO_NAV_KEYS]}
                activeKey={activeKey}
                onNavClick={setActiveKey}
              />
            </Box>
          );
        };
        return <HNavsDemo />;
      })(),
  },

  nav: {
    key: "nav",
    title: "NavButton",
    category: "Navigation",
    description:
      'Button untuk item navigasi: rata kiri, ikon dan label dengan jarak tetap. Dipakai oleh Sidebar, VNavs, dan CommonAppShell. Tandai item aktif dengan `aria-current="page"`.',
    importPath:
      'import { NavButton } from "@/design-system/components/navigation/nav/nav";',
    component: NavButton,
    defaultProps: { variant: "subtle" },
    propsSpec: [
      {
        name: "variant",
        type: "string",
        defaultValue: "subtle",
        description: "Variant untuk item aktif di demo.",
        controlKind: "select",
        options: ["subtle", "solid", "outline"],
      },
      {
        name: "...ButtonProps",
        type: "ButtonProps",
        description: "Semua props Button.",
      },
    ],
    a11y: {
      ariaAttributes: [
        {
          attribute: 'aria-current="page"',
          description: "Wajib pada item yang sedang aktif.",
        },
      ],
    },
    generateCode: (props) => `<NavButton
  icon={HouseIcon}
  label={"Beranda"}
  active={active === "home"}
  variant={"${String(props.variant || "subtle")}"}
  onClick={() => setActive("home")}
/>`,
    renderPlayground: (props) =>
      (() => {
        const DEMO_NAV_KEYS = ["home", "livestock", "health", "feed"] as const;
        const DEMO_NAVS: Record<(typeof DEMO_NAV_KEYS)[number], NavItem> = {
          home: { icon: HouseIcon, title: "Beranda" },
          livestock: { icon: PawPrintIcon, title: "Ternak" },
          health: { icon: SyringeIcon, title: "Kesehatan" },
          feed: { icon: GrainsIcon, title: "Pakan" },
        };
        const NavButtonDemo = (props: { variant: string }) => {
          // Props
          const { variant } = props;

          // States
          const [activeKey, setActiveKey] =
            useState<(typeof DEMO_NAV_KEYS)[number]>("livestock");

          return (
            <VStack
              w={"full"}
              maxW={"240px"}
              gap={1}
              align={"stretch"}
              as={"nav"}
            >
              {DEMO_NAV_KEYS.map((key) => (
                <NavButton
                  key={key}
                  variant={key === activeKey ? (variant as "subtle") : "ghost"}
                  aria-current={key === activeKey ? "page" : undefined}
                  onClick={() => setActiveKey(key)}
                >
                  <AppIcon icon={DEMO_NAVS[key].icon} />
                  {DEMO_NAVS[key].title}
                </NavButton>
              ))}
            </VStack>
          );
        };
        return <NavButtonDemo variant={String(props.variant || "subtle")} />;
      })(),
  },

  snackbar: {
    key: "snackbar",
    title: "Snackbar",
    category: "Navigation",
    description:
      "Bottom navigation untuk mobile. Di Exium, Snackbar adalah navigasi bawah, bukan pesan sementara; untuk pesan pakai Toast. Safe area iPhone dan sembunyi otomatis saat keyboard terbuka.",
    importPath:
      'import { Snackbar } from "@/design-system/components/navigation/snackbar/snackbar";',
    component: Snackbar,
    defaultProps: { itemCount: 4 },
    propsSpec: [
      {
        name: "items",
        type: "{ key; label; icon; badge? }[]",
        description:
          "3 sampai 5 item. Lebih dari 5, sisanya masuk menu Lainnya.",
      },
      {
        name: "activeKey / onSelect",
        type: "string / (key: string) => void",
        description: "Controlled; app yang melakukan navigasi.",
      },
      {
        name: "centerAction",
        type: "{ icon; label; onClick }",
        description: "Tombol utama di tengah, misalnya Scan.",
      },
      {
        name: "safeArea",
        type: "boolean",
        defaultValue: true,
        description: "Padding bawah env(safe-area-inset-bottom).",
      },
      {
        name: "hideOnKeyboard",
        type: "boolean",
        defaultValue: true,
        description: "Sembunyi saat keyboard virtual terbuka.",
      },
      {
        name: "itemCount",
        type: "number",
        defaultValue: 4,
        description: "Hanya untuk playground.",
        controlKind: "select",
        options: [3, 4, 5, 6],
      },
      {
        name: "withCenterAction",
        type: "boolean",
        defaultValue: true,
        description: "Hanya untuk playground.",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => `<Button
  onClick={() =>
    snackbar.create({
      title: "${String(props.title || "Notifikasi")}",
      type: "${String(props.type || "info")}",
    })
  }
>
  {"Tampilkan Snackbar"}
</Button>`,
    renderPlayground: (props) =>
      (() => {
        const SNACKBAR_DEMO_ITEMS = [
          { key: "home", label: "Beranda", icon: HouseIcon },
          { key: "projects", label: "Proyek", icon: ScanIcon, badge: 3 },
          { key: "tasks", label: "Tugas", icon: ClipboardTextIcon },
          {
            key: "notifications",
            label: "Notifikasi",
            icon: BellRingingIcon,
            badge: 12,
          },
          { key: "profile", label: "Profil", icon: UserCircleIcon },
          { key: "settings", label: "Pengaturan", icon: SlidersHorizontalIcon },
        ];
        const SnackbarPlaygroundDemo = (props: Record<string, unknown>) => {
          // States
          const [activeKey, setActiveKey] = useState("home");

          return (
            <Box
              w={"full"}
              maxW={"420px"}
              borderWidth={"1px"}
              rounded={"lg"}
              overflow={"hidden"}
            >
              <Snackbar
                items={SNACKBAR_DEMO_ITEMS.slice(
                  0,
                  Number(props.itemCount) || 4,
                )}
                activeKey={activeKey}
                onSelect={setActiveKey}
                safeArea={false}
                hideOnKeyboard={false}
              />
            </Box>
          );
        };
        return <SnackbarPlaygroundDemo {...props} />;
      })(),
  },

  breadcrumb: {
    key: "breadcrumb",
    title: "Breadcrumb",
    category: "Navigation",
    description:
      "Navigasi remah roti untuk menunjukkan hierarki rute halaman pengguna.",
    importPath:
      'import { Breadcrumb } from "@/design-system/components/disclosure/breadcrumb/breadcrumb";',
    component: Breadcrumb.Root,
    defaultProps: {
      separator: "/",
      size: "md",
    },
    propsSpec: [
      {
        name: "separator",
        type: "string",
        defaultValue: "/",
        description: "Karakter pemisah antar tingkatan navigasi.",
        controlKind: "text",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: "md",
        description: "Ukuran teks breadcrumb.",
        controlKind: "select",
        options: ["sm", "md", "lg"],
      },
    ],
    renderPlayground: (props) => (
      <Breadcrumb.Root size={(props.size as "sm" | "md" | "lg") || "md"}>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href={"#"}>Beranda</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>
            {String(props.separator || "/")}
          </Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Link href={"#"}>Manajemen Data</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>
            {String(props.separator || "/")}
          </Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.CurrentLink>Spasial</Breadcrumb.CurrentLink>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    ),
  },

  sidebar: {
    key: "sidebar",
    title: "Sidebar",
    category: "Navigation",
    description:
      "Bilah navigasi samping vertikal dengan toggle perluasan (expand/collapse) dan penyimpanan state.",
    importPath:
      'import { Sidebar } from "@/design-system/components/navigation/sidebar/sidebar";\nimport { usePersistedState } from "@/design-system/hooks/use-persisted-state";',
    component: Sidebar.Root,
    defaultProps: {
      expanded: true,
      expandable: true,
    },
    propsSpec: [
      {
        name: "expanded",
        type: "boolean",
        defaultValue: true,
        description: "Status buka/tutup bilah navigasi sidebar.",
        controlKind: "boolean",
      },
      {
        name: "expandable",
        type: "boolean",
        defaultValue: true,
        description: "Aktifkan kemampuan expand & collapse sidebar.",
        controlKind: "boolean",
      },
      {
        name: "expandedWidth",
        type: "number",
        defaultValue: 240,
        description: "Lebar saat sidebar dalam keadaan expanded.",
        controlKind: "number",
      },
    ],
    generateCode: (props) => {
      const isExpandable = props.expandable !== false;
      const isExpanded = Boolean(props.expanded);
      const expandedW = Number(props.expandedWidth) || 240;

      return `// 1. Simpan status buka/tutup komponen dengan persisted state hook (key bebas)
const [isOpened, setIsOpened] = usePersistedState<boolean>(
  "app-sidebar",
  ${isExpanded}
);

// 2. Hubungkan ke Sidebar.Root lewat controlled props
<Sidebar.Root
  expandable={${isExpandable}}
  expanded={isOpened}
  onExpandedChange={setIsOpened}
  expandedWidth={${expandedW}}
>
  <Sidebar.Header>
    <HStack align={"center"} justify={"space-between"} w={"full"}>
      <HStack align={"center"} gap={2}>
        <Logo boxSize={18} ml={1.5} flexShrink={0} />
        {isOpened && (
          <P lineClamp={1} fontSize={"lg"} fontWeight={"semibold"}
            {"exium"}
          </P>
        )}
      </HStack>
      {isOpened && (
        <P lineClamp={1} mr={1} fontSize={"sm"} color={"fg.subtle"} lineHeight={1}
          {"v1.0"}
        </P>
      )}
    </HStack>
  </Sidebar.Header>

  <Sidebar.Body>
    <VScrollContainer>
      <VNavs
        flex={1}
        groups={navGroups}
        navs={navsMap}
        activeKey={activeNavKey}
        expanded={isOpened}
        onNavClick={setActiveNavKey}
        p={3}
      />
    </VScrollContainer>
  </Sidebar.Body>
</Sidebar.Root>`;
    },
    renderPlayground: (props, onPropChange) => {
      const isExpanded = Boolean(props.expanded);
      const isExpandable = Boolean(props.expandable);

      return (() => {
        const DEMO_NAVS_MAP: Record<string, { title: string; path: string }> = {
          home: { title: "Beranda", path: "/home" },
          settings: { title: "Pengaturan", path: "/settings" },
          profile: { title: "Profil", path: "/profile" },
        };
        const DEMO_NAV_GROUPS = [
          {
            groupLabel: "Utama",
            items: [{ key: "home" }, { key: "settings" }, { key: "profile" }],
          },
        ];
        const SidebarPlaygroundDemo = ({
          expanded,
          expandable,
          expandedWidth,
          onExpandedChange,
        }: {
          expanded: boolean;
          expandable: boolean;
          expandedWidth: number;
          onExpandedChange?: (next: boolean) => void;
        }) => {
          const [activeNavKey, setActiveNavKey] = useState("home");
          const { theme } = useThemeStore();

          return (
            <Box
              w={"full"}
              h={"360px"}
              border={"1px solid"}
              borderColor={"border.subtle"}
              rounded={"md"}
              bg={"bg.canvas"}
              display={"flex"}
              alignItems={"stretch"}
              justifyContent={"start"}
              overflow={"hidden"}
              pos={"relative"}
            >
              <Sidebar.Root
                sidebarKey={"demo-playground-sidebar"}
                expandable={expandable}
                expanded={expanded}
                onExpandedChange={onExpandedChange}
                expandedWidth={expandedWidth}
                h={"full"}
              >
                <Sidebar.Header>
                  <HStack align={"center"} justify={"space-between"} w={"full"}>
                    <HStack align={"center"} gap={2}>
                      <Logo boxSize={18} ml={1.5} flexShrink={0} />

                      <P
                        lineClamp={1}
                        w={expanded ? "" : 0}
                        fontSize={"lg"}
                        fontWeight={"semibold"}
                        color={`${theme.colorPalette}.fg`}
                        mb={"3px"}
                      >
                        {"exium"}
                      </P>
                    </HStack>

                    <P
                      lineClamp={1}
                      w={expanded ? "" : 0}
                      mr={1}
                      fontSize={"sm"}
                      transition={"200ms"}
                      color={"fg.subtle"}
                      lineHeight={1}
                    >
                      {"v1.0"}
                    </P>
                  </HStack>
                </Sidebar.Header>

                <Sidebar.Body>
                  <VScrollContainer>
                    <VNavs
                      flex={1}
                      groups={DEMO_NAV_GROUPS}
                      navs={DEMO_NAVS_MAP}
                      activeKey={activeNavKey}
                      expanded={expanded}
                      onNavClick={setActiveNavKey}
                      p={3}
                    />
                  </VScrollContainer>
                </Sidebar.Body>
              </Sidebar.Root>

              {/* Simulated content area */}
              <Box
                flex={1}
                p={6}
                bg={"bg.subtle"}
                display={"flex"}
                flexDirection={"column"}
                gap={4}
              >
                <HStack justify={"space-between"} align={"center"}>
                  <P fontWeight={"semibold"} fontSize={"md"}>
                    {"Area Konten Utama"}
                  </P>
                  <Badge colorPalette={"blue"} variant={"subtle"}>
                    {`Navigasi Aktif: ${DEMO_NAVS_MAP[activeNavKey]?.title ?? activeNavKey}`}
                  </Badge>
                </HStack>
                <P fontSize={"sm"} color={"fg.muted"}>
                  {
                    "Sidebar dan VNavs memiliki proporsi padding (p={3}), header default, logo branding, serta pemisah yang identik dengan navigasi dokumentasi sistem."
                  }
                </P>
              </Box>
            </Box>
          );
        };
        return (
          <SidebarPlaygroundDemo
            expanded={isExpanded}
            expandable={isExpandable}
            expandedWidth={Number(props.expandedWidth) || 240}
            onExpandedChange={(next) => onPropChange?.("expanded", next)}
          />
        );
      })();
    },
  },

  v_navs: {
    key: "v_navs",
    title: "VNavs",
    category: "Navigation",
    description:
      "Navigasi hierarkis vertikal berlapis dengan dukungan pengelompokan (groups), sub-nav collapsible bertingkat, dan mode collapsed/rail.",
    importPath:
      'import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";',
    component: VNavs,
    defaultProps: {
      expanded: true,
      withIcon: true,
    },
    propsSpec: [
      {
        name: "expanded",
        type: "boolean",
        defaultValue: true,
        description:
          "Status buka/tutup label navigasi (true: full, false: rail).",
        controlKind: "boolean",
      },
      {
        name: "withIcon",
        type: "boolean",
        defaultValue: true,
        description:
          "Demo: tampilkan ikon atau fallback huruf awal saat ikon kosong.",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => {
      const isExpanded = Boolean(props.expanded);
      return `<VNavs
  flex={1}
  groups={[
    {
      title: "Menu Utama",
      items: [
        { key: "home" },
        {
          key: "projects",
          children: [{ key: "active_projects" }, { key: "archived_projects" }],
        },
      ],
    },
    {
      title: "Preferensi",
      items: [{ key: "settings" }],
    },
  ]}
  navs={{
    home: { title: "Beranda", icon: HouseIcon },
    projects: { title: "Proyek", icon: FolderIcon },
    active_projects: { title: "Proyek Aktif" },
    archived_projects: { title: "Arsip Proyek" },
    settings: { title: "Pengaturan", icon: GearIcon },
  }}
  activeKey={"home"}
  expanded={${isExpanded}}
  onNavClick={(key) => handleSelectNav(key)}
  p={2}
/>`;
    },
    renderPlayground: (props) => {
      const isExpanded = Boolean(props.expanded);
      const withIcon = props.withIcon !== false;
      return (() => {
        const DEMO_NAVS_MAP: Record<string, { title: string; path: string }> = {
          home: { title: "Beranda", path: "/home" },
          settings: { title: "Pengaturan", path: "/settings" },
          profile: { title: "Profil", path: "/profile" },
        };
        const DEMO_NAV_GROUPS = [
          {
            groupLabel: "Utama",
            items: [{ key: "home" }, { key: "settings" }, { key: "profile" }],
          },
        ];
        const VNavsPlaygroundDemo = ({
          expanded,
          withIcon,
        }: {
          expanded: boolean;
          withIcon: boolean;
        }) => {
          const [activeNavKey, setActiveNavKey] = useState("home");

          const navsMap = withIcon
            ? DEMO_NAVS_MAP
            : Object.fromEntries(
                Object.entries(DEMO_NAVS_MAP).map(([key, val]) => [
                  key,
                  { ...val, icon: undefined },
                ]),
              );

          return (
            <Box
              w={"full"}
              maxW={"300px"}
              h={"360px"}
              border={"1px solid"}
              borderColor={"border.subtle"}
              rounded={"md"}
              bg={"bg.body"}
              overflow={"hidden"}
            >
              <VScrollContainer>
                <VNavs
                  flex={1}
                  groups={DEMO_NAV_GROUPS}
                  navs={navsMap}
                  activeKey={activeNavKey}
                  expanded={expanded}
                  onNavClick={setActiveNavKey}
                  p={3}
                />
              </VScrollContainer>
            </Box>
          );
        };
        return (
          <VNavsPlaygroundDemo expanded={isExpanded} withIcon={withIcon} />
        );
      })();
    },
  },

  link: {
    key: "link",
    title: "Link",
    category: "Navigation",
    description:
      "Tautan eksternal dengan target _blank dan styling underline saat di-hover.",
    importPath:
      'import { ExternalLink } from "@/design-system/components/navigation/link/link";',
    component: ExternalLink,
    defaultProps: {
      href: "https://youtube.com",
      children: "Youtube",
    },
    propsSpec: [
      {
        name: "href",
        type: "string",
        defaultValue: undefined,
        required: true,
        description: "Alamat URL tujuan tautan (wajib).",
        controlKind: "text",
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: undefined,
        required: true,
        description: "Teks atau elemen anak tautan.",
        controlKind: "text",
      },
      {
        name: "target",
        type: '"_blank" | "_self"',
        defaultValue: "_blank",
        description: "Target pembukaan link browser.",
        controlKind: "select",
        options: ["_blank", "_self"],
      },
    ],
    renderPlayground: (props) => (
      <ExternalLink href={String(props.href || "https://youtube.com")}>
        {String(props.children || "Youtube")}
      </ExternalLink>
    ),
  },
};
