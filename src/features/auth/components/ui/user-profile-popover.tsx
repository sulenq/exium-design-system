// src/features/auth/components/ui/user-profile-popover.tsx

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
import { Popover } from "@/design-system/components/overlay/popover/popover";
import { P } from "@/design-system/components/typography/p/p";
import { useColorMode } from "@/design-system/hooks/use-color-mode";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { ResetPasswordTrigger } from "@/features/auth/components/ui/reset-password-modal";
import { SignoutTrigger } from "@/features/auth/components/ui/signout-modal";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useSignoutMutation } from "@/features/auth/hooks/use-signout.mutation";
import type { UserProfilePopoverTriggerProps } from "@/features/auth/types/user-profile-popover.type";
import { UserRoleBadge } from "@/features/shared/components/user-role.badge";
import { t } from "@/shared/libs/i18n";
import {
  LockIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
} from "@phosphor-icons/react";
import { useState } from "react";

export const UserProfilePopoverTrigger = (
  props: UserProfilePopoverTriggerProps,
) => {
  // Props
  const { children } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const { colorMode } = useColorMode();

  // States
  const [open, setOpen] = useState(false);

  // Hooks
  const { user } = useAuthSession();
  const signoutMutation = useSignoutMutation();

  // Derived Values
  const isDarkMode = colorMode === "dark";

  const displayName = user?.name || t["auth.not_signed_in"]();
  const displayEmail = user?.email ?? "";

  const isOpen = open && !signoutMutation.isPending;

  // Handlers
  const handleOpenChange = (details: { open: boolean }) => {
    setOpen(details.open);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      positioning={{
        placement: "right-end",
        gutter: 12,
      }}
    >
      <Popover.Trigger>{children}</Popover.Trigger>

      <Popover.Content minW={"240px"} zIndex={"dropdown"}>
        <Popover.Body p={0}>
          <VStack>
            <VStack gap={4} align={"center"} p={4}>
              <Avatar
                name={displayName || displayEmail || "User"}
                size={"2xl"}
                colorPalette={colorPalette}
                flexShrink={0}
              />

              <VStack align={"center"} gap={2}>
                {user?.role && (
                  <UserRoleBadge mb={2}>{user.role}</UserRoleBadge>
                )}

                <HStack align={"center"} justify={"center"} gap={3} w={"full"}>
                  <P lineClamp={1} fontWeight={"semibold"} textAlign={"center"}>
                    {displayName}
                  </P>
                </HStack>

                {displayEmail && (
                  <P
                    lineClamp={1}
                    fontSize={"sm"}
                    color={"fg.muted"}
                    textAlign={"center"}
                  >
                    {displayEmail}
                  </P>
                )}

                {user && "department" in user && user.department && (
                  <P fontSize={"2xs"} color={"fg.subtle"} textAlign={"center"}>
                    {user.department}
                  </P>
                )}

                {user && "companyName" in user && user.companyName && (
                  <P
                    lineClamp={1}
                    fontSize={"2xs"}
                    color={"fg.muted"}
                    textAlign={"center"}
                  >
                    {user.companyName}
                  </P>
                )}
              </VStack>
            </VStack>

            <Separator mx={3} />

            <VStack gap={1} p={2}>
              {/* Dark Mode Toggle */}
              <ColorModeToggleTrigger>
                <Button
                  justifyContent={"space-between"}
                  px={3}
                  size={"sm"}
                  clicky={false}
                >
                  <HStack gap={2} align={"center"}>
                    <AppIcon
                      icon={isDarkMode ? MoonIcon : SunIcon}
                      color={"fg.muted"}
                    />

                    <P>{"Mode Gelap"}</P>
                  </HStack>

                  <Switch
                    size={"sm"}
                    checked={isDarkMode}
                    pointerEvents={"none"}
                  />
                </Button>
              </ColorModeToggleTrigger>

              <ResetPasswordTrigger defaultEmail={user?.email}>
                <Button
                  size={"sm"}
                  w={"full"}
                  px={3}
                  clicky={false}
                  justifyContent={"start"}
                >
                  <AppIcon icon={LockIcon} color={"fg.muted"} />
                  {"Reset Kata Sandi"}
                </Button>
              </ResetPasswordTrigger>

              {/* Signout Button */}
              <SignoutTrigger onConfirm={handleClose}>
                <Button
                  colorPalette={"red"}
                  size={"sm"}
                  w={"full"}
                  px={3}
                  clicky={false}
                  loading={signoutMutation.isPending}
                  justifyContent={"start"}
                  onClick={handleClose}
                >
                  <AppIcon icon={SignOutIcon} />
                  {"Keluar"}
                </Button>
              </SignoutTrigger>
            </VStack>
          </VStack>
        </Popover.Body>
      </Popover.Content>
    </Popover.Root>
  );
};
