// src/design-system/components/overlay/menu/menu.tsx

import { Box } from "@/design-system/components/layout/box/box";
import type {
  MenuContentProps,
  MenuContextTriggerProps,
  MenuItemProps,
  MenuRootProps,
  MenuTriggerProps,
} from "@/design-system/components/overlay/menu/menu.type";
import { Portal } from "@/design-system/components/utilities/portal/portal";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { Menu as ChakraMenu } from "@chakra-ui/react";
import { forwardRef } from "react";

const MenuRoot = (props: MenuRootProps) => {
  const { positioning, ...restProps } = props;

  return (
    <ChakraMenu.Root
      positioning={{ hideWhenDetached: true, ...positioning }}
      {...restProps}
    />
  );
};

const MenuTrigger = forwardRef<HTMLButtonElement, MenuTriggerProps>(
  function MenuTrigger(props, ref) {
    return <ChakraMenu.Trigger ref={ref} asChild {...props} />;
  },
);

const MenuContextTrigger = (props: MenuContextTriggerProps) => {
  return <ChakraMenu.ContextTrigger asChild {...props} />;
};

const MenuContent = (props: MenuContentProps) => {
  // Props
  const { portalled = true, portalRef, positionerProps, ...restProps } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  return (
    <Portal disabled={!portalled} container={portalRef}>
      <ChakraMenu.Positioner zIndex={"popover"} {...positionerProps}>
        <ChakraMenu.Content
          display={"flex"}
          flexDir={"column"}
          gap={1}
          p={1}
          bg={"bg.body"}
          rounded={radii.container}
          border={"1px solid"}
          borderColor={"border.subtle"}
          shadow={"sm"}
          _open={{
            animationName: "scale-up",
            animationDuration: "moderate",
          }}
          _closed={{
            animationName: "scale-down",
            animationDuration: "moderate",
          }}
          {...restProps}
        />
      </ChakraMenu.Positioner>
    </Portal>
  );
};

const MenuItem = (props: MenuItemProps) => {
  // Props
  const { disabled, ...restProps } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  return (
    <Box cursor={disabled ? "not-allowed" : undefined}>
      <ChakraMenu.Item
        disabled={disabled}
        minH={"36px"}
        px={3}
        py={1.5}
        rounded={radii.component}
        fontSize={"md"}
        cursor={"pointer"}
        pointerEvents={disabled ? "none" : "auto"}
        userSelect={"none"}
        transition={"200ms"}
        _hover={{
          bg: "bg.subtle",
        }}
        {...restProps}
      />
    </Box>
  );
};

const MenuTriggerItem = (props: ChakraMenu.TriggerItemProps) => {
  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  return (
    <ChakraMenu.TriggerItem
      minH={"36px"}
      px={3}
      py={1.5}
      rounded={radii.component}
      fontSize={"md"}
      cursor={"pointer"}
      userSelect={"none"}
      transition={"200ms"}
      _hover={{
        bg: "bg.subtle",
      }}
      {...props}
    />
  );
};

const MenuItemGroup = (props: ChakraMenu.ItemGroupProps) => {
  return <ChakraMenu.ItemGroup {...props} />;
};

const MenuItemGroupLabel = (props: ChakraMenu.ItemGroupLabelProps) => {
  return <ChakraMenu.ItemGroupLabel px={3} py={1.5} {...props} />;
};

export const Menu = {
  Root: MenuRoot,
  Trigger: MenuTrigger,
  TriggerItem: MenuTriggerItem,
  ContextTrigger: MenuContextTrigger,
  Content: MenuContent,
  Item: MenuItem,
  ItemGroup: MenuItemGroup,
  ItemGroupLabel: MenuItemGroupLabel,
};
