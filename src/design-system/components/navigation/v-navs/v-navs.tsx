// src/design-system/components/navigation/v-navs/v-navs.tsx

import { Fragment, useId, useMemo, useState } from "react";

import { Collapsible } from "@/design-system/components/disclosure/collapsible/collapsible";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box, Circle } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import type {
  VNavIconProps,
  VNavNodeProps,
  VNavsProps,
} from "@/design-system/components/navigation/v-navs/v-navs.type";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import {
  filterNavGroupsByPermission,
  findActivePath,
} from "@/design-system/components/navigation/utils/navs.utils";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { CaretDownIcon as ChevronDownIcon } from "@phosphor-icons/react";
import { Center } from "@/design-system/components/layout/center/center";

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
      if (path) return new Set(path);
    }
    return new Set<TNavKey>();
  }, [visibleGroups, activeKey]);

  return (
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
                  <VNavNode
                    key={node.key}
                    node={node}
                    navs={navs}
                    activeKey={activeKey}
                    activePathKeys={activePathKeys}
                    expanded={expanded}
                    expandAll={expandAll}
                    onNavClick={onNavClick}
                    navNodeProps={navNodeProps}
                    showChildrenNodeIcon={showChildrenNodeIcon}
                  />
                ))}
              </VStack>
            </VStack>
          </Fragment>
        );
      })}
    </VStack>
  );
};

const VNavNode = <TNavKey extends string>(props: VNavNodeProps<TNavKey>) => {
  // Props
  const {
    node,
    navs,
    activeKey,
    activePathKeys,
    expanded,
    expandAll = false,
    onNavClick,
    depth = 0,
    isLastChild: _isLastChild = false,
    navNodeProps,
    showChildrenNodeIcon,
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const isSmallViewport = useIsSmallViewport();
  const railTriggerId = useId();

  // Constants
  const nav = navs[node.key];
  const navTitle = nav?.title || (nav?.titleKey ? t[nav.titleKey]() : "");
  const hasChildren = !!node.children?.length;
  const isSubNav = depth > 0;
  const resolvedNavNodeProps = !nav
    ? {}
    : typeof navNodeProps === "function"
      ? navNodeProps(node, nav)
      : (navNodeProps ?? {});

  // Derived Values
  const isActive = activeKey === node.key;
  const isAncestorActive = activePathKeys.has(node.key) && !isActive;
  const activeChildIndex = hasChildren
    ? node.children!.findIndex(
        (child) => child.key === activeKey || activePathKeys.has(child.key),
      )
    : -1;

  // States
  const [isOpen, setIsOpen] = useState(isAncestorActive);
  const [prevIsAncestorActive, setPrevIsAncestorActive] =
    useState(isAncestorActive);
  const opened = expandAll || isOpen;

  // Auto-open when newly became an active ancestor from outside
  if (!prevIsAncestorActive && isAncestorActive) {
    setPrevIsAncestorActive(true);
    setIsOpen(true);
  } else if (prevIsAncestorActive && !isAncestorActive) {
    setPrevIsAncestorActive(false);
  }

  // Rail no children
  if (!expanded && !hasChildren) {
    return (
      <NavButton
        aria-label={navTitle}
        variant={"ghost"}
        justifyContent={"center"}
        w={"40px"}
        maxW={"40px"}
        tooltip={navTitle}
        tooltipProps={{
          positioning: {
            placement: "right",
          },
          openDelay: 0,
        }}
        bg={isActive ? "bg.subtle" : undefined}
        color={isActive ? `${colorPalette}.fg` : undefined}
        _hover={{
          bg: "bg.muted",
          ...resolvedNavNodeProps._hover,
        }}
        {...resolvedNavNodeProps}
        onClick={() => onNavClick?.(node.key)}
      >
        <NavIcon
          expanded={false}
          nav={nav}
          color={isActive ? `${colorPalette}.fg` : "fg.muted"}
        />
      </NavButton>
    );
  }

  // Rail with children
  if (!expanded && hasChildren) {
    return (
      <Menu.Root
        ids={{ trigger: railTriggerId }}
        positioning={{
          placement: "right-start",
          gutter: 8,
        }}
      >
        <Menu.Trigger asChild>
          <NavButton
            aria-label={navTitle}
            variant={"ghost"}
            justifyContent={"center"}
            w={"40px"}
            maxW={"40px"}
            tooltip={navTitle}
            tooltipProps={{
              ids: { trigger: railTriggerId },
              positioning: {
                placement: "right",
              },
              openDelay: 0,
            }}
            color={
              isActive || isAncestorActive ? `${colorPalette}.fg` : undefined
            }
            _hover={{
              bg: "bg.muted",
              ...resolvedNavNodeProps._hover,
            }}
            {...resolvedNavNodeProps}
          >
            <NavIcon
              expanded={false}
              nav={nav}
              color={
                isActive || isAncestorActive ? `${colorPalette}.fg` : "fg.muted"
              }
            />
          </NavButton>
        </Menu.Trigger>

        <Menu.Content minW={"180px"}>
          <Menu.ItemGroup>
            <Menu.ItemGroupLabel
              px={3}
              py={1.5}
              mb={1}
              fontSize={"xs"}
              fontWeight={"semibold"}
              color={"fg.subtle"}
              letterSpacing={"wider"}
            >
              {navTitle}
            </Menu.ItemGroupLabel>

            <VStack gap={1}>
              {node.children!.map((child) => {
                const childNav = navs[child.key];
                const isChildActive = activeKey === child.key;

                return (
                  <Menu.Item
                    key={child.key}
                    value={child.key}
                    onClick={() => onNavClick?.(child.key)}
                    color={isChildActive ? `${colorPalette}.fg` : undefined}
                    bg={isChildActive ? "bg.subtle" : ""}
                  >
                    {childNav.icon && showChildrenNodeIcon && (
                      <AppIcon
                        icon={childNav.icon}
                        color={
                          isChildActive ? `${colorPalette}.fg` : "fg.muted"
                        }
                        weight={"fill"}
                      />
                    )}

                    {childNav.title ||
                      (childNav.titleKey ? t[childNav.titleKey]() : "")}
                  </Menu.Item>
                );
              })}
            </VStack>
          </Menu.ItemGroup>
        </Menu.Content>
      </Menu.Root>
    );
  }

  console.log(!isSubNav || showChildrenNodeIcon);

  // Expanded no children
  if (!hasChildren) {
    return (
      <Box pos={"relative"} w={"full"}>
        <NavButton
          aria-label={navTitle}
          variant={"ghost"}
          w={"full"}
          h={"40px"}
          tooltip={navTitle}
          tooltipProps={{
            positioning: {
              placement: "right",
            },
          }}
          bg={isActive ? "bg.subtle" : "transparent"}
          rounded={isSmallViewport ? 0 : radii.component}
          color={isActive ? `${colorPalette}.fg` : undefined}
          _hover={{
            bg: "bg.muted",
            ...resolvedNavNodeProps._hover,
          }}
          {...resolvedNavNodeProps}
          onClick={() => onNavClick?.(node.key)}
        >
          {(!isSubNav || showChildrenNodeIcon) && (
            <NavIcon
              nav={nav}
              color={isActive ? `${colorPalette}.fg` : "fg.muted"}
            />
          )}

          <P
            fontWeight={"medium"}
            color={isActive ? `${colorPalette}.fg` : undefined}
            lineClamp={1}
            noTooltip={true}
          >
            {navTitle}
          </P>
        </NavButton>
      </Box>
    );
  }

  // Expanded with children
  return (
    <Collapsible.Root
      opened={opened}
      onOpenChange={(e: { open: boolean }) => setIsOpen(e.open)}
      w={"full"}
    >
      <Collapsible.Trigger
        w={"full"}
        _open={{
          bg: "transparent",
        }}
      >
        <NavButton
          aria-expanded={opened}
          size={"md"}
          variant={"ghost"}
          w={"full"}
          h={"40px"}
          tooltip={navTitle}
          tooltipProps={{
            positioning: {
              placement: "right",
            },
          }}
          rounded={isSmallViewport ? 0 : radii.component}
          bg={"transparent"}
          color={
            isActive || isAncestorActive ? `${colorPalette}.fg` : undefined
          }
          _open={{
            bg: "transparent",
          }}
          _expanded={{
            bg: "transparent",
          }}
          _hover={{
            bg: "bg.muted",
            ...resolvedNavNodeProps._hover,
          }}
          {...resolvedNavNodeProps}
        >
          <NavIcon
            nav={nav}
            color={
              isActive || isAncestorActive ? `${colorPalette}.fg` : "fg.muted"
            }
          />

          <P
            fontWeight={isActive || isAncestorActive ? "semibold" : "medium"}
            color={
              isActive || isAncestorActive ? `${colorPalette}.fg` : undefined
            }
            lineClamp={1}
            noTooltip={true}
          >
            {navTitle}
          </P>

          <AppIcon
            icon={ChevronDownIcon}
            size={"sm"}
            ml={"auto"}
            color={
              isActive || isAncestorActive ? `${colorPalette}.fg` : "fg.muted"
            }
            transform={opened ? "rotate(180deg)" : undefined}
            transition={"transform 150ms ease"}
          />
        </NavButton>
      </Collapsible.Trigger>

      <Collapsible.Content>
        <VStack
          pos={"relative"}
          pl={"14px"}
          py={0}
          ml={`calc(18px * ${depth + 1})`}
        >
          {/* Base continuous hierarchy tree SVG */}
          <Box
            as={"svg"}
            pos={"absolute"}
            left={"-1px"}
            top={0}
            w={"15px"}
            h={`${node.children!.length * 40}px`}
            overflow={"visible"}
            pointerEvents={"none"}
            color={"border"}
            zIndex={1}
          >
            {/* Single continuous vertical spine that stops exactly where the last child branch begins */}
            <line
              x1={"0"}
              y1={"0"}
              x2={"0"}
              y2={`${(node.children!.length - 1) * 40 + 12}`}
              stroke={"currentColor"}
              strokeWidth={"1.5"}
            />

            {/* Exact smooth branch curves for each child */}
            {node.children!.map((_, index) => (
              <path
                key={index}
                d={`M 0 ${index * 40 + 12} Q 0 ${index * 40 + 20} 8 ${
                  index * 40 + 20
                } H 15`}
                fill={"none"}
                stroke={"currentColor"}
                strokeWidth={"1.5"}
                strokeLinecap={"round"}
              />
            ))}
          </Box>

          {/* Active continuous path from top with curve into active sub-nav */}
          {activeChildIndex !== -1 && (
            <Box
              as={"svg"}
              pos={"absolute"}
              left={"-1px"}
              top={0}
              w={"15px"}
              h={`${activeChildIndex * 40 + 20}px`}
              overflow={"visible"}
              pointerEvents={"none"}
              color={`${colorPalette}.fg`}
              zIndex={2}
            >
              <path
                d={`M 0 0 V ${activeChildIndex * 40 + 12} Q 0 ${
                  activeChildIndex * 40 + 20
                } 8 ${activeChildIndex * 40 + 20} H 15`}
                fill={"none"}
                stroke={"currentColor"}
                strokeWidth={"1.5"}
                strokeLinecap={"round"}
                style={{
                  transition: "d 200ms cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              />
            </Box>
          )}

          <VStack align={"start"} gap={1} w={"full"} pl={"2px"}>
            {node.children!.map((child, index) => (
              <VNavNode
                key={child.key}
                node={child}
                navs={navs}
                activeKey={activeKey}
                activePathKeys={activePathKeys}
                expanded={expanded}
                onNavClick={onNavClick}
                depth={depth + 1}
                isLastChild={index === node.children!.length - 1}
                showChildrenNodeIcon={showChildrenNodeIcon}
                navNodeProps={navNodeProps}
              />
            ))}
          </VStack>
        </VStack>
      </Collapsible.Content>
    </Collapsible.Root>
  );
};

const NavIcon = (props: VNavIconProps) => {
  // Props
  const { nav, expanded = true, ...restProps } = props;

  if (nav.icon) {
    return (
      <Center flexShrink={0} boxSize={"22px"}>
        <AppIcon
          icon={nav.icon}
          weight={"fill"}
          color={"fg.muted"}
          {...restProps}
        />
      </Center>
    );
  }

  if (expanded) return null;

  const initial = nav.title?.trim().charAt(0).toUpperCase() || "?";

  return (
    <Box
      display={"flex"}
      alignItems={"center"}
      justifyContent={"center"}
      boxSize={4}
      flexShrink={0}
    >
      <P
        fontSize={"xs"}
        fontWeight={"semibold"}
        color={"fg.muted"}
        lineHeight={1}
      >
        {initial}
      </P>
    </Box>
  );
};
