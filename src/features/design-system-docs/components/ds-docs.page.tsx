// src/features/design-system-docs/components/design-system-docs.page.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { ColorModeToggleButton } from "@/design-system/components/button/color-mode/color-mode";
import { NotFoundPage } from "@/design-system/components/error-boundary/not-found/not-found.page";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import SelectInput from "@/design-system/components/input/select-input/select-input";
import type { SelectOption } from "@/design-system/components/input/select-input/select.type";
import { Container } from "@/design-system/components/layout/container/container";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Drawer } from "@/design-system/components/overlay/drawer/drawer";
import { ThemeAmbienceOverlay } from "@/design-system/components/shell/theme-ambience-overlay/theme-ambience-overlay";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { ComponentPlayground } from "@/features/design-system-docs/components/component-playground";
import { DemoPage } from "@/features/design-system-docs/demo/components/demo.page";
import { DsDocsSidebar } from "@/features/design-system-docs/components/ds-docs-sidebar";
import { FoundationDocs } from "@/features/design-system-docs/components/foundation/foundation-docs";
import { HookDocs } from "@/features/design-system-docs/components/foundation/hook-docs";
import { UtilDocs } from "@/features/design-system-docs/components/foundation/util-docs";
import { SettingsTrigger } from "@/features/settings/components/settings";
import { COMPONENTS_REGISTRY } from "@/features/design-system-docs/config/components-registry";
import type { DsNavKey } from "@/features/design-system-docs/types/ds-docs-navs.type";
import type { Locale } from "@/paraglide/runtime";
import { locales } from "@/paraglide/runtime";
import { getLocaleLabel } from "@/shared/libs/i18n";
import { useLocale } from "@/shared/libs/i18n/locale-provider";
import { GearFineIcon, ListIcon } from "@phosphor-icons/react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { memo, useCallback, useMemo } from "react";

export const DsDocsPage = memo(function DsDocsPage() {
  // Hooks
  const isSmallViewport = useIsSmallViewport();
  const componentParam = useSearch({
    from: "/design-system/ui",
    select: (s) => (s as { component?: string } | undefined)?.component,
  });
  const navigate = useNavigate({ from: "/design-system/ui" });
  const mobileDrawer = usePopDisclosure({ modalKey: "ds-docs-mobile-nav" });
  const { locale, setLocale } = useLocale();

  // Derived Values
  const activeNavKey: DsNavKey = (componentParam as DsNavKey) || "overview";
  const currentSpec = Object.values(COMPONENTS_REGISTRY).find(
    (group) => activeNavKey in group,
  )?.[activeNavKey];

  const localeOptions: SelectOption[] = useMemo(() => {
    return locales.map((loc) => ({
      label: `${loc.toUpperCase()} - ${getLocaleLabel(loc)}`,
      value: loc,
    }));
  }, []);

  const isFoundation = [
    "principles",
    "design_tokens",
    "colors",
    "typography_foundation",
    "spacing_sizing",
    "radius_borders",
    "elevation_shadows",
    "z_index",
    "breakpoints_layout",
    "iconography",
    "motion",
    "theming",
    "dark_mode",
    "accessibility",
    "internationalization",
  ].includes(activeNavKey);

  const isHook = activeNavKey.startsWith("use_");
  const isUtil = ["formatters", "a11y_helpers", "common_zod_schemas"].includes(
    activeNavKey,
  );

  // Callbacks
  const mobileDrawerIsOpen = mobileDrawer.isOpen;
  const closeMobileDrawer = mobileDrawer.close;
  const handleSelectNav = useCallback(
    (key: DsNavKey) => {
      // Ignore category container clicks so they only expand/collapse
      if (key.startsWith("cat_")) {
        return;
      }

      // If already active, dismiss mobile drawer if open, otherwise do nothing
      if (key === activeNavKey) {
        if (isSmallViewport && mobileDrawerIsOpen) {
          closeMobileDrawer();
        }
        return;
      }

      navigate({
        search: (prev) => {
          const nextSearch = { ...prev };
          if (key === "overview") {
            delete nextSearch.component;
          } else {
            nextSearch.component = key;
          }
          if (isSmallViewport && mobileDrawerIsOpen) {
            delete nextSearch.overlay;
            delete nextSearch.activeModalKey;
          }
          return nextSearch;
        },
      });
    },
    [
      activeNavKey,
      closeMobileDrawer,
      isSmallViewport,
      mobileDrawerIsOpen,
      navigate,
    ],
  );

  return (
    <HStack
      pos={"fixed"}
      inset={0}
      w={"full"}
      h={"100dvh"}
      maxH={"100dvh"}
      gap={0}
      align={"stretch"}
      overflow={"clip"}
    >
      <ThemeAmbienceOverlay />

      {!isSmallViewport && (
        <DsDocsSidebar
          activeNavKey={activeNavKey}
          onSelectNav={handleSelectNav}
        />
      )}

      {isSmallViewport && (
        <Drawer.Root
          modalKey={"ds-docs-mobile-nav"}
          placement={"start"}
          size={"full"}
          opened={mobileDrawer.isOpen}
          open={mobileDrawer.open}
          close={mobileDrawer.close}
        >
          <Drawer.Content p={0}>
            <DsDocsSidebar
              isMobileDrawer
              activeNavKey={activeNavKey}
              onSelectNav={handleSelectNav}
            />
          </Drawer.Content>
        </Drawer.Root>
      )}

      {/* Main Content Area */}
      <Container.Root withContext={true} flex={1} minW={0} overflowX={"hidden"}>
        {/* Header Bar */}
        <HStack
          flexShrink={0}
          flexWrap={"wrap"}
          align={"center"}
          justify={"space-between"}
          gap={2}
          minH={"56px"}
          p={2}
          pl={[2, null, 4]}
        >
          <HStack align={"center"} gap={3}>
            {isSmallViewport && (
              <IconButton
                size={"sm"}
                variant={"ghost"}
                aria-label={"Open Navigation Menu"}
                onClick={() => mobileDrawer.open()}
              >
                <AppIcon icon={ListIcon} size={"sm"} />
              </IconButton>
            )}

            {!isSmallViewport && (
              <P fontWeight={"semibold"}>
                {"Exium Design System Documentation"}
              </P>
            )}
          </HStack>

          <HStack align={"center"} gap={2}>
            <SettingsTrigger modalKey={"docs-header-settings"} w={"fit"}>
              <IconButton aria-label={"Settings"} size={"sm"}>
                <AppIcon icon={GearFineIcon} />
              </IconButton>
            </SettingsTrigger>

            <ColorModeToggleButton size={"sm"} />

            <SelectInput
              modalKey={"docs-locale-select"}
              value={locale}
              onValueChange={(val) => {
                if (val) {
                  setLocale(val as Locale);
                }
              }}
              options={localeOptions}
              clearable={false}
              size={"sm"}
              w={"180px"}
              variant={"ghost"}
            />
          </HStack>
        </HStack>

        {/* Content Body Scroll Area */}
        <VScrollContainer flex={1} minW={0} minH={0} p={4}>
          {activeNavKey === "overview" && <DemoPage />}
          {isFoundation && <FoundationDocs navKey={activeNavKey} />}
          {isHook && <HookDocs navKey={activeNavKey} />}
          {isUtil && <UtilDocs navKey={activeNavKey} />}
          {!isFoundation &&
            !isHook &&
            !isUtil &&
            activeNavKey !== "overview" &&
            currentSpec && (
              <ComponentPlayground key={currentSpec.key} spec={currentSpec} />
            )}
          {!isFoundation &&
            !isHook &&
            !isUtil &&
            activeNavKey !== "overview" &&
            !currentSpec && <NotFoundPage />}
        </VScrollContainer>
      </Container.Root>
    </HStack>
  );
});
