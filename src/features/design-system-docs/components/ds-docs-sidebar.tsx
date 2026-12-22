// src/features/design-system-docs/components/ds-docs-sidebar.tsx

import { StateNoResult } from "@/design-system/components/feedback/state-no-result/state.no-result";
import { Logo } from "@/design-system/components/branding/logo/logo";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Sidebar } from "@/design-system/components/navigation/sidebar/sidebar";
import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import { Drawer } from "@/design-system/components/overlay/drawer/drawer";
import { P } from "@/design-system/components/typography/p/p";
import { usePersistedState } from "@/design-system/hooks/use-persisted-state";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { DS_NAV_GROUPS_LIST } from "@/features/design-system-docs/constants/ds.nav-groups";
import { DS_NAVS_SSOT } from "@/features/design-system-docs/constants/ds.navs";
import type {
  DsDocsSidebarProps,
  DsNavKey,
} from "@/features/design-system-docs/types/ds-docs-navs.type";
import type { NavItem } from "@/shared/types/nav.type";
import { memo, useMemo } from "react";
import { create } from "zustand";

const useDsDocsSidebarSearchStore = create<{
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}>((set) => ({
  searchQuery: "",
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { minimalScrollbarCss } from "@/design-system/styles/scrollbar.css";
import { APP_CONFIG } from "@/design-system/constants/_meta";

const DEFAULT_SIDEBAR_EXPANDED = true;

export const DsDocsSidebar = memo(function DsDocsSidebar(
  props: DsDocsSidebarProps,
) {
  // Props
  const { activeNavKey, onSelectNav, isMobileDrawer = false } = props;

  // Persisted state with custom key and object { opened: boolean }
  const [sidebarState, setSidebarState] = usePersistedState<{
    opened: boolean;
  }>("sidebar", { opened: DEFAULT_SIDEBAR_EXPANDED });

  const expanded = isMobileDrawer ? true : sidebarState.opened;

  // States
  const { searchQuery, setSearchQuery } = useDsDocsSidebarSearchStore();

  // Derived Values
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return DS_NAV_GROUPS_LIST;
    const query = searchQuery.toLowerCase();

    return DS_NAV_GROUPS_LIST.map((group) => ({
      ...group,
      items: group.items
        .map((item) => {
          if (item.children) {
            const filteredChildren = item.children.filter((child) => {
              const nav = DS_NAVS_SSOT[child.key as keyof typeof DS_NAVS_SSOT];
              return nav?.title?.toLowerCase().includes(query);
            });
            if (filteredChildren.length > 0) {
              return { ...item, children: filteredChildren };
            }
          }
          const nav = DS_NAVS_SSOT[item.key as keyof typeof DS_NAVS_SSOT];
          return nav?.title?.toLowerCase().includes(query) ? item : null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    })).filter((group) => group.items.length > 0);
  }, [searchQuery]);

  return (
    <Sidebar.Root
      {...(isMobileDrawer
        ? { expandable: false, w: "full", borderRight: "none" }
        : {
            expandable: true,
            expanded,
            onExpandedChange: (nextExpanded) => {
              setSidebarState({ opened: nextExpanded });
            },
          })}
      defaultExpanded={DEFAULT_SIDEBAR_EXPANDED}
    >
      <Sidebar.Header>
        <DsDocsSidebarHeader
          expanded={expanded}
          isMobileDrawer={isMobileDrawer}
        />
      </Sidebar.Header>

      <Sidebar.Body>
        <VScrollContainer css={minimalScrollbarCss}>
          {/* Filter Input (Only when expanded) */}
          {expanded && (
            <Box p={3} flexShrink={0} w={"full"}>
              <SearchInput
                size={"sm"}
                placeholder={"Filter components..."}
                value={searchQuery}
                onValueChange={setSearchQuery}
                w={"full"}
                minW={"0"}
              />
            </Box>
          )}

          {/* VNavs or No Result State */}
          {filteredGroups.length === 0 ? (
            <StateNoResult query={searchQuery} minH={"200px"} py={4} />
          ) : (
            <VNavs<DsNavKey>
              expandAll={Boolean(searchQuery.trim())}
              flex={1}
              groups={filteredGroups}
              navs={DS_NAVS_SSOT as unknown as Record<DsNavKey, NavItem>}
              activeKey={activeNavKey}
              expanded={expanded}
              onNavClick={onSelectNav}
              p={3}
            />
          )}
        </VScrollContainer>
      </Sidebar.Body>
    </Sidebar.Root>
  );
});

const DsDocsSidebarHeader = ({
  expanded,
  isMobileDrawer = false,
}: {
  expanded: boolean;
  isMobileDrawer?: boolean;
}) => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <HStack align={"center"} justify={"space-between"} w={"full"}>
      <HStack align={"center"} gap={3}>
        <Logo boxSize={18} ml={1.5} flexShrink={0} />

        <P
          lineClamp={1}
          w={expanded ? "" : 0}
          fontSize={"lg"}
          fontWeight={"semibold"}
          color={`${colorPalette}.fg`}
          mb={"3px"}
        >
          {APP_CONFIG.title}
        </P>
      </HStack>

      {isMobileDrawer ? (
        <Drawer.CloseButton pos={"relative"} top={"auto"} right={"auto"} />
      ) : (
        <P
          lineClamp={1}
          w={expanded ? "" : 0}
          mr={1}
          fontSize={"sm"}
          transition={"200ms"}
          color={"fg.subtle"}
          lineHeight={1}
        >
          v1.0
        </P>
      )}
    </HStack>
  );
};
