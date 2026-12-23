// src/design-system/components/navigation/v-navs/v-navs.rail-group.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import {
  ACTIVE_ICON_WEIGHT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/v-navs/v-navs.constants";
import { useVNavsContext } from "@/design-system/components/navigation/v-navs/v-navs.context";
import { NavIcon } from "@/design-system/components/navigation/v-navs/v-navs.icon";
import type {
  RailMenuNodeProps,
  VNavModeProps,
} from "@/design-system/components/navigation/v-navs/v-navs.type";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { CaretRightIcon as ChevronRightIcon } from "@phosphor-icons/react";
import { useId } from "react";

export const VNavRailGroup = (props: VNavModeProps) => {
  // Props
  const {
    node,
    nav,
    navTitle,
    isActive,
    isAncestorActive,
    resolvedNavNodeProps,
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Hooks
  const railTriggerId = useId();

  // Derived Values
  const isHighlighted = isActive || isAncestorActive;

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
          color={isHighlighted ? `${colorPalette}.fg` : undefined}
          _hover={{
            bg: "bg.muted",
            ...resolvedNavNodeProps._hover,
          }}
          {...resolvedNavNodeProps}
        >
          <NavIcon
            expanded={false}
            nav={nav}
            weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
            color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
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
            {node.children!.map((child) => (
              <RailMenuNode key={child.key} node={child} />
            ))}
          </VStack>
        </Menu.ItemGroup>
      </Menu.Content>
    </Menu.Root>
  );
};

const RailMenuNode = (props: RailMenuNodeProps) => {
  // Props
  const { node } = props;

  // Contexts
  const { navs, activeKey, activePathKeys, showChildrenNodeIcon, onNavClick } =
    useVNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values
  const nav = navs[node.key];
  const label = nav?.title || (nav?.titleKey ? t[nav.titleKey]() : "");
  const isChildActive = activeKey === node.key;
  const isAncestorActive = activePathKeys.has(node.key) && !isChildActive;
  const isHighlighted = isChildActive || isAncestorActive;
  const hasChildren = !!node.children?.length;

  if (!nav) return null;

  if (hasChildren) {
    return (
      <Menu.Root
        positioning={{
          placement: "right-start",
          gutter: 8,
        }}
      >
        <Menu.TriggerItem
          color={isHighlighted ? `${colorPalette}.fg` : undefined}
          bg={isChildActive ? "bg.subtle" : ""}
        >
          {nav.icon && showChildrenNodeIcon && (
            <AppIcon
              icon={nav.icon}
              color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
              weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
            />
          )}

          {label}

          <AppIcon
            icon={ChevronRightIcon}
            size={"sm"}
            ml={"auto"}
            color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
          />
        </Menu.TriggerItem>

        <Menu.Content minW={"180px"}>
          <VStack gap={1}>
            {node.children!.map((nestedChild) => (
              <RailMenuNode key={nestedChild.key} node={nestedChild} />
            ))}
          </VStack>
        </Menu.Content>
      </Menu.Root>
    );
  }

  return (
    <Menu.Item
      value={node.key}
      onClick={() => onNavClick?.(node.key)}
      color={isChildActive ? `${colorPalette}.fg` : undefined}
      bg={isChildActive ? "bg.subtle" : ""}
    >
      {nav.icon && showChildrenNodeIcon && (
        <AppIcon
          icon={nav.icon}
          color={isChildActive ? `${colorPalette}.fg` : "fg.muted"}
          weight={isChildActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
        />
      )}

      {label}
    </Menu.Item>
  );
};

