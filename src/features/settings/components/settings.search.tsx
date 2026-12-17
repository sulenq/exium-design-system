// src/features/settings/components/settings.search.tsx

import type { IconButtonProps } from "@/design-system/components/button/button/button.type";
import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSearchTrigger } from "@/design-system/components/input/focus-search/focus-search";
import { useModalContext } from "@/design-system/components/overlay/modal/modal";
import { useNavModalContext } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { useSettingsSearchIndex } from "@/features/settings/hooks/use-settings-search-index";
import type { SettingsSearchTriggerProps } from "@/features/settings/types/settings.type";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

export const SettingsSearchTrigger = (props: SettingsSearchTriggerProps) => {
  // Props
  const { children, modalKey, queryKey } = props;

  // Contexts
  const { setActiveKey } = useNavModalContext();

  // Hooks
  const searchIndex = useSettingsSearchIndex();

  return (
    <FocusSearchTrigger
      modalKey={modalKey}
      queryKey={queryKey}
      searchIndex={searchIndex}
      onResultSelect={(result) => {
        setTimeout(() => {
          setActiveKey(result.id);
        }, 200);
      }}
    >
      {children}
    </FocusSearchTrigger>
  );
};

export const SettingsSearchButton = (props: IconButtonProps) => {
  // Contexts
  const { modalKey } = useModalContext();

  return (
    <SettingsSearchTrigger
      modalKey={modalKey + ".search"}
      queryKey={"settingsSearch"}
    >
      <IconButton {...props}>
        <AppIcon icon={MagnifyingGlassIcon} />
      </IconButton>
    </SettingsSearchTrigger>
  );
};
