// src/features/settings/components/settings.sidebar.tsx

"use client";

import { IconButton } from "@/design-system/components/button/button/button";
import { ColorModeToggleButton } from "@/design-system/components/button/color-mode/color-mode";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { HStack, VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { SettingsSearchButton } from "@/features/settings/components/settings.search";
import { SETTINGS_NAV_GROUPS_LIST } from "@/features/settings/constants/settings.nav-groups";
import { SETTINGS_NAVS_SSOT } from "@/features/settings/constants/settings.navs";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import { t } from "@/shared/libs/i18n";
import { back } from "@/shared/utils/client/navigation";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { CaretLeftIcon } from "@phosphor-icons/react";

export const SettingsSidebar = () => {
  // Hooks
  const isSmallViewport = useIsSmallViewport();

  return (
    <VStack
      className={"settings-menu"}
      h={"full"}
      overflow={"hidden"}
      minW={["full", null, "250px"]}
      bg={isSmallViewport ? "bg.canvas" : "bg.body"}
    >
      <SettingsSidebarHeader />

      <SettingsSidebarBody />
    </VStack>
  );
};

export const SettingsSidebarHeader = () => {
  // Hooks
  const isSmallViewport = useIsSmallViewport();

  return (
    <HStack
      className={"settings-menu__header"}
      align={"center"}
      justify={"space-between"}
      h={"headerH"}
      p={2}
    >
      <HStack>
        {isSmallViewport && (
          <IconButton onClick={back}>
            <AppIcon icon={CaretLeftIcon} />
          </IconButton>
        )}

        {!isSmallViewport && <SettingsSearchButton />}
      </HStack>

      <P fontWeight={"semibold"} textAlign={"center"}>
        {t["common.settings"]()}
      </P>

      <HStack>
        {isSmallViewport && <SettingsSearchButton />}

        {!isSmallViewport && <ColorModeToggleButton />}
      </HStack>
    </HStack>
  );
};

export const SettingsSidebarBody = () => {
  // Hooks
  const { activeSettingNavKey } = useSearch({
    strict: false,
  });
  const navigate = useNavigate();
  const isSmallViewport = useIsSmallViewport();

  return (
    <VNavs<SettingNavKey>
      groups={SETTINGS_NAV_GROUPS_LIST}
      navs={SETTINGS_NAVS_SSOT}
      activeKey={activeSettingNavKey}
      onNavClick={(key) => {
        navigate({
          to: ".",
          resetScroll: false,
          replace: !!activeSettingNavKey,
          search: (old) => ({ ...old, activeSettingNavKey: key }),
        });
      }}
      flex={1}
      gap={isSmallViewport ? 4 : 0}
      overflowY={"auto"}
      w={"full"}
      p={2}
    />
  );
};
