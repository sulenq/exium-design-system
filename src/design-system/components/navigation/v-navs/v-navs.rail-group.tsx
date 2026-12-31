// src/design-system/components/navigation/v-navs/v-navs.rail-group.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { NavFlagBadge } from "@/design-system/components/navigation/nav/nav-flag-badge";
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
import { Badge } from "@/design-system/components/typography/badge/badge";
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
  const isDisabled = Boolean(nav.disabled || resolvedNavNodeProps.disabled);
  const tooltipLabel =
    isDisabled && nav.flag ? `${navTitle} (${nav.flag.label})` : navTitle;
  const isHighlighted = isActive || isAncestorActive;

  return (
    <Menu.Root
      ids={{ trigger: railTriggerId }}
      open={isDisabled ? false : undefined}
      positioning={{
        placement: "right-start",
        gutter: 8,
      }}
    >
      <Box pos={"relative"} w={"40px"}>
        <NavFlagBadge flag={nav.flag} />

        <Menu.Trigger asChild disabled={isDisabled}>
          <NavButton
            aria-label={navTitle}
            variant={"ghost"}
            justifyContent={"center"}
            w={"40px"}
            maxW={"40px"}
            tooltip={tooltipLabel}
            tooltipProps={{
              ids: { trigger: railTriggerId },
              positioning: {
                placement: "right",
              },
              openDelay: 0,
            }}
            color={isHighlighted ? `${colorPalette}.fg` : undefined}
            _hover={
              isDisabled
                ? undefined
                : {
                    bg: "bg.muted",
                    ...resolvedNavNodeProps._hover,
                  }
            }
            {...resolvedNavNodeProps}
            disabled={isDisabled}
          >
            <NavIcon
              expanded={false}
              nav={nav}
              weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
              color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
            />
          </NavButton>
        </Menu.Trigger>
      </Box>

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

  const isChildDisabled = Boolean(nav.disabled);

  if (hasChildren) {
    return (
      <Menu.Root
        open={isChildDisabled ? false : undefined}
        positioning={{
          placement: "right-start",
          gutter: 8,
        }}
      >
        <Menu.TriggerItem
          aria-disabled={isChildDisabled || undefined}
          opacity={isChildDisabled ? 0.5 : undefined}
          cursor={isChildDisabled ? "not-allowed" : undefined}
          pointerEvents={isChildDisabled ? "none" : undefined}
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
      disabled={isChildDisabled}
      onClick={isChildDisabled ? undefined : () => onNavClick?.(node.key)}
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

      {nav.flag && (
        <Badge
          variant={"subtle"}
          colorPalette={
            nav.flag.colorPalette === "themeColorPalette"
              ? colorPalette
              : (nav.flag.colorPalette ?? "neutral")
          }
          ml={"auto"}
        >
          {nav.flag.label}
        </Badge>
      )}
    </Menu.Item>
  );
};
