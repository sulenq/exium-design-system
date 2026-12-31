// src/features/shared/components/flagged-route-guard.tsx

import { Button } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Center } from "@/design-system/components/layout/center/center";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { AppContentContainer } from "@/design-system/components/layout/page-container/page-container";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type { FlaggedRouteGuardProps } from "@/features/shared/types/flagged-route-guard.type";
import { getBlockedNavItem } from "@/shared/utils/navigation/nav-flag.utils";
import { ArrowLeftIcon, LockKeyIcon } from "@phosphor-icons/react";
import { useLocation, useNavigate } from "@tanstack/react-router";

export const FlaggedRouteGuard = (props: FlaggedRouteGuardProps) => {
  // Props
  const { navs, homePath, children } = props;

  // Stores
  const radii = useThemeRadii();

  // Hooks
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  // Derived Values
  const blockedItem = getBlockedNavItem(navs, pathname);

  if (!blockedItem) {
    return children;
  }

  const flagLabel = blockedItem.flag?.label ?? "Locked";
  const flagPalette = blockedItem.flag?.colorPalette ?? "neutral";

  return (
    <AppContentContainer>
      <Center
        w={"full"}
        minH={"60vh"}
        p={6}
        rounded={radii.container}
        bg={"bg.body"}
      >
        <VStack align={"center"} gap={4} maxW={"420px"} textAlign={"center"}>
          <Center
            boxSize={"48px"}
            rounded={"full"}
            bg={`${flagPalette}.subtle`}
            color={`${flagPalette}.fg`}
          >
            <AppIcon icon={LockKeyIcon} />
          </Center>

          <Badge variant={"subtle"} colorPalette={flagPalette}>
            {flagLabel}
          </Badge>

          <VStack align={"center"} gap={1}>
            <P fontWeight={"semibold"}>
              {blockedItem.title ?? "Fitur belum tersedia"}
            </P>

            <P fontSize={"sm"} color={"fg.muted"}>
              {`Halaman ini berstatus ${flagLabel} dan dinonaktifkan saat mode pengembangan (VITE_ENABLE_DEV_MODE) tidak aktif.`}
            </P>
          </VStack>

          <Button
            variant={"outline"}
            onClick={() => {
              void navigate({ to: homePath });
            }}
          >
            <AppIcon icon={ArrowLeftIcon} />
            {"Kembali ke Beranda"}
          </Button>
        </VStack>
      </Center>
    </AppContentContainer>
  );
};

