// src/design-system/components/navigation/h-navs/h-navs.group.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import {
  ACTIVE_ICON_WEIGHT,
  ACTIVE_NAV_VARIANT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/h-navs/h-navs.constants";
import { useHNavsContext } from "@/design-system/components/navigation/h-navs/h-navs.context";
import type {
  HNavMenuNodeProps,
  HNavModeProps,
} from "@/design-system/components/navigation/h-navs/h-navs.type";
import { NavStackedIcon } from "@/design-system/components/navigation/nav/nav-stacked-icon";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { SNACKBAR_ITEM_HEIGHT } from "@/design-system/components/navigation/snackbar/snackbar";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { P } from "@/design-system/components/typography/p/p";
import { useShowSnackbarLabels } from "@/design-system/stores/layout-store";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { CaretRightIcon as ChevronRightIcon } from "@phosphor-icons/react";

export const HNavGroup = (props: HNavModeProps) => {
  // Props
  const { node, nav, label, isHighlighted } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const showLabels = useShowSnackbarLabels();

  // Hooks
  const modalKey = `h-nav-${node.key}`;
  const disclosure = usePopDisclosure({ modalKey });

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"xs"}
    >
      <Modal.Trigger>
        <NavButton
          aria-label={label}
          variant={isHighlighted ? ACTIVE_NAV_VARIANT : "ghost"}
          size={"sm"}
          h={SNACKBAR_ITEM_HEIGHT}
          p={2}
          flex={1}
          minW={showLabels ? "68px" : "48px"}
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
              <NavStackedIcon
                icon={nav.icon}
                active={isHighlighted}
                weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
                color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
              />
            )}

            {showLabels && (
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
            )}
          </VStack>
        </NavButton>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{label}</Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body p={2}>
          <VStack gap={1} w={"full"}>
            {node.children!.map((child) => (
              <HNavMenuNode
                key={child.key}
                node={child}
                parentModalKey={disclosure.modalKey}
                onLeafSelect={disclosure.close}
              />
            ))}
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};

const HNavMenuNode = (props: HNavMenuNodeProps) => {
  // Props
  const { node, parentModalKey, onLeafSelect } = props;

  // Contexts
  const { navs, activeKey, activePathKeys, showChildrenNodeIcon, onNavClick } =
    useHNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Hooks
  const childModalKey = `${parentModalKey}.${node.key}`;
  const disclosure = usePopDisclosure({ modalKey: childModalKey });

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
      <Modal.Root
        modalKey={disclosure.modalKey}
        opened={disclosure.isOpen}
        open={disclosure.open}
        close={disclosure.close}
        size={"xs"}
      >
        <Modal.Trigger>
          <NavButton
            variant={"ghost"}
            w={"full"}
            h={"40px"}
            px={3}
            color={isHighlighted ? `${colorPalette}.fg` : undefined}
            bg={isChildActive ? "bg.subtle" : undefined}
          >
            {nav.icon && showChildrenNodeIcon && (
              <NavStackedIcon
                icon={nav.icon}
                active={isHighlighted}
                weight={isHighlighted ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
                color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
              />
            )}

            <P
              fontWeight={isHighlighted ? "semibold" : "medium"}
              color={isHighlighted ? `${colorPalette}.fg` : undefined}
              lineClamp={1}
              noTooltip={true}
            >
              {childLabel}
            </P>

            <AppIcon
              icon={ChevronRightIcon}
              size={"sm"}
              ml={"auto"}
              color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
            />
          </NavButton>
        </Modal.Trigger>

        <Modal.Content>
          <Modal.Header>
            <Modal.Title>{childLabel}</Modal.Title>
            <Modal.CloseButton />
          </Modal.Header>

          <Modal.Body p={2}>
            <VStack gap={1} w={"full"}>
              {node.children!.map((nestedChild) => (
                <HNavMenuNode
                  key={nestedChild.key}
                  node={nestedChild}
                  parentModalKey={disclosure.modalKey}
                  onLeafSelect={onLeafSelect}
                />
              ))}
            </VStack>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>
    );
  }

  return (
    <NavButton
      variant={"ghost"}
      w={"full"}
      h={"40px"}
      px={3}
      color={isChildActive ? `${colorPalette}.fg` : undefined}
      bg={isChildActive ? "bg.subtle" : undefined}
      onClick={() => {
        onNavClick?.(node.key);
        onLeafSelect();
      }}
    >
      {nav.icon && showChildrenNodeIcon && (
        <NavStackedIcon
          icon={nav.icon}
          active={isChildActive}
          weight={isChildActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
          color={isChildActive ? `${colorPalette}.fg` : "fg.muted"}
        />
      )}

      <P
        fontWeight={isChildActive ? "semibold" : "medium"}
        color={isChildActive ? `${colorPalette}.fg` : undefined}
        lineClamp={1}
        noTooltip={true}
      >
        {childLabel}
      </P>
    </NavButton>
  );
};
