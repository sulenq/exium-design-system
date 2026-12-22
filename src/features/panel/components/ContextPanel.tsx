// src/features/panel/components/ContextPanel.tsx

import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import { Box } from "@/design-system/components/layout/box/box";
import { Drawer } from "@/design-system/components/overlay/drawer/drawer";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { DirtyConfirmDialog } from "@/features/panel/components/DirtyConfirmDialog";
import { PanelShell } from "@/features/panel/components/PanelShell";
import { PANEL_REGISTRY } from "@/features/panel/panel.registry";
import { usePanel } from "@/features/panel/use-panel";
import { can } from "@/features/panel/utils/panel-permission.utils";
import { t } from "@/shared/libs/i18n";
import { useEffect } from "react";

const PANEL_WIDTH_PX = 420;

export const ContextPanel = () => {
  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const isSmallViewport = useIsSmallViewport();
  const {
    active,
    isOpen,
    close,
    confirmDiscard,
    cancelDiscard,
    hasPendingDiscard,
  } = usePanel();

  // Effects — Escape closes the panel through close() so the dirty guard applies
  useEffect(() => {
    if (!isOpen || hasPendingDiscard) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [close, hasPendingDiscard, isOpen]);

  // Derived Values
  const entry = active ? PANEL_REGISTRY[active.kind] : null;
  const hasPermission = entry ? can(entry.permission) : true;
  const title = active && entry ? t[entry.titleKey]({ id: active.id }) : "";

  const PanelContent = entry?.component ?? null;

  const panelBody =
    active && entry && PanelContent ? (
      hasPermission ? (
        <PanelContent
          key={`${active.kind}:${active.id}`}
          id={active.id}
          onClose={close}
        />
      ) : (
        <StateNoData
          title={t["panel.no_access_title"]()}
          description={t["panel.no_access_description"]()}
        />
      )
    ) : null;

  return (
    <>
      {!isSmallViewport && (
        <Box
          as={"aside"}
          flexShrink={0}
          w={isOpen ? `${PANEL_WIDTH_PX}px` : "0px"}
          overflow={"hidden"}
          transition={"width 180ms ease"}
          aria-hidden={!isOpen}
          pointerEvents={isOpen ? "auto" : "none"}
          h={"full"}
          p={isOpen ? 2 : 0}
        >
          <Box
            w={`${PANEL_WIDTH_PX - 16}px`}
            h={"full"}
            bg={"bg.body"}
            rounded={radii.container}
            border={"1px solid"}
            borderColor={"border.subtle"}
            shadow={"sm"}
            overflow={"hidden"}
            transform={isOpen ? "translateX(0)" : "translateX(16px)"}
            opacity={isOpen ? 1 : 0}
            transition={"transform 180ms ease, opacity 180ms ease"}
          >
            {active && entry && (
              <PanelShell title={title} onClose={close}>
                {panelBody}
              </PanelShell>
            )}
          </Box>
        </Box>
      )}

      {isSmallViewport && (
        <Drawer.Root
          modalKey={"context-panel-drawer"}
          opened={isOpen}
          close={close}
          placement={"bottom"}
          size={"lg"}
          swipeToDismiss={true}
        >
          <Drawer.Content
            backdrop={false}
            h={"85dvh"}
            roundedTop={radii.container}
            overflow={"hidden"}
          >
            {active && entry && (
              <PanelShell title={title} onClose={close}>
                {panelBody}
              </PanelShell>
            )}
          </Drawer.Content>
        </Drawer.Root>
      )}

      <DirtyConfirmDialog
        opened={hasPendingDiscard}
        onDiscard={confirmDiscard}
        onContinue={cancelDiscard}
      />
    </>
  );
};
