// src/design-system/components/navigation/sidebar/sidebar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import type {
  SidebarBodyProps,
  SidebarContextValue,
  SidebarFooterProps,
  SidebarHeaderProps,
  SidebarRootProps,
  SidebarSeparatorProps,
  SidebarExpandToggleButtonProps,
} from "@/design-system/components/navigation/sidebar/sidebar.type";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { useSidebarStore } from "@/design-system/stores/sidebar-store";
import { t } from "@/shared/libs/i18n";
import {
  IconChevronCompactLeft,
  IconChevronCompactRight,
} from "@tabler/icons-react";
import React, { createContext, useContext } from "react";

export const SIDEBAR_COLLAPSED_W = 64;
export const SIDEBAR_EXPANDED_W = 240;

const SidebarContext = createContext<SidebarContextValue | null>(null);

export const useSidebarContext = () => {
  const context = useContext(SidebarContext);
  return context;
};

export const SidebarRoot = (props: SidebarRootProps) => {
  // Props
  const {
    children,
    expandable = false,
    collapsedWidth = SIDEBAR_COLLAPSED_W,
    expandedWidth = SIDEBAR_EXPANDED_W,
    defaultExpanded = false,
    expanded: controlledExpanded,
    onExpandedChange,
    showExpandToggleButton = true,
    ...restProps
  } = props;

  const sidebarKey = props.sidebarKey;

  // Stores
  const storedExpanded = useSidebarStore(
    (s) =>
      (sidebarKey ? s.expandedByKey[sidebarKey] : undefined) ?? defaultExpanded,
  );
  const toggleExpandedStore = useSidebarStore((s) => s.toggleExpanded);

  // Derived Values
  const isExpanded =
    controlledExpanded !== undefined
      ? controlledExpanded
      : expandable
        ? storedExpanded
        : defaultExpanded;
  const currentWidth = isExpanded ? expandedWidth : collapsedWidth;

  // Handlers
  const handleToggle = () => {
    if (sidebarKey) {
      toggleExpandedStore(sidebarKey, defaultExpanded);
    }
    onExpandedChange?.(!isExpanded);
  };

  // Context Value
  const contextValue: SidebarContextValue = {
    expanded: isExpanded,
    sidebarKey,
    defaultExpanded,
    toggleExpanded: handleToggle,
  };

  return (
    <SidebarContext.Provider value={contextValue}>
      <Box
        className={"group"}
        flexShrink={0}
        pos={"relative"}
        zIndex={10}
        w={`${currentWidth}px`}
        h={"full"}
        transition={"width 200ms ease"}
      >
        <VStack
          overflowY={"auto"}
          overflowX={"clip"}
          h={"full"}
          // bg={"bg.body"}
          borderRight={restProps.borderRight ?? "1px solid"}
          borderColor={restProps.borderColor ?? "border.subtle"}
          align={"start"}
          gap={0}
          {...restProps}
        >
          {children}
        </VStack>

        {expandable && showExpandToggleButton && (
          <SidebarExpandToggleButton
            sidebarKey={sidebarKey}
            defaultExpanded={defaultExpanded}
            onToggle={onExpandedChange}
          />
        )}
      </Box>
    </SidebarContext.Provider>
  );
};

export const SidebarHeader = (props: SidebarHeaderProps) => {
  // Props
  const { children, ...restProps } = props;

  return (
    <HStack
      align={"center"}
      justify={"space-between"}
      minH={"headerH"}
      p={4}
      w={"full"}
      flexShrink={0}
      {...restProps}
    >
      {children}
    </HStack>
  );
};

export const SidebarBody = (props: SidebarBodyProps) => {
  // Props
  const { children, ...restProps } = props;

  return (
    <VScrollContainer
      flex={1}
      align={"start"}
      minH={0}
      transition={"none"}
      {...restProps}
    >
      {children}
    </VScrollContainer>
  );
};

export const SidebarFooter = (props: SidebarFooterProps) => {
  // Props
  const { children, ...restProps } = props;

  return (
    <VStack
      flexShrink={0}
      align={"start"}
      gap={1}
      w={"full"}
      p={3}
      {...restProps}
    >
      {children}
    </VStack>
  );
};

export const SidebarSeparator = (props: SidebarSeparatorProps) => {
  // Props
  const { mx = 2, ...restProps } = props;

  return (
    <Center w={"full"} px={mx}>
      <Separator flexShrink={0} {...restProps} />
    </Center>
  );
};

export const SidebarExpandToggleButton = (
  props: SidebarExpandToggleButtonProps,
) => {
  // Props
  const {
    sidebarKey: propSidebarKey,
    defaultExpanded: propDefaultExpanded,
    onToggle,
  } = props;

  // Context
  const context = useSidebarContext();

  const sidebarKey = propSidebarKey ?? context?.sidebarKey;
  const defaultExpanded =
    propDefaultExpanded ?? context?.defaultExpanded ?? false;

  // Stores
  const storedExpanded = useSidebarStore(
    (s) =>
      (sidebarKey ? s.expandedByKey[sidebarKey] : undefined) ?? defaultExpanded,
  );
  const toggleExpanded = useSidebarStore((s) => s.toggleExpanded);

  // Derived Values
  const isExpanded = context ? context.expanded : storedExpanded;

  // Handlers
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (context) {
      context.toggleExpanded();
    } else if (sidebarKey) {
      toggleExpanded(sidebarKey, defaultExpanded);
      onToggle?.(!isExpanded);
    }
  };

  return (
    <Tooltip
      content={isExpanded ? t["action.collapse"]() : t["action.expand"]()}
      positioning={{
        placement: "right",
      }}
    >
      <Center
        h={"full"}
        w={"16px"}
        pos={"absolute"}
        right={"-8px"}
        top={0}
        zIndex={99}
        opacity={0}
        cursor={"pointer"}
        _groupHover={{ opacity: 1 }}
        transition={"150ms"}
        onClick={handleToggle}
      >
        <IconButton
          aria-label={
            isExpanded ? t["action.collapse"]() : t["action.expand"]()
          }
          variant={"blend"}
          size={"2xs"}
          minW={"16px"}
          w={"16px"}
          h={"80px"}
          color={"fg.muted"}
          rounded={"full"}
          border={"1px solid"}
          borderColor={"border.subtle"}
          pointerEvents={"none"}
        >
          <AppIcon
            icon={isExpanded ? IconChevronCompactLeft : IconChevronCompactRight}
            size={"sm"}
          />
        </IconButton>
      </Center>
    </Tooltip>
  );
};

export const Sidebar = Object.assign(SidebarRoot, {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Body: SidebarBody,
  Footer: SidebarFooter,
  Separator: SidebarSeparator,
  Toggle: SidebarExpandToggleButton,
});
