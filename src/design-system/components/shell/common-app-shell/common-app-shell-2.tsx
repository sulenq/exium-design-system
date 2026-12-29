// src/design-system/components/shell/common-app-shell/common-app-shell.tsx

"use client";

import { Logo } from "@/design-system/components/branding/logo/logo";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSearchTrigger } from "@/design-system/components/input/focus-search/focus-search";
import { Box } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { AppPageContainer } from "@/design-system/components/layout/page-container/page-container";
import { Avatar } from "@/design-system/components/media/avatar/avatar";
import { HNavs } from "@/design-system/components/navigation/h-navs/h-navs";
import { NavLink } from "@/design-system/components/navigation/link/link";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { Sidebar } from "@/design-system/components/navigation/sidebar/sidebar";
import { SnackbarContainer } from "@/design-system/components/navigation/snackbar/snackbar";
import { getNavKeyFromPathname } from "@/design-system/components/navigation/utils/navs.utils";
import {
  ContextPanel,
  useContextPanel,
} from "@/design-system/components/overlay/context-panel/context-panel";
import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import type { CommonAppShellProps } from "@/design-system/components/shell/common-app-shell/common-app-shell.type";
import { ThemeAmbienceOverlay } from "@/design-system/components/shell/theme-ambience-overlay/theme-ambience-overlay";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useSidebarStore } from "@/design-system/stores/sidebar-store";
import {
  useThemeColorPalette,
  useThemeRadii,
  useThemeStore,
} from "@/design-system/stores/theme-store";
import type { SearchIndex } from "@/design-system/types/search.type";
import { UserProfilePopoverTrigger } from "@/features/auth/components/ui/user-profile-popover";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { SettingsTrigger } from "@/features/settings/components/settings";
import { APP_NAV_GROUPS_LIST } from "@/shared/constants/app.nav-groups";
import { APP_NAVS_SSOT } from "@/shared/constants/app.navs";
import { t } from "@/shared/libs/i18n";
import type { AppNavKey } from "@/shared/types/app-navs.type";
import type { NavGroup, NavItem, NavNode } from "@/shared/types/nav.type";
import { recordRecentNav } from "@/shared/utils/navigation/recent-nav.utils";
import { getUserSession } from "@/shared/utils/user/user-session.utils";
import {
  CaretDoubleLeftIcon,
  CaretDoubleRightIcon,
  GearFineIcon,
  MagnifyingGlassIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";

const SIDEBAR_KEY = "common-app2";
const DEFAULT_SIDEBAR_EXPANDED = false;
const CONTAINER_BG = "bg.bodyAlpha";
const CONTAINER_LAYER_STYLE = "";

export const CommonAppShell2 = (props: CommonAppShellProps) => {
  // Props
  const { children, ...restProps } = props;

  // Hooks
  const isSmallViewport = useIsSmallViewport();
  const pathname = useLocation().pathname;
  const { user } = useAuthSession();

  // Derived Values
  const userSession = user ?? getUserSession();
  const currentUserId = userSession?.id;

  // Effects — record recent nav
  useEffect(() => {
    const navs = APP_NAVS_SSOT as Record<string, NavItem>;
    const navKey = getNavKeyFromPathname(navs, pathname);
    const navItem = navKey ? navs[navKey] : undefined;
    if (navItem?.pathname && navItem?.titleKey) {
      recordRecentNav({
        pathname: navItem.pathname,
        titleKey: navItem.titleKey,
      });
    }
  }, [pathname]);

  // Derived Values
  const content = children ?? <Outlet />;
  void currentUserId; // available for future use (e.g. reset state on user change)

  return (
    <ContextPanel.Root variant={"push"} maxW={"420px"}>
      <ContextPanelRouteCloser pathname={pathname} />

      <AppPageContainer
        flexDir={isSmallViewport ? "column" : "row"}
        pos={"relative"}
        overflow={"hidden"}
        bg={"bg.canvas"}
        border={"none"}
        {...restProps}
      >
        {!isSmallViewport && <CommonAppSidebar />}

        <Box as={"main"} flex={1} minW={0} overflowY={"auto"}>
          {content}
        </Box>

        <ContextPanel.Content
          aria-label={"Context panel"}
          bg={"bg.body"}
          borderLeft={"1px solid"}
          borderColor={"border.subtle"}
        />

        {isSmallViewport && <MobileBottomNav />}

        <ThemeAmbienceOverlay />
      </AppPageContainer>
    </ContextPanel.Root>
  );
};

const ContextPanelRouteCloser = (props: { pathname: string }) => {
  // Props
  const { pathname } = props;

  // Contexts
  const { close } = useContextPanel();

  // Refs
  const prevPathnameRef = useRef(pathname);

  // Effects — auto-close panel when navigating to another route
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      close();
    }
  }, [pathname, close]);

  return null;
};

// -------------------------------------------------------------------------------------

const CommonAppSidebar = () => {
  return (
    <Sidebar.Root
      sidebarKey={SIDEBAR_KEY}
      expandable
      showExpandToggleButton={false}
      collapsedWidth={56 + 16}
      borderRight={"none"}
      gap={2}
      p={4}
      pr={0}
    >
      <AppSidebarHeader />

      <AppSidebarBody />

      <AppSidebarFooter />
    </Sidebar.Root>
  );
};

const AppSidebarHeader = () => {
  // Stores
  const radii = useThemeRadii();
  const themeColorPalette = useThemeColorPalette();
  const toggleExpanded = useSidebarStore((s) => s.toggleExpanded);
  const isExpanded = useSidebarStore((s) => s.expandedByKey[SIDEBAR_KEY]);

  // Derived Values
  const logoPath = "/";

  return (
    <Sidebar.Header p={0}>
      <VStack gap={2} w={"full"}>
        <NavLink to={logoPath}>
          <NavButton
            justifyContent={"center"}
            w={"full"}
            h={"56px"}
            p={4}
            bg={`${themeColorPalette}.solid`}
            rounded={radii.container}
          >
            <Logo flexShrink={0} boxSize={20} color={"white"} />

            {/* {isExpanded && (
              <P
                color={`${themeColorPalette}.contrast`}
                fontSize={"lg"}
                fontWeight={"semibold"}
              >
                {APP_CONFIG.title}
              </P>
            )} */}
          </NavButton>
        </NavLink>

        <Center
          w={"full"}
          p={2}
          layerStyle={CONTAINER_LAYER_STYLE}
          bg={CONTAINER_BG}
          rounded={radii.container}
        >
          <NavButton
            w={"full"}
            tooltipProps={{
              positioning: { placement: "right" },
              openDelay: 0,
            }}
            onClick={() => {
              toggleExpanded(SIDEBAR_KEY, DEFAULT_SIDEBAR_EXPANDED);
            }}
          >
            <AppIcon
              icon={isExpanded ? CaretDoubleLeftIcon : CaretDoubleRightIcon}
              // size={"sm"}
              // ml={"3px"}
            />

            {isExpanded ? t["action.collapse"]() : t["action.expand"]()}
          </NavButton>
        </Center>
      </VStack>
    </Sidebar.Header>
  );
};

const AppSidebarBody = () => {
  // Stores
  const radii = useThemeRadii();
  const isExpanded = useSidebarStore((s) => s.expandedByKey[SIDEBAR_KEY]);

  // Hooks
  const currentPathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const navs = APP_NAVS_SSOT as unknown as Record<AppNavKey, NavItem>;
  const navGroups = APP_NAV_GROUPS_LIST;
  const activeKey = getNavKeyFromPathname(navs, currentPathname);

  const searchIndex: SearchIndex = Object.entries(APP_NAVS_SSOT)
    .filter(([key]) => !key.startsWith("cat_"))
    .map(([id, item]) => ({
      id,
      title: item.title,
      description: `Komponen & navigasi ${item.title}`,
      keywords: [id, item.title.toLowerCase()],
    }));

  return (
    <Sidebar.Body showTopBorderOnScroll={false}>
      <VStack
        gap={1}
        overflowY={"auto"}
        w={"full"}
        p={2}
        layerStyle={CONTAINER_LAYER_STYLE}
        bg={CONTAINER_BG}
        rounded={radii.container}
      >
        <Center
          w={"full"}
          layerStyle={CONTAINER_LAYER_STYLE}
          bg={CONTAINER_BG}
          rounded={radii.container}
        >
          <FocusSearchTrigger
            modalKey={"appNavsSearch"}
            queryKey={"app_navs_search"}
            searchIndex={searchIndex}
          >
            <NavButton
              w={"full"}
              tooltipProps={{
                positioning: { placement: "right" },
                openDelay: 0,
              }}
            >
              <AppIcon icon={MagnifyingGlassIcon} />

              {t["action.search"]()}
            </NavButton>
          </FocusSearchTrigger>
        </Center>

        <VNavs
          groups={navGroups}
          navs={navs}
          activeKey={activeKey}
          expanded={isExpanded}
          onNavClick={(key) => {
            const to = navs[key].pathname;
            if (!to || to === ".") return;
            navigate({
              to,
              resetScroll: false,
            });
          }}
        />
      </VStack>
    </Sidebar.Body>
  );
};

const AppSidebarFooter = () => {
  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const isExpanded = useSidebarStore((s) => s.expandedByKey[SIDEBAR_KEY]);

  // Derived Values
  const userData = getUserSession();
  const displayName = userData?.name ?? "";

  return (
    <Sidebar.Footer
      p={2}
      layerStyle={CONTAINER_LAYER_STYLE}
      bg={CONTAINER_BG}
      rounded={radii.container}
    >
      <VStack gap={1} w={"full"}>
        <SettingsTrigger modalKey={"settings"}>
          <NavButton
            w={isExpanded ? "full" : undefined}
            h={"40px"}
            tooltip={!isExpanded ? t["common.settings"]() : undefined}
            tooltipProps={{
              positioning: { placement: "right" },
              openDelay: 0,
            }}
          >
            <AppIcon icon={GearFineIcon} />

            {isExpanded && t["common.settings"]()}
          </NavButton>
        </SettingsTrigger>

        <UserProfilePopoverTrigger>
          <NavButton
            aria-label={displayName || t["app.navs.profile"]()}
            w={isExpanded ? "full" : undefined}
            h={"40px"}
            tooltip={
              !isExpanded ? displayName || t["app.navs.profile"]() : undefined
            }
            tooltipProps={{
              positioning: { placement: "right" },
              openDelay: 0,
            }}
          >
            <Avatar
              name={displayName || "User"}
              size={"2xs"}
              colorPalette={colorPalette}
              flexShrink={0}
            />

            {isExpanded && (
              <P fontWeight={"medium"} lineClamp={1}>
                {displayName || t["app.navs.profile"]()}
              </P>
            )}
          </NavButton>
        </UserProfilePopoverTrigger>
      </VStack>
    </Sidebar.Footer>
  );
};

// -------------------------------------------------------------------------------------

const MobileBottomNav = () => {
  // Hooks
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const navs = APP_NAVS_SSOT as unknown as Record<AppNavKey, NavItem>;
  const mainGroups = APP_NAV_GROUPS_LIST as unknown as NavGroup<AppNavKey>[];

  const allNavNodes = useMemo<NavNode<AppNavKey>[]>(() => {
    return mainGroups.flatMap((g) => g.items);
  }, [mainGroups]);

  const activeKey = getNavKeyFromPathname(navs, pathname);

  return (
    <SnackbarContainer pointerEvents={"auto"}>
      <Box flex={1} minW={0} overflow={"hidden"}>
        <HNavs<AppNavKey>
          navs={navs}
          items={allNavNodes}
          activeKey={activeKey}
          onNavClick={(key) => {
            const target = navs[key];
            if (target?.pathname) {
              navigate({
                to: target.pathname,
                resetScroll: false,
              });
            }
          }}
          pl={2}
        />
      </Box>

      <UserProfilePopoverTrigger>
        <NavButton
          aria-label={t["app.navs.profile"]()}
          variant={"ghost"}
          size={"sm"}
          h={"auto"}
          p={2}
          mx={2}
          flexShrink={0}
        >
          <VStack align={"center"} justify={"center"} gap={1} minW={"50px"}>
            <AppIcon icon={UserIcon} color={"fg.muted"} />

            <P
              lineClamp={1}
              fontSize={"2xs"}
              fontWeight={"medium"}
              color={"fg.muted"}
              textAlign={"center"}
              lineHeight={"normal"}
              pb={"1px"}
            >
              {t["app.navs.profile"]()}
            </P>
          </VStack>
        </NavButton>
      </UserProfilePopoverTrigger>
    </SnackbarContainer>
  );
};
