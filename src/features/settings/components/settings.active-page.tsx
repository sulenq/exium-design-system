// src/features/settings/components/settings.active-page.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import FeedbackState from "@/design-system/components/feedback/feedback-state/feedback-state";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Dialog } from "@/design-system/components/overlay/dialog/dialog";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { useNavModalContext } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { P } from "@/design-system/components/typography/p/p";
import { SettingsSearchButton } from "@/features/settings/components/settings.search";
import { SETTINGS_PAGES_SSOT } from "@/features/settings/constants/settings.pages";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import { t } from "@/shared/libs/i18n";
import { back } from "@/shared/utils/client/navigation";
import { CaretLeftIcon } from "@phosphor-icons/react";

export const SettingsActivePage = () => {
  return (
    <VStack
      className={"settings-active-page"}
      flex={1}
      h={"full"}
      overflow={"hidden"}
      bg={"bg.canvas"}
    >
      <SettingsActivePageHeader />

      <SettingsActivePageBody />
    </VStack>
  );
};

export const SettingsActivePageHeader = (props: StackProps) => {
  // Props
  const { ...restProps } = props;

  // Contexts
  const { activeKey, isSmallViewport } = useNavModalContext();
  const activeSettingNavKey = activeKey as SettingNavKey | null;

  // Derived Values
  const resolvedTitle = activeSettingNavKey
    ? t[`settings.${activeSettingNavKey}.title`]()
    : "";

  return (
    <HStack
      className={"settings-active-page__header"}
      align={"center"}
      justify={"space-between"}
      h={"headerH"}
      p={2}
      {...restProps}
    >
      <HStack w={"modalControlsW"}>
        {isSmallViewport && (
          <IconButton onClick={back}>
            <AppIcon icon={CaretLeftIcon} />
          </IconButton>
        )}
      </HStack>

      <P fontWeight={"semibold"} textAlign={"center"}>
        {resolvedTitle}
      </P>

      <HStack justify={"end"} gap={3} w={"modalControlsW"} pr={[0, null, 1.5]}>
        {isSmallViewport && <SettingsSearchButton />}

        {!isSmallViewport && (
          <>
            <Dialog.FullscreenButton pos={"static"} />

            <Modal.CloseButton
              closeTriggerProps={{
                pos: "static",
              }}
            />
          </>
        )}
      </HStack>
    </HStack>
  );
};

export const ActiveSettingsPageContentIndex = () => {
  return (
    <FeedbackState
      title={t["settings.index.title"]()}
      description={t["settings.index.description"]()}
      pb={"headerH"}
      m={"auto"}
      transform={"translateY(-24px)"}
    />
  );
};

export const SettingsActivePageBody = (props: StackProps) => {
  // Props
  const { ...restProps } = props;

  // Contexts
  const { activeKey } = useNavModalContext();
  const activeSettingNavKey = activeKey as SettingNavKey | null;

  // Derived Values
  const ActiveSettingPageContent = activeSettingNavKey
    ? SETTINGS_PAGES_SSOT[activeSettingNavKey]
    : null;

  return (
    <VScrollContainer
      className={"settings-active-page__body"}
      flex={1}
      align={"center"}
      p={4}
      {...restProps}
    >
      <VStack flex={1} gap={4} w={"full"} maxW={"600px"}>
        {ActiveSettingPageContent && <ActiveSettingPageContent />}

        {!ActiveSettingPageContent && <ActiveSettingsPageContentIndex />}
      </VStack>
    </VScrollContainer>
  );
};
