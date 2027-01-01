// src/features/auth/components/ui/user-profile-menu.tsx

import { Button } from "@/design-system/components/button/button/button";
import { ColorModeToggleTrigger } from "@/design-system/components/button/color-mode/color-mode";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Switch } from "@/design-system/components/input/switch/switch";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Avatar } from "@/design-system/components/media/avatar/avatar";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Popover } from "@/design-system/components/overlay/popover/popover";
import { P } from "@/design-system/components/typography/p/p";
import { useColorMode } from "@/design-system/hooks/use-color-mode";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { ResetPasswordTrigger } from "@/features/auth/components/ui/reset-password-modal";
import { SignoutTrigger } from "@/features/auth/components/ui/signout-modal";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useSignoutMutation } from "@/features/auth/hooks/use-signout.mutation";
import type {
  UserProfileSwitchAppConfig,
  UserProfileMenuTriggerProps,
} from "@/features/auth/types/user-profile-menu.type";
import { SettingsTrigger } from "@/features/settings/components/settings";
import { t } from "@/shared/libs/i18n";
import {
  ArrowsClockwiseIcon,
  GearFineIcon,
  LockIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

const UserProfileMenuContent = (props: {
  profilePath?: string;
  switchApp?: UserProfileSwitchAppConfig;
  parentModalKey?: string;
  onClose: () => void;
}) => {
  // Props
  const { profilePath, switchApp, parentModalKey, onClose } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const { colorMode } = useColorMode();

  // Hooks
  const navigate = useNavigate();
  const { user } = useAuthSession();
  const signoutMutation = useSignoutMutation();

  // Derived Values
  const isDarkMode = colorMode === "dark";
  const displayName = user?.name || t["auth.not_signed_in"]();
  const displayEmail = user?.email ?? "-";

  const settingsModalKey = parentModalKey
    ? `${parentModalKey}.settings`
    : "settings";
  const resetPasswordModalKey = parentModalKey
    ? `${parentModalKey}.reset-password`
    : "reset-password-modal";
  const signoutModalKey = parentModalKey
    ? `${parentModalKey}.signout`
    : "auth-signout-confirmation";

  // Handlers
  const handleNavigate = (to: string) => {
    if (parentModalKey) {
      // Replace the mobile modal history entry instead of calling history.back()
      // alongside navigate(), which would race and pop the new route right back.
      void navigate({ to, replace: true, resetScroll: false });
      return;
    }
    onClose();
    void navigate({ to, resetScroll: false });
  };

  return (
    <VStack w={"full"}>
      <HStack gap={4} align={"center"} p={4}>
        <Avatar
          name={displayName || displayEmail || "User"}
          size={"lg"}
          colorPalette={colorPalette}
          flexShrink={0}
        />

        <VStack minW={0}>
          <P lineClamp={1} fontWeight={"semibold"}>
            {displayName}
          </P>

          <P lineClamp={1} fontSize={"sm"} color={"fg.muted"}>
            {displayEmail}
          </P>
        </VStack>
      </HStack>

      <Separator mx={3} />

      <VStack gap={1} p={2} w={"full"}>
        {switchApp && (
          <>
            <Button
              w={"full"}
              px={2}
              clicky={false}
              justifyContent={"start"}
              onClick={() => {
                handleNavigate(switchApp.to);
              }}
            >
              <AppIcon icon={ArrowsClockwiseIcon} color={"fg.muted"} />

              {switchApp.label}
            </Button>

            <Separator my={1} mx={1} />
          </>
        )}

        {profilePath && (
          <Button
            w={"full"}
            px={2}
            clicky={false}
            justifyContent={"start"}
            onClick={() => {
              handleNavigate(profilePath);
            }}
          >
            <AppIcon icon={UserIcon} color={"fg.muted"} />

            {"Profil Saya"}
          </Button>
        )}

        <SettingsTrigger modalKey={settingsModalKey}>
          <Button w={"full"} px={2} clicky={false} justifyContent={"start"}>
            <AppIcon icon={GearFineIcon} color={"fg.muted"} />

            {t["common.settings"]()}
          </Button>
        </SettingsTrigger>

        {/* Dark Mode Toggle */}
        <ColorModeToggleTrigger>
          <Button
            justifyContent={"space-between"}
            px={2}

            w={"full"}
            clicky={false}
          >
            <HStack gap={2} align={"center"}>
              <AppIcon
                icon={isDarkMode ? MoonIcon : SunIcon}
                color={"fg.muted"}
              />

              <P>{"Mode Gelap"}</P>
            </HStack>

            <Switch size={"sm"} checked={isDarkMode} pointerEvents={"none"} />
          </Button>
        </ColorModeToggleTrigger>

        <ResetPasswordTrigger
          modalKey={resetPasswordModalKey}
          defaultEmail={user?.email}
        >
          <Button w={"full"} px={2} clicky={false} justifyContent={"start"}>
            <AppIcon icon={LockIcon} color={"fg.muted"} />
            {"Reset Kata Sandi"}
          </Button>
        </ResetPasswordTrigger>

        <Separator my={1} mx={1} />

        {/* Signout Button */}
        <SignoutTrigger modalKey={signoutModalKey} onConfirm={onClose}>
          <Button
            colorPalette={"red"}
            w={"full"}
            px={2}
            clicky={false}
            loading={signoutMutation.isPending}
            justifyContent={"start"}
          >
            <AppIcon icon={SignOutIcon} />
            {"Keluar"}
          </Button>
        </SignoutTrigger>
      </VStack>
    </VStack>
  );
};

export const UserProfileMenuTrigger = (props: UserProfileMenuTriggerProps) => {
  // Props
  const { children, profilePath, switchApp } = props;

  // Hooks
  const isSmallViewport = useIsSmallViewport();
  const signoutMutation = useSignoutMutation();
  const disclosure = usePopDisclosure({ modalKey: "user-profile" });

  // States (desktop Popover)
  const [open, setOpen] = useState(false);

  // Derived Values
  const isPopoverOpen = open && !signoutMutation.isPending;
  const isDrawerOpen = disclosure.isOpen && !signoutMutation.isPending;

  // Handlers
  const handlePopoverOpenChange = (details: { open: boolean }) => {
    setOpen(details.open);
  };

  if (isSmallViewport) {
    return (
      <Modal.Root
        modalKey={disclosure.modalKey}
        opened={isDrawerOpen}
        open={disclosure.open}
        close={disclosure.close}
        size={"xs"}
      >
        <Modal.Trigger>{children}</Modal.Trigger>

        <Modal.Content>
          <Modal.Header>
            <Modal.Title>{t["app.navs.profile"]()}</Modal.Title>
            <Modal.CloseButton />
          </Modal.Header>

          <Modal.Body p={0}>
            <UserProfileMenuContent
              profilePath={profilePath}
              switchApp={switchApp}
              parentModalKey={disclosure.modalKey}
              onClose={disclosure.close}
            />
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>
    );
  }

  return (
    <Popover.Root
      open={isPopoverOpen}
      onOpenChange={handlePopoverOpenChange}
      positioning={{
        placement: "right-end",
        gutter: 12,
      }}
    >
      <Popover.Trigger>{children}</Popover.Trigger>

      <Popover.Content minW={"240px"} zIndex={"dropdown"}>
        <Popover.Body p={0}>
          <UserProfileMenuContent
            profilePath={profilePath}
            switchApp={switchApp}
            onClose={() => setOpen(false)}
          />
        </Popover.Body>
      </Popover.Content>
    </Popover.Root>
  );
};
