// src/features/auth/components/ui/user-id-card.tsx

import { Logo } from "@/design-system/components/branding/logo/logo";
import { Button } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box, Circle } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VMaskedContainer } from "@/design-system/components/layout/masked-container/masked-container";
import { Image } from "@/design-system/components/media/image/image";
import { P } from "@/design-system/components/typography/p/p";
import { APP_CONFIG } from "@/design-system/constants/_meta";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { SignoutTrigger } from "@/features/auth/components/ui/signout-modal";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useSignoutMutation } from "@/features/auth/hooks/use-signout.mutation";
import type { UserIdCardProps } from "@/features/auth/types/user-id-card.type";
import { UserRoleBadge } from "@/features/shared/components/user-role.badge";
import { SignOutIcon } from "@phosphor-icons/react";

export const UserIdCard = (props: UserIdCardProps) => {
  // Props
  const {
    maskingTop = "0px",
    withSignoutButton = false,
    user: propUser,
    userAvatarSrc = "",
    ...restProps
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const { user: authUser } = useAuthSession();
  const signoutMutation = useSignoutMutation();

  // Derived Values
  const user = propUser ?? authUser;

  const displayName = user?.name || user?.email || "User";

  return (
    <VStack
      className={"UserIdCard"}
      align={"center"}
      w={"full"}
      pos={"relative"}
      pt={"44px"}
      {...restProps}
    >
      {/* Card behind */}
      <VStack
        flex={1}
        aspectRatio={1 / 1.6}
        w={"full"}
        maxW={restProps?.maxW}
        bg={`${colorPalette}.solid`}
        rounded={radii.component}
        shadow={"xs"}
        overflow={"clip"}
        pos={"absolute"}
        top={"44px"}
        transform={"translate(-36px, -6px) rotate(10deg)"}
        zIndex={1}
      >
        <HStack
          align={"center"}
          gap={2}
          pos={"absolute"}
          bottom={"10px"}
          left={"52px"}
          transform={"rotate(-90deg)"}
          transformOrigin={"left bottom"}
          whiteSpace={"nowrap"}
          opacity={0.5}
        >
          <Logo boxSize={32} color={"#ffffff"} />

          <P
            fontSize={"32px"}
            fontWeight={"semibold"}
            color={`${colorPalette}.contrast`}
          >
            {APP_CONFIG.title}
          </P>
        </HStack>
      </VStack>

      {/* Card front */}
      <VStack
        flex={1}
        aspectRatio={1 / 1.6}
        w={"full"}
        maxW={restProps?.maxW}
        bg={"bg.body"}
        borderWidth={"1px"}
        borderColor={"border.subtle"}
        rounded={radii.component}
        shadow={"sm"}
        overflow={"clip"}
        zIndex={2}
      >
        <Image
          src={userAvatarSrc}
          w={"full"}
          aspectRatio={1}
          objectFit={"cover"}
        />

        <VStack flex={1} justify={"space-between"} gap={4} p={3}>
          <VStack align={"start"} gap={1}>
            <P fontWeight={"medium"}>{displayName}</P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {user?.email}
            </P>
          </VStack>

          <HStack
            align={"end"}
            justify={"space-between"}
            w={"full"}
            pos={"relative"}
          >
            <UserRoleBadge>{user?.role}</UserRoleBadge>

            {withSignoutButton && (
              <SignoutTrigger>
                <Button
                  variant={"ghost"}
                  size={"xs"}
                  pos={"absolute"}
                  right={"10px"}
                  bottom={"10px"}
                  loading={signoutMutation.isPending}
                  _hover={{
                    color: "fg.error",
                  }}
                >
                  <AppIcon icon={SignOutIcon} />
                </Button>
              </SignoutTrigger>
            )}
          </HStack>
        </VStack>
      </VStack>

      {/* Card accessories */}
      <>
        {/* Hole */}
        <Circle
          size={"12px"}
          bg={"bg.body"}
          rounded={"full"}
          pos={"absolute"}
          left={"50%"}
          top={"52px"}
          transform={"translateX(-50%)"}
          zIndex={3}
        />

        {/* Hook */}
        <Box
          w={"8px"}
          h={"24px"}
          bg={"gray.400"}
          roundedBottom={"sm"}
          pos={"absolute"}
          left={"50%"}
          top={"34px"}
          transform={"translateX(-50%)"}
          zIndex={3}
        />

        <Box
          w={"40px"}
          h={"16px"}
          p={1}
          bg={"gray.500"}
          rounded={"full"}
          pos={"absolute"}
          left={"50%"}
          top={"20px"}
          transform={"translateX(-50%)"}
          zIndex={3}
        >
          <Box w={"full"} h={"full"} bg={"bg.body"} rounded={"full"} />
        </Box>

        {/* Strap */}
        <VMaskedContainer
          maskingTop={maskingTop}
          maskingBottom={0}
          pos={"absolute"}
          left={"50%"}
          top={"0px"}
          transform={"translateX(-50%)"}
          zIndex={3}
        >
          <Box
            w={"30px"}
            h={"24px"}
            bg={`${colorPalette}.solid`}
            roundedBottom={"sm"}
          />
        </VMaskedContainer>
      </>
    </VStack>
  );
};
