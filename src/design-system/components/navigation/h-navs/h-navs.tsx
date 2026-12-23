// src/design-system/components/navigation/h-navs/h-navs.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { HScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import type { HNavsProps } from "@/design-system/components/navigation/h-navs/h-navs.type";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import {
  filterNavNodesByPermission,
  findActivePath,
} from "@/design-system/components/navigation/utils/navs.utils";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import type { NavNode } from "@/shared/types/nav.type";
import { useMemo } from "react";

export const HNavs = <TNavKey extends string>(props: HNavsProps<TNavKey>) => {
  // Props
  const {
    navs,
    navKeys,
    items,
    activeKey,
    hasPermission,
    onNavClick,
    ...restProps
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values - Build normalized nodes array
  const nodes = useMemo<NavNode<TNavKey>[]>(() => {
    const raw =
      items && items.length > 0
        ? items
        : navKeys && navKeys.length > 0
          ? navKeys.map((key) => ({ key }))
          : [];
    return filterNavNodesByPermission(raw, navs, hasPermission);
  }, [items, navKeys, navs, hasPermission]);

  const activePathKeys = useMemo(() => {
    if (!activeKey) return new Set<TNavKey>();
    const path = findActivePath(nodes, activeKey);
    return path ? new Set(path) : new Set<TNavKey>();
  }, [nodes, activeKey]);

  return (
    <HScrollContainer
      className={"noScrollbar"}
      align={"center"}
      gap={2}
      w={"full"}
      {...restProps}
    >
      {nodes.map((node) => {
        const nav = navs[node.key];
        if (!nav) return null;

        const hasChildren = !!node.children?.length;
        const isActive = activeKey === node.key;
        const isAncestorActive = activePathKeys.has(node.key);
        const isHighlighted = isActive || isAncestorActive;
        const label = nav.title || (nav.titleKey ? t[nav.titleKey]() : "");

        if (hasChildren) {
          return (
            <Menu.Root
              key={node.key}
              positioning={{
                placement: "top-start",
                gutter: 8,
              }}
            >
              <Menu.Trigger asChild>
                <NavButton
                  colorPalette={isHighlighted ? colorPalette : undefined}
                  size={"sm"}
                  h={"auto"}
                  p={2}
                  flex={1}
                  minW={"68px"}
                  maxW={"110px"}
                  flexShrink={0}
                  justifyContent={"center"}
                >
                  <VStack
                    gap={1}
                    align={"center"}
                    justify={"center"}
                    w={"full"}
                    minW={0}
                  >
                    {nav.icon && (
                      <AppIcon
                        icon={nav.icon}
                        color={
                          isHighlighted
                            ? `${colorPalette}.fg`
                            : "fg.muted"
                        }
                      />
                    )}

                    <P
                      lineClamp={1}
                      fontSize={"2xs"}
                      fontWeight={isHighlighted ? "semibold" : "medium"}
                      color={
                        isHighlighted ? `${colorPalette}.fg` : "fg.muted"
                      }
                      textAlign={"center"}
                      lineHeight={"normal"}
                      pb={"1px"}
                      w={"full"}
                      maxW={"full"}
                    >
                      {label}
                    </P>
                  </VStack>
                </NavButton>
              </Menu.Trigger>

              <Menu.Content minW={"200px"}>
                <Menu.ItemGroup>
                  <Menu.ItemGroupLabel
                    px={3}
                    py={1.5}
                    fontSize={"xs"}
                    fontWeight={"semibold"}
                    color={"fg.muted"}
                    textTransform={"uppercase"}
                    letterSpacing={"wider"}
                  >
                    {label}
                  </Menu.ItemGroupLabel>

                  {node.children!.map((child) => {
                    const childNav = navs[child.key];
                    if (!childNav) return null;
                    const isChildActive = activeKey === child.key;
                    const childLabel =
                      childNav.title ||
                      (childNav.titleKey ? t[childNav.titleKey]() : "");

                    return (
                      <Menu.Item
                        key={child.key}
                        value={child.key}
                        onClick={() => onNavClick?.(child.key)}
                        color={
                          isChildActive ? `${colorPalette}.fg` : undefined
                        }
                      >
                        {childNav.icon && (
                          <AppIcon
                            icon={childNav.icon}
                            color={
                              isChildActive
                                ? `${colorPalette}.fg`
                                : "fg.muted"
                            }
                          />
                        )}

                        {childLabel}
                      </Menu.Item>
                    );
                  })}
                </Menu.ItemGroup>
              </Menu.Content>
            </Menu.Root>
          );
        }

        return (
          <NavButton
            key={node.key}
            colorPalette={isActive ? colorPalette : undefined}
            bg={isActive ? "bg.subtle" : undefined}
            size={"sm"}
            h={"auto"}
            p={2}
            flex={1}
            minW={"68px"}
            maxW={"110px"}
            flexShrink={0}
            justifyContent={"center"}
            onClick={() => onNavClick?.(node.key)}
          >
            <VStack
              gap={1}
              align={"center"}
              justify={"center"}
              w={"full"}
              minW={0}
            >
              {nav.icon && (
                <AppIcon
                  icon={nav.icon}
                  color={isActive ? `${colorPalette}.fg` : "fg.muted"}
                />
              )}

              <P
                lineClamp={1}
                fontSize={"2xs"}
                fontWeight={isActive ? "semibold" : "medium"}
                color={isActive ? `${colorPalette}.fg` : "fg.muted"}
                textAlign={"center"}
                lineHeight={"normal"}
                pb={"1px"}
                w={"full"}
                maxW={"full"}
              >
                {label}
              </P>
            </VStack>
          </NavButton>
        );
      })}
    </HScrollContainer>
  );
};
