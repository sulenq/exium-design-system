// src/design-system/components/navigation/h-navs/h-navs.group.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import {
  ACTIVE_ICON_WEIGHT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/h-navs/h-navs.constants";
import { useHNavsContext } from "@/design-system/components/navigation/h-navs/h-navs.context";
import type {
  HNavMenuNodeProps,
  HNavModeProps,
} from "@/design-system/components/navigation/h-navs/h-navs.type";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { CaretRightIcon as ChevronRightIcon } from "@phosphor-icons/react";

export const HNavGroup = (props: HNavModeProps) => {
  // Props
  const { node, nav, label, isHighlighted } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <Menu.Root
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
                weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
                color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
              />
            )}

            <P
              lineClamp={1}
              fontSize={"2xs"}
              fontWeight={isHighlighted ? "semibold" : "medium"}
              color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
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

          <VStack gap={1}>
            {node.children!.map((child) => (
              <HNavMenuNode key={child.key} node={child} />
            ))}
          </VStack>
        </Menu.ItemGroup>
      </Menu.Content>
    </Menu.Root>
  );
};

const HNavMenuNode = (props: HNavMenuNodeProps) => {
  // Props
  const { node } = props;

  // Contexts
  const { navs, activeKey, activePathKeys, showChildrenNodeIcon, onNavClick } =
    useHNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values
  const nav = navs[node.key];
  if (!nav) return null;

  const childLabel = nav.title || (nav.titleKey ? t[nav.titleKey]() : "");
  const isChildActive = activeKey === node.key;
  const isAncestorActive = activePathKeys.has(node.key) && !isChildActive;
  const isHighlighted = isChildActive || isAncestorActive;
  const hasChildren = !!node.children?.length;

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
              weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
              color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
            />
          )}

          {childLabel}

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
              <HNavMenuNode key={nestedChild.key} node={nestedChild} />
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
          weight={isChildActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
          color={isChildActive ? `${colorPalette}.fg` : "fg.muted"}
        />
      )}

      {childLabel}
    </Menu.Item>
  );
};

