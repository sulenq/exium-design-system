// src/features/settings/components/settings.tsx

import type { PopModalTriggerProps } from "@/design-system/components/overlay/modal/modal.type";
import { NavModal } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { SettingsActivePage } from "@/features/settings/components/settings.active-page";
import { SettingsSidebar } from "@/features/settings/components/settings.sidebar";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import { useNavigate, useSearch } from "@tanstack/react-router";

export const SettingsTrigger = (props: PopModalTriggerProps) => {
  // Props
  const { children, modalKey, ...restProps } = props;

  // Hooks
  const activeSettingNavKey = useSearch({
    strict: false,
    select: (s) =>
      (s as Record<string, unknown> | undefined)?.activeSettingNavKey as
        | SettingNavKey
        | undefined,
  });
  const navigate = useNavigate();

  return (
    <NavModal.Root
      modalKey={modalKey}
      activeKey={activeSettingNavKey ?? null}
      clearSearchKeys={["activeSettingNavKey"]}
      onActiveKeyChange={(nextKey) => {
        void navigate({
          to: ".",
          resetScroll: false,
          replace: !!activeSettingNavKey,
          search: (old) => {
            const next = { ...old };
            if (nextKey) {
              next.activeSettingNavKey = nextKey as SettingNavKey;
            } else {
              delete (next as Record<string, unknown>).activeSettingNavKey;
            }
            return next;
          },
        });
      }}
    >
      <NavModal.Trigger {...restProps}>{children}</NavModal.Trigger>

      <NavModal.Content>
        <SettingsView />
      </NavModal.Content>
    </NavModal.Root>
  );
};

const SettingsView = () => {
  return (
    <>
      <NavModal.Sidebar>
        <SettingsSidebar />
      </NavModal.Sidebar>

      <NavModal.Page>
        <SettingsActivePage />
      </NavModal.Page>
    </>
  );
};

export const Settings = {
  Trigger: SettingsTrigger,
  View: SettingsView,
};
