// src/design-system/components/navigation/v-navs/v-navs.expanded-group.tsx

import { Collapsible } from "@/design-system/components/disclosure/collapsible/collapsible";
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
import { VNavNode } from "@/design-system/components/navigation/v-navs/v-navs.node";
import type { VNavModeProps } from "@/design-system/components/navigation/v-navs/v-navs.type";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { CaretDownIcon as ChevronDownIcon } from "@phosphor-icons/react";
import { useState } from "react";

export const VNavExpandedGroup = (props: VNavModeProps) => {
  // Props
  const {
    node,
    nav,
    navTitle,
    isActive,
    isAncestorActive,
    isSubNav,
    depth,
    resolvedNavNodeProps,
  } = props;

  // Contexts
  const { activeKey, activePathKeys, expandAll, showChildrenNodeIcon } =
    useVNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const isSmallViewport = useIsSmallViewport();

  // Derived Values
  const isDisabled = Boolean(nav.disabled || resolvedNavNodeProps.disabled);
  const tooltipLabel =
    isDisabled && nav.flag ? `${navTitle} (${nav.flag.label})` : navTitle;
  const isHighlighted = isActive || isAncestorActive;
  const activeChildIndex = node.children!.findIndex(
    (child) => child.key === activeKey || activePathKeys.has(child.key),
  );

  // States
  const [isOpen, setIsOpen] = useState(isAncestorActive);
  const [prevIsAncestorActive, setPrevIsAncestorActive] =
    useState(isAncestorActive);
  const opened = !isDisabled && (expandAll || isOpen);

  // Auto-open when newly became an active ancestor from outside
  if (!prevIsAncestorActive && isAncestorActive) {
    setPrevIsAncestorActive(true);
    setIsOpen(true);
  } else if (prevIsAncestorActive && !isAncestorActive) {
    setPrevIsAncestorActive(false);
  }

  return (
    <Collapsible.Root
      opened={opened}
      disabled={isDisabled}
      onOpenChange={(e: { open: boolean }) => {
        if (isDisabled) return;
        setIsOpen(e.open);
      }}
      w={"full"}
    >
      <Box pos={"relative"} w={"full"}>
        <NavFlagBadge flag={nav.flag} />

        <Collapsible.Trigger
          w={"full"}
          disabled={isDisabled}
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
            tooltip={tooltipLabel}
            tooltipProps={{
              positioning: {
                placement: "right",
              },
            }}
            rounded={isSmallViewport ? 0 : radii.component}
            bg={"transparent"}
            color={isHighlighted ? `${colorPalette}.fg` : undefined}
            _open={{
              bg: "transparent",
            }}
            _expanded={{
              bg: "transparent",
            }}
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
            {(!isSubNav || showChildrenNodeIcon) && (
              <NavIcon
                nav={nav}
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
              {navTitle}
            </P>

            <AppIcon
              icon={ChevronDownIcon}
              size={"sm"}
              ml={"auto"}
              color={isHighlighted ? `${colorPalette}.fg` : "fg.muted"}
              transform={opened ? "rotate(180deg)" : undefined}
              transition={"transform 150ms ease"}
            />
          </NavButton>
        </Collapsible.Trigger>
      </Box>

      <Collapsible.Content>
        <VStack align={"stretch"} gap={1} w={"full"} pl={"34px"}>
          {node.children!.map((child, index) => {
            const isLast = index === node.children!.length - 1;
            const isRowOnActivePath =
              activeChildIndex !== -1 && index <= activeChildIndex;
            const isRowActiveCurve =
              activeChildIndex !== -1 && index === activeChildIndex;
            const topColor = isRowOnActivePath
              ? `${colorPalette}.fg`
              : "border";
            const spineColor =
              isRowOnActivePath && !isRowActiveCurve
                ? `${colorPalette}.fg`
                : "border";
            const curveColor = isRowActiveCurve
              ? `${colorPalette}.fg`
              : "border";

            return (
              <Box key={child.key} pos={"relative"} w={"full"}>
                {/* Upper vertical connector bridging gap={1} (4px) into this row's branch */}
                <Box
                  pos={"absolute"}
                  left={"-16px"}
                  top={index === 0 ? "0px" : "-4px"}
                  w={"1.5px"}
                  h={index === 0 ? "12px" : "16px"}
                  bg={topColor}
                  pointerEvents={"none"}
                  zIndex={isRowOnActivePath ? 2 : 1}
                />

                {/* Lower vertical spine stretching automatically across nested expanded children */}
                {!isLast && (
                  <Box
                    pos={"absolute"}
                    left={"-16px"}
                    top={"12px"}
                    bottom={"-4px"}
                    w={"1.5px"}
                    bg={spineColor}
                    pointerEvents={"none"}
                    zIndex={isRowOnActivePath && !isRowActiveCurve ? 2 : 1}
                  />
                )}

                {/* Curved L-branch aligned to the vertical center (20px) of the 40px NavButton */}
                <Box
                  as={"svg"}
                  pos={"absolute"}
                  left={"-16px"}
                  top={"12px"}
                  w={"15px"}
                  h={"9px"}
                  overflow={"visible"}
                  pointerEvents={"none"}
                  color={curveColor}
                  zIndex={isRowActiveCurve ? 2 : 1}
                >
                  <path
                    d={"M 0.75 0 Q 0.75 8 8 8 H 15"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"1.5"}
                    strokeLinecap={"round"}
                  />
                </Box>

                <VNavNode node={child} depth={depth + 1} />
              </Box>
            );
          })}
        </VStack>
      </Collapsible.Content>
    </Collapsible.Root>
  );
};
