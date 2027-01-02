// src/design-system/components/shell/common-app-shell/common-app-shell.tsx

"use client";

import { Logo } from "@/design-system/components/branding/logo/logo";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSearchTrigger } from "@/design-system/components/input/focus-search/focus-search";
import { Box } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Avatar } from "@/design-system/components/media/avatar/avatar";
import { HNavs } from "@/design-system/components/navigation/h-navs/h-navs";
import { NavLink } from "@/design-system/components/navigation/link/link";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { Sidebar } from "@/design-system/components/navigation/sidebar/sidebar";
import {
  SNACKBAR_HEIGHT,
  SNACKBAR_ITEM_HEIGHT,
  SnackbarContainer,
} from "@/design-system/components/navigation/snackbar/snackbar";
import {
  getActiveNavKeyFromGroups,
  getNavKeyFromPathname,
} from "@/design-system/components/navigation/utils/navs.utils";
import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import {
  ContextPanel,
  useContextPanel,
} from "@/design-system/components/overlay/context-panel/context-panel";
import type {
  CommonAppShellProps,
  CommonAppShellSidebarConfig,
} from "@/design-system/components/shell/common-app-shell/common-app-shell.type";
import { ThemeAmbienceOverlay } from "@/design-system/components/shell/theme-ambience-overlay/theme-ambience-overlay";
import { MINIMAL_SCROLLBAR_CSS } from "@/design-system/constants/scrollbar.constant";
import { Kbd } from "@/design-system/components/typography/kbd/kbd";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useShowSnackbarLabels } from "@/design-system/stores/layout-store";
import { useSidebarStore } from "@/design-system/stores/sidebar-store";
import {
  useThemeColorPalette,
  useThemeRadii,
  useThemeStore,
} from "@/design-system/stores/theme-store";
import type { SearchIndex } from "@/design-system/types/search.type";
import { UserProfileMenuTrigger } from "@/features/auth/components/ui/user-profile-menu";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import type { UserProfileSwitchAppConfig } from "@/features/auth/types/user-profile-menu.type";
import { APP_NAV_GROUPS_LIST } from "@/shared/constants/app.nav-groups";
import { APP_NAVS_SSOT } from "@/shared/constants/app.navs";
import { t } from "@/shared/libs/i18n";
import type { NavGroup, NavItem, NavNode } from "@/shared/types/nav.type";
import { formatShortcutLabel } from "@/shared/utils/client/device-capability.utils";
import { recordRecentNav } from "@/shared/utils/navigation/recent-nav.utils";
import { resolveColorToken, tintLight } from "@/shared/utils/style/color";
import { getUserSession } from "@/shared/utils/user/user-session.utils";
import {
  CaretDoubleLeftIcon,
  CaretDoubleRightIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";

const SIDEBAR_KEY = "common-app2";
const DEFAULT_SIDEBAR_EXPANDED = false;
const USE_GLASS = true;
const CONTAINER_BG = USE_GLASS ? "bg.bodyAlpha" : "bg.body";
const CONTAINER_LAYER_STYLE = USE_GLASS ? "glass" : "";

export const CommonAppShell2 = (props: CommonAppShellProps) => {
  // Props
  const {
    children,
    navs: navsProp,
    navGroups: navGroupsProp,
    sidebarKey = SIDEBAR_KEY,
    homePath = "/",
    searchModalKey = "appNavsSearch",
    searchQueryKey = "app_navs_search",
    sidebarFooterExtra,
    profilePath,
    switchApp,
    contextPanelRegistry,
    ...restProps
  } = props;

  // Hooks
  const isSmallViewport = useIsSmallViewport();
  const pathname = useLocation().pathname;
  const { user } = useAuthSession();

  // Derived Values
  const navs = (navsProp ?? APP_NAVS_SSOT) as Record<string, NavItem>;
  const navGroups = (navGroupsProp ??
    APP_NAV_GROUPS_LIST) as NavGroup<string>[];
  const userSession = user ?? getUserSession();
  const currentUserId = userSession?.id;

  const sidebarConfig: CommonAppShellSidebarConfig = {
    navs,
    navGroups,
    sidebarKey,
    homePath,
    searchModalKey,
    searchQueryKey,
    sidebarFooterExtra,
    profilePath,
    switchApp,
  };

  // Effects — record recent nav
  useEffect(() => {
    const navKey = getNavKeyFromPathname(navs, pathname);
    const navItem = navKey ? navs[navKey] : undefined;
    if (navItem?.pathname && (navItem.titleKey || navItem.title)) {
      recordRecentNav({
        pathname: navItem.pathname,
        titleKey: navItem.titleKey,
        title: navItem.title,
      });
    }
  }, [navs, pathname]);

  // Derived Values
  const content = children ?? <Outlet />;
  void currentUserId; // available for future use (e.g. reset state on user change)

  return (
    <ContextPanel.Root
      variant={"push"}
      maxW={"420px"}
      registry={contextPanelRegistry}
    >
      <ContextPanelRouteCloser pathname={pathname} />

      <VStack
        h={"100dvh"}
        flexDir={isSmallViewport ? "column" : "row"}
        pos={"relative"}
        overflow={"hidden"}
        bg={"bg.canvas"}
        border={"none"}
        {...restProps}
      >
        {!isSmallViewport && <CommonAppSidebar {...sidebarConfig} />}

        <Box
          as={"main"}
          display={"flex"}
          flexDir={"column"}
          pos={"relative"}
          zIndex={1}
          flex={1}
          minW={0}
          overflowY={"auto"}
          pb={
            isSmallViewport
              ? `calc(env(safe-area-inset-bottom) + ${SNACKBAR_HEIGHT}px)`
              : undefined
          }
        >
          {content}
        </Box>

        <ContextPanel.Content
          aria-label={"Context panel"}
          bg={"bg.body"}
          borderLeft={"1px solid"}
          borderColor={"border.subtle"}
        />

        {isSmallViewport && (
          <MobileBottomNav
            navs={navs}
            navGroups={navGroups}
            profilePath={profilePath}
            switchApp={switchApp}
          />
        )}

        <ThemeAmbienceOverlay />
      </VStack>
    </ContextPanel.Root>
  );
};

const ContextPanelRouteCloser = (props: { pathname: string }) => {
  // Props
  const { pathname } = props;

  // Contexts
  const { restore } = useContextPanel();

  // Refs
  const prevPathnameRef = useRef(pathname);

  // Effects — auto-close panel when navigating to another route without interfering with router history
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      restore([]);
    }
  }, [pathname, restore]);

  return null;
};

// -------------------------------------------------------------------------------------

const CommonAppSidebar = (props: CommonAppShellSidebarConfig) => {
  // Props
  const {
    navs,
    navGroups,
    sidebarKey,
    homePath,
    searchModalKey,
    searchQueryKey,
    sidebarFooterExtra,
    profilePath,
    switchApp,
  } = props;

  return (
    <Sidebar.Root
      sidebarKey={sidebarKey}
      expandable
      showExpandToggleButton={false}
      collapsedWidth={56 + 16}
      borderRight={"none"}
      gap={2}
      p={4}
      pr={0}
    >
      <AppSidebarHeader
        navs={navs}
        sidebarKey={sidebarKey}
        homePath={homePath}
        searchModalKey={searchModalKey}
        searchQueryKey={searchQueryKey}
      />

      <AppSidebarBody
        navs={navs}
        navGroups={navGroups}
        sidebarKey={sidebarKey}
      />

      <AppSidebarFooter
        sidebarKey={sidebarKey}
        sidebarFooterExtra={sidebarFooterExtra}
        profilePath={profilePath}
        switchApp={switchApp}
      />
    </Sidebar.Root>
  );
};

const AppSidebarHeader = (props: {
  navs: Record<string, NavItem>;
  sidebarKey: string;
  homePath: string;
  searchModalKey: string;
  searchQueryKey: string;
}) => {
  // Props
  const { navs, sidebarKey, homePath, searchModalKey, searchQueryKey } = props;

  // Stores
  const radii = useThemeRadii();
  const themeColorPalette = useThemeColorPalette();
  const isExpanded = useSidebarStore(
    (s) => s.expandedByKey[sidebarKey] ?? DEFAULT_SIDEBAR_EXPANDED,
  );

  // Hooks
  const navigate = useNavigate();

  // Derived Values
  const shortcutLabel = formatShortcutLabel("K");

  const searchIndex: SearchIndex = Object.entries(navs)
    .filter(([key, item]) => !key.startsWith("cat_") && !item.disabled)
    .map(([id, item]) => ({
      id,
      title: item.title ?? id,
      description: `Navigasi ${item.title ?? id}`,
      keywords: [id, (item.title ?? "").toLowerCase()],
    }));

  return (
    <Sidebar.Header p={0}>
      <VStack gap={2} w={"full"}>
        <NavLink to={homePath as "/"}>
          <NavButton
            justifyContent={"center"}
            w={"full"}
            h={"56px"}
            p={4}
            // bg={`${themeColorPalette}.solid`}
            bg={`radial-gradient(ellipse at 50% 100%, ${tintLight(`${themeColorPalette}.solid`, 15)}, ${resolveColorToken(`${themeColorPalette}.solid`)} 75%)`}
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
          <Box pos={"relative"} zIndex={1} w={"full"}>
            <FocusSearchTrigger
              modalKey={searchModalKey}
              queryKey={searchQueryKey}
              searchIndex={searchIndex}
              enableShortcut={true}
              onResultSelect={(result) => {
                const targetNav = navs[result.id];
                const to = targetNav?.pathname;
                if (!to || to === "." || targetNav?.disabled) return;
                setTimeout(() => {
                  void navigate({
                    to,
                    resetScroll: false,
                  });
                }, 200);
              }}
            >
              <NavButton
                aria-label={t["action.search"]()}
                w={"full"}
                tooltip={
                  !isExpanded
                    ? `${t["action.search"]()} (${shortcutLabel})`
                    : undefined
                }
                tooltipProps={{
                  positioning: { placement: "right" },
                  openDelay: 0,
                }}
              >
                <AppIcon icon={MagnifyingGlassIcon} />

                {isExpanded && t["action.search"]()}

                {isExpanded && (
                  <Kbd ml={"auto"} flexShrink={0} color={"fg.subtle"}>
                    {shortcutLabel}
                  </Kbd>
                )}
              </NavButton>
            </FocusSearchTrigger>
          </Box>
        </Center>
      </VStack>
    </Sidebar.Header>
  );
};

const AppSidebarBody = (props: {
  navs: Record<string, NavItem>;
  navGroups: NavGroup<string>[];
  sidebarKey: string;
}) => {
  // Props
  const { navs, navGroups, sidebarKey } = props;

  // Stores
  const radii = useThemeRadii();
  const isExpanded = useSidebarStore(
    (s) => s.expandedByKey[sidebarKey] ?? DEFAULT_SIDEBAR_EXPANDED,
  );

  // Hooks
  const currentPathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const activeKey = getActiveNavKeyFromGroups(navs, navGroups, currentPathname);

  return (
    <Sidebar.Body showTopBorderOnScroll={false}>
      <VStack
        overflow={"hidden"}
        maxH={"full"}
        w={"full"}
        layerStyle={CONTAINER_LAYER_STYLE}
        bg={CONTAINER_BG}
        rounded={radii.container}
      >
        <VStack
          pos={"relative"}
          zIndex={1}
          gap={1}
          overflowY={"auto"}
          minH={0}
          w={"full"}
          p={2}
          css={MINIMAL_SCROLLBAR_CSS}
        >
          <VNavs
            groups={navGroups}
            navs={navs}
            activeKey={activeKey}
            expanded={isExpanded}
            onNavClick={(key) => {
              const targetNav = navs[key];
              const to = targetNav?.pathname;
              if (!to || to === "." || targetNav?.disabled) return;
              navigate({
                to,
                resetScroll: false,
              });
            }}
          />
        </VStack>
      </VStack>
    </Sidebar.Body>
  );
};

const AppSidebarFooter = (props: {
  sidebarKey: string;
  sidebarFooterExtra?: (isExpanded: boolean) => React.ReactNode;
  profilePath?: string;
  switchApp?: UserProfileSwitchAppConfig;
}) => {
  // Props
  const { sidebarKey, sidebarFooterExtra, profilePath, switchApp } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const toggleExpanded = useSidebarStore((s) => s.toggleExpanded);
  const isExpanded = useSidebarStore(
    (s) => s.expandedByKey[sidebarKey] ?? DEFAULT_SIDEBAR_EXPANDED,
  );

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
        <NavButton
          aria-label={
            isExpanded ? t["action.collapse"]() : t["action.expand"]()
          }
          w={isExpanded ? "full" : "40px"}
          maxW={isExpanded ? undefined : "40px"}
          h={"40px"}
          justifyContent={isExpanded ? "start" : "center"}
          tooltip={!isExpanded ? t["action.expand"]() : undefined}
          tooltipProps={{
            positioning: { placement: "right" },
            openDelay: 0,
          }}
          color={"fg.muted"}
          onClick={() => {
            toggleExpanded(sidebarKey, DEFAULT_SIDEBAR_EXPANDED);
          }}
        >
          <AppIcon
            icon={isExpanded ? CaretDoubleLeftIcon : CaretDoubleRightIcon}
          />

          {isExpanded && t["action.collapse"]()}
        </NavButton>

        <Separator my={1} />

        {sidebarFooterExtra?.(Boolean(isExpanded))}

        {/* <SettingsTrigger modalKey={"settings"}>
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
        </SettingsTrigger> */}

        <UserProfileMenuTrigger profilePath={profilePath} switchApp={switchApp}>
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
        </UserProfileMenuTrigger>
      </VStack>
    </Sidebar.Footer>
  );
};

// -------------------------------------------------------------------------------------

const MobileBottomNav = (props: {
  navs: Record<string, NavItem>;
  navGroups: NavGroup<string>[];
  profilePath?: string;
  switchApp?: UserProfileSwitchAppConfig;
}) => {
  // Props
  const { navs, navGroups, profilePath, switchApp } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const showSnackbarLabels = useShowSnackbarLabels();

  // Hooks
  const { user } = useAuthSession();
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const displayName = user?.name || t["auth.not_signed_in"]();
  const allNavNodes = useMemo<NavNode<string>[]>(() => {
    return navGroups.flatMap((g) => g.items);
  }, [navGroups]);

  const activeKey = getActiveNavKeyFromGroups(navs, navGroups, pathname);

  return (
    <Box
      pos={"absolute"}
      bottom={0}
      left={0}
      right={0}
      zIndex={10}
      pointerEvents={"none"}
    >
      <SnackbarContainer
        pointerEvents={"auto"}
        overflow={"hidden"}
        layerStyle={CONTAINER_LAYER_STYLE}
        bg={CONTAINER_BG}
        css={{ justifyContent: "safe center" }}
        gap={2}
        px={2}
      >
        <Box pos={"relative"} zIndex={1} minW={0} overflow={"hidden"}>
          <HNavs<string>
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
            w={"auto"}
            maxW={"full"}
          />
        </Box>

        <UserProfileMenuTrigger profilePath={profilePath} switchApp={switchApp}>
          <NavButton
            aria-label={displayName || t["app.navs.profile"]()}
            pos={"relative"}
            zIndex={1}
            variant={"ghost"}
            size={"sm"}
            display={"inline-flex"}
            alignItems={"center"}
            justifyContent={"center"}
            h={SNACKBAR_ITEM_HEIGHT}
            p={2}
            minW={showSnackbarLabels ? "68px" : "48px"}
            maxW={"110px"}
            flexShrink={0}
          >
            <VStack
              gap={1}
              align={"center"}
              justify={"center"}
              w={"full"}
              minW={0}
            >
              <Avatar
                name={displayName || "User"}
                size={"2xs"}
                boxSize={5}
                css={{ "--avatar-size": "20px", "--avatar-font-size": "9px" }}
                colorPalette={colorPalette}
                flexShrink={0}
              />

              {showSnackbarLabels && (
                <P
                  lineClamp={1}
                  fontSize={"2xs"}
                  fontWeight={"medium"}
                  color={"fg.muted"}
                  textAlign={"center"}
                  lineHeight={"normal"}
                  pb={"1px"}
                  w={"full"}
                  maxW={"full"}
                >
                  {t["app.navs.profile"]()}
                </P>
              )}
            </VStack>
          </NavButton>
        </UserProfileMenuTrigger>
      </SnackbarContainer>
    </Box>
  );
};
