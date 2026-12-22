// src/design-system/components/shell/common-app-shell/common-app-shell.tsx

"use client";

import { Logo } from "@/design-system/components/branding/logo/logo";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { AppPageContainer } from "@/design-system/components/layout/page-container/page-container";
import { ThemeAmbienceOverlay } from "@/design-system/components/shell/theme-ambience-overlay/theme-ambience-overlay";
import { Avatar } from "@/design-system/components/media/avatar/avatar";
import { NavLink } from "@/design-system/components/navigation/link/link";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { Sidebar } from "@/design-system/components/navigation/sidebar/sidebar";
import { HNavs } from "@/design-system/components/navigation/h-navs/h-navs";
import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import { SnackbarContainer } from "@/design-system/components/navigation/snackbar/snackbar";
import { getNavKeyFromPathname } from "@/design-system/components/navigation/utils/navs.utils";
import type { CommonAppShellProps } from "@/design-system/components/shell/common-app-shell/common-app-shell.type";
import { P } from "@/design-system/components/typography/p/p";
import { APP_CONFIG } from "@/design-system/constants/_meta";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useSidebarStore } from "@/design-system/stores/sidebar-store";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { UserProfilePopoverTrigger } from "@/features/auth/components/ui/user-profile-popover";
import { ContextPanel } from "@/features/panel/components/ContextPanel";
import {
  APP_NAV_GROUPS_LIST,
  APP_OTHER_NAV_GROUPS_LIST,
  INTERNAL_APP_NAV_GROUPS_LIST,
  INTERNAL_APP_OTHER_NAV_GROUPS_LIST,
} from "@/shared/constants/app.nav-groups";
import {
  APP_NAVS_SSOT,
  INTERNAL_APP_NAVS_SSOT,
} from "@/shared/constants/app.navs";
import { t } from "@/shared/libs/i18n";
import type { AdminAppNavKey, AppNavKey } from "@/shared/types/app-navs.type";
import type { NavGroup, NavItem, NavNode } from "@/shared/types/nav.type";
import { getUserSession } from "@/shared/utils/user/user-session.utils";
import { recordRecentNav } from "@/shared/utils/navigation/recent-nav.utils";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { UserIcon } from "@phosphor-icons/react";
import { useEffect, useMemo } from "react";

// -------------------------------------------------------------------------------------
// Constants
// -------------------------------------------------------------------------------------

const DEFAULT_SIDEBAR_EXPANDED = false;
const SIDEBAR_KEY = "common-app";

// -------------------------------------------------------------------------------------
// CommonAppShell — identical to GisAppShell but without map / splitter
// -------------------------------------------------------------------------------------

export const CommonAppShell = (props: CommonAppShellProps) => {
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
    const userData = getUserSession();
    const role = pathname.startsWith("/internal")
      ? "internal"
      : pathname.startsWith("/mitra")
        ? "mitra"
        : (userData?.role ?? "mitra");
    const navs = (
      role === "internal" ? INTERNAL_APP_NAVS_SSOT : APP_NAVS_SSOT
    ) as Record<string, NavItem>;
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
    <AppPageContainer
      flexDir={isSmallViewport ? "column" : "row"}
      pos={"relative"}
      overflow={"hidden"}
      {...restProps}
    >
      {!isSmallViewport && <CommonAppSidebar />}

      <Box as={"main"} flex={1} minW={0} overflowY={"auto"}>
        {content}
      </Box>

      <ContextPanel />

      {isSmallViewport && <MobileBottomNav />}

      <ThemeAmbienceOverlay />
    </AppPageContainer>
  );
};

// -------------------------------------------------------------------------------------
// Sidebar — identical to GisAppSidebar
// -------------------------------------------------------------------------------------

const CommonAppSidebar = () => {
  return (
    <Sidebar
      expandable={true}
      sidebarKey={SIDEBAR_KEY}
      defaultExpanded={DEFAULT_SIDEBAR_EXPANDED}
      borderColor={"border.subtle"}
    >
      <SidebarHeader />

      <Sidebar.Separator />

      <SidebarBody />

      <Sidebar.Separator />

      <SidebarFooter />
    </Sidebar>
  );
};

const SidebarHeader = () => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const expanded = useSidebarStore(
    (s) => s.expandedByKey[SIDEBAR_KEY] ?? DEFAULT_SIDEBAR_EXPANDED,
  );

  // Derived Values
  const logoPath = "/";

  return (
    <Sidebar.Header>
      <NavLink to={logoPath}>
        <HStack align={"center"} gap={3}>
          <Logo flexShrink={0} boxSize={18} ml={1.5} />

          <P
            lineClamp={1}
            w={expanded ? "" : 0}
            fontWeight={"semibold"}
            color={`${colorPalette}.fg`}
            lineHeight={1.2}
          >
            {APP_CONFIG.title}
          </P>
        </HStack>
      </NavLink>

      <P
        lineClamp={1}
        w={expanded ? "" : 0}
        mr={1}
        fontSize={"sm"}
        transition={"200ms"}
        color={"fg.subtle"}
        lineHeight={1}
      >
        v{APP_CONFIG.version}
      </P>
    </Sidebar.Header>
  );
};

const SidebarBody = () => {
  // Stores
  const expanded = useSidebarStore(
    (s) => s.expandedByKey[SIDEBAR_KEY] ?? DEFAULT_SIDEBAR_EXPANDED,
  );

  // Hooks
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const userData = getUserSession();
  const role = pathname.startsWith("/internal")
    ? "internal"
    : pathname.startsWith("/mitra")
      ? "mitra"
      : (userData?.role ?? "mitra");
  const navs = (role === "internal"
    ? INTERNAL_APP_NAVS_SSOT
    : APP_NAVS_SSOT) as unknown as Record<AdminAppNavKey | AppNavKey, NavItem>;
  const navGroups =
    role === "internal" ? INTERNAL_APP_NAV_GROUPS_LIST : APP_NAV_GROUPS_LIST;
  const activeKey = getNavKeyFromPathname(navs, pathname);

  return (
    <Sidebar.Body>
      <VNavs
        flex={1}
        groups={navGroups}
        navs={navs}
        activeKey={activeKey}
        expanded={expanded}
        onNavClick={(key) => {
          navigate({
            to: navs[key].pathname,
            resetScroll: false,
          });
        }}
        p={3}
      />
    </Sidebar.Body>
  );
};

const SidebarFooter = () => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const expanded = useSidebarStore(
    (s) => s.expandedByKey[SIDEBAR_KEY] ?? DEFAULT_SIDEBAR_EXPANDED,
  );

  // Hooks
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const userData = getUserSession();
  const displayName = userData?.name ?? "";
  const role = pathname.startsWith("/internal")
    ? "internal"
    : pathname.startsWith("/mitra")
      ? "mitra"
      : (userData?.role ?? "mitra");
  const navs = (role === "internal"
    ? INTERNAL_APP_NAVS_SSOT
    : APP_NAVS_SSOT) as unknown as Record<AdminAppNavKey | AppNavKey, NavItem>;
  const otherNavGroups: NavGroup<AdminAppNavKey | AppNavKey>[] =
    role === "internal"
      ? INTERNAL_APP_OTHER_NAV_GROUPS_LIST
      : APP_OTHER_NAV_GROUPS_LIST;
  const activeKey = getNavKeyFromPathname(navs, pathname);

  return (
    <Sidebar.Footer>
      <VNavs
        groups={otherNavGroups}
        navs={navs}
        activeKey={activeKey}
        expanded={expanded}
        navNodeProps={{
          _hover: {
            bg: "bg.subtle",
          },
        }}
        onNavClick={(key) => {
          navigate({
            to: navs[key].pathname,
            resetScroll: false,
          });
        }}
      />

      <UserProfilePopoverTrigger>
        <NavButton
          aria-label={displayName || t["app.navs.profile"]()}
          variant={"ghost"}
          w={expanded ? "full" : undefined}
          h={"40px"}
          pl={"6px"}
          _hover={{
            bg: "bg.subtle",
          }}
        >
          <Avatar
            name={displayName || "User"}
            size={"2xs"}
            colorPalette={colorPalette}
            flexShrink={0}
          />

          {expanded && (
            <VStack>
              <P fontWeight={"medium"} lineClamp={1}>
                {displayName || t["app.navs.profile"]()}
              </P>
            </VStack>
          )}
        </NavButton>
      </UserProfilePopoverTrigger>
    </Sidebar.Footer>
  );
};

// -------------------------------------------------------------------------------------
// Mobile bottom nav — identical to GIS MobileBottomNav
// -------------------------------------------------------------------------------------

const MobileBottomNav = () => {
  // Hooks
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const userData = getUserSession();
  const role = pathname.startsWith("/internal")
    ? "internal"
    : pathname.startsWith("/mitra")
      ? "mitra"
      : (userData?.role ?? "mitra");
  const navs = (role === "internal"
    ? INTERNAL_APP_NAVS_SSOT
    : APP_NAVS_SSOT) as unknown as Record<AdminAppNavKey | AppNavKey, NavItem>;
  const mainGroups = (role === "internal"
    ? INTERNAL_APP_NAV_GROUPS_LIST
    : APP_NAV_GROUPS_LIST) as unknown as NavGroup<AdminAppNavKey | AppNavKey>[];
  const otherGroups = (role === "internal"
    ? INTERNAL_APP_OTHER_NAV_GROUPS_LIST
    : APP_OTHER_NAV_GROUPS_LIST) as unknown as NavGroup<
    AdminAppNavKey | AppNavKey
  >[];

  const allNavNodes = useMemo<NavNode<AdminAppNavKey | AppNavKey>[]>(() => {
    const mainNodes = mainGroups.flatMap((g) => g.items);
    const otherNodes = otherGroups.flatMap((g) => g.items);
    return [...mainNodes, ...otherNodes];
  }, [mainGroups, otherGroups]);

  const activeKey = getNavKeyFromPathname(navs, pathname);

  return (
    <SnackbarContainer pointerEvents={"auto"}>
      <Box flex={1} minW={0} overflow={"hidden"}>
        <HNavs<AdminAppNavKey | AppNavKey>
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
          px={2}
        />
      </Box>

      <UserProfilePopoverTrigger>
        <NavButton
          aria-label={t["app.navs.profile"]()}
          variant={"ghost"}
          size={"sm"}
          h={"auto"}
          p={2}
          mr={3}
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
