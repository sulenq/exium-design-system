// src/design-system/components/navigation/v-navs/v-navs.tsx

import { Circle } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import {
  filterNavGroupsByPermission,
  findActivePath,
} from "@/design-system/components/navigation/utils/navs.utils";
import { VNavsContext } from "@/design-system/components/navigation/v-navs/v-navs.context";
import { VNavNode } from "@/design-system/components/navigation/v-navs/v-navs.node";
import type {
  VNavsContextValue,
  VNavsProps,
} from "@/design-system/components/navigation/v-navs/v-navs.type";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { t } from "@/shared/libs/i18n";
import type { NavItem } from "@/shared/types/nav.type";
import { Fragment, useMemo } from "react";

export const VNavs = <TNavKey extends string>(props: VNavsProps<TNavKey>) => {
  // Props
  const {
    groups,
    navs,
    activeKey,
    expanded = true,
    expandAll = false,
    hasPermission,
    onNavClick,
    navNodeProps,
    showChildrenNodeIcon = false,
    ...restProps
  } = props;

  // Hooks
  const isSmallViewport = useIsSmallViewport();

  // Derived Values — filter by permission, then compute ancestor path once.
  const visibleGroups = useMemo(
    () => filterNavGroupsByPermission(groups, navs, hasPermission),
    [groups, navs, hasPermission],
  );

  const activePathKeys = useMemo(() => {
    for (const group of visibleGroups) {
      const path = findActivePath(group.items, activeKey);
      if (path) return new Set<string>(path);
    }
    return new Set<string>();
  }, [visibleGroups, activeKey]);

  const contextValue = useMemo<VNavsContextValue>(
    () => ({
      navs: navs as Record<string, NavItem>,
      activeKey,
      activePathKeys,
      expanded,
      expandAll,
      showChildrenNodeIcon,
      onNavClick: onNavClick as ((key: string) => void) | undefined,
      navNodeProps: navNodeProps as VNavsContextValue["navNodeProps"],
    }),
    [
      navs,
      activeKey,
      activePathKeys,
      expanded,
      expandAll,
      showChildrenNodeIcon,
      onNavClick,
      navNodeProps,
    ],
  );

  return (
    <VNavsContext.Provider value={contextValue}>
      <VStack align={"start"} w={"full"} {...restProps}>
        {visibleGroups.map((group, groupIndex) => {
          const isFirstGroup = groupIndex === 0;
          const groupTitle =
            group.title || (group.titleKey ? t[group.titleKey]() : null);

          return (
            <Fragment key={groupIndex}>
              {!isFirstGroup && !isSmallViewport && <Separator my={3} />}

              <VStack align={"start"} overflow={"clip"} w={"full"}>
                {groupTitle && (
                  <HStack w={"full"} h={"24px"} px={2} mx={"auto"} mb={2}>
                    {expanded ? (
                      <P fontSize={"sm"} color={"fg.subtle"} lineClamp={1}>
                        {groupTitle}
                      </P>
                    ) : (
                      <Tooltip
                        content={groupTitle}
                        positioning={{
                          placement: "right",
                          offset: {
                            mainAxis: 18,
                          },
                        }}
                      >
                        <Center w={"20px"} h={"20px"} ml={"2px"}>
                          <Circle
                            w={"4px"}
                            h={"4px"}
                            bg={"fg.muted"}
                            opacity={0.6}
                          />
                        </Center>
                      </Tooltip>
                    )}
                  </HStack>
                )}

                <VStack align={"start"} gap={1} w={"full"}>
                  {group.items.map((node) => (
                    <VNavNode key={node.key} node={node} />
                  ))}
                </VStack>
              </VStack>
            </Fragment>
          );
        })}
      </VStack>
    </VNavsContext.Provider>
  );
};
