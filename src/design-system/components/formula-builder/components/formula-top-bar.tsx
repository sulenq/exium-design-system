// src/design-system/components/formula-builder/components/formula-top-bar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { ClipboardButton } from "@/design-system/components/data-display/clipboard/clipboard-button";
import type {
  FormulaBuilderView,
  FormulaTopBarProps,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  BookmarksSimpleIcon,
  CornersInIcon,
  CornersOutIcon,
  LightbulbIcon,
  MagicWandIcon,
  TrashIcon,
} from "@phosphor-icons/react";

export const FormulaTopBar = (props: FormulaTopBarProps) => {
  // Props
  const {
    view,
    readOnly,
    expression,
    canUndo,
    canRedo,
    canFormat,
    hasPresets,
    hasTables,
    lookupTablesCount,
    presets,
    showHints,
    isFullscreen,
    onUndo,
    onRedo,
    onFormat,
    onClear,
    onSelectPreset,
    onToggleHints,
    onToggleFullscreen,
    onViewChange,
  } = props;

  // Stores
  const radii = useThemeRadii();

  return (
    <HStack
      justify={"space-between"}
      align={"center"}
      gap={2}
      flexWrap={"wrap"}
    >
      <HStack gap={2} align={"center"} flexWrap={"wrap"}>
        <HStack
          flexShrink={0}
          align={"center"}
          gap={1}
          p={1}
          rounded={radii.container}
          border={"1px solid"}
          borderColor={"border.subtle"}
          bg={"bg.body"}
        >
          {!readOnly && (
            <>
              <IconButton
                size={"xs"}
                variant={"ghost"}
                colorPalette={"neutral"}
                disabled={!canUndo}
                aria-label={t["formula_builder.undo"]()}
                tooltip={t["formula_builder.undo"]()}
                onClick={onUndo}
              >
                <AppIcon icon={ArrowUUpLeftIcon} />
              </IconButton>

              <IconButton
                size={"xs"}
                variant={"ghost"}
                colorPalette={"neutral"}
                disabled={!canRedo}
                aria-label={t["formula_builder.redo"]()}
                tooltip={t["formula_builder.redo"]()}
                onClick={onRedo}
              >
                <AppIcon icon={ArrowUUpRightIcon} />
              </IconButton>

              {view === "editor" && (
                <>
                  <Separator orientation={"vertical"} my={1} />

                  <IconButton
                    size={"xs"}
                    variant={"ghost"}
                    colorPalette={"neutral"}
                    disabled={!canFormat}
                    aria-label={t["formula_builder.format"]()}
                    tooltip={t["formula_builder.format"]()}
                    onClick={onFormat}
                  >
                    <AppIcon icon={MagicWandIcon} />
                  </IconButton>

                  <IconButton
                    size={"xs"}
                    variant={"ghost"}
                    colorPalette={"neutral"}
                    disabled={!expression}
                    aria-label={t["formula_builder.clear"]()}
                    tooltip={t["formula_builder.clear"]()}
                    onClick={onClear}
                  >
                    <AppIcon icon={TrashIcon} />
                  </IconButton>
                </>
              )}
            </>
          )}

          {view === "editor" && (
            <ClipboardButton
              value={expression}
              size={"xs"}
              variant={"ghost"}
              colorPalette={"neutral"}
              disabled={!expression.trim()}
              aria-label={t["formula_builder.copy"]()}
              tooltip={t["formula_builder.copy"]()}
            />
          )}
        </HStack>
      </HStack>

      <HStack
        flexShrink={0}
        align={"center"}
        gap={1}
        p={1}
        rounded={radii.container}
        border={"1px solid"}
        borderColor={"border.subtle"}
        bg={"bg.body"}
      >
        {!readOnly && hasPresets && view === "editor" && (
          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton
                size={"xs"}
                variant={"ghost"}
                colorPalette={"neutral"}
                aria-label={t["formula_builder.presets"]()}
                tooltip={t["formula_builder.presets"]()}
              >
                <AppIcon icon={BookmarksSimpleIcon} />
              </IconButton>
            </Menu.Trigger>

            <Menu.Content minW={"280px"} maxW={"360px"}>
              <Menu.ItemGroup>
                <Menu.ItemGroupLabel
                  fontSize={"xs"}
                  fontWeight={"semibold"}
                  color={"fg.subtle"}
                >
                  {t["formula_builder.presets"]()}
                </Menu.ItemGroupLabel>

                {presets.map((preset) => (
                  <Menu.Item
                    key={preset.id}
                    value={preset.id}
                    alignItems={"flex-start"}
                    onClick={() => onSelectPreset(preset.expression)}
                  >
                    <VStack gap={0.5} align={"start"} w={"full"}>
                      <P fontWeight={"medium"}>{preset.label}</P>

                      {preset.description && (
                        <P
                          fontSize={"xs"}
                          color={"fg.subtle"}
                          whiteSpace={"normal"}
                        >
                          {preset.description}
                        </P>
                      )}
                    </VStack>
                  </Menu.Item>
                ))}
              </Menu.ItemGroup>
            </Menu.Content>
          </Menu.Root>
        )}

        {view === "editor" && (
          <IconButton
            size={"xs"}
            variant={showHints ? "subtle" : "ghost"}
            colorPalette={showHints ? undefined : "neutral"}
            primary={showHints}
            aria-pressed={showHints}
            aria-label={
              showHints
                ? t["formula_builder.hide_hints"]()
                : t["formula_builder.show_hints"]()
            }
            tooltip={
              showHints
                ? t["formula_builder.hide_hints"]()
                : t["formula_builder.show_hints"]()
            }
            onClick={onToggleHints}
          >
            <AppIcon icon={LightbulbIcon} />
          </IconButton>
        )}

        <IconButton
          size={"xs"}
          variant={isFullscreen ? "subtle" : "ghost"}
          colorPalette={isFullscreen ? undefined : "neutral"}
          primary={isFullscreen}
          aria-pressed={isFullscreen}
          aria-label={
            isFullscreen
              ? t["action.exit_fullscreen"]()
              : t["action.fullscreen"]()
          }
          tooltip={
            isFullscreen
              ? t["action.exit_fullscreen"]()
              : t["action.fullscreen"]()
          }
          onClick={onToggleFullscreen}
        >
          <AppIcon icon={isFullscreen ? CornersInIcon : CornersOutIcon} />
        </IconButton>

        {hasTables && (
          <SegmentGroupInput
            size={"sm"}
            value={view}
            onValueChange={(e) => {
              if (e.value) onViewChange(e.value as FormulaBuilderView);
            }}
            options={[
              {
                value: "editor",
                label: t["formula_builder.tab_expression"](),
              },
              {
                value: "tables",
                label: t["formula_builder.tab_lookup_tables"]({
                  count: lookupTablesCount,
                }),
              },
            ]}
          />
        )}
      </HStack>
    </HStack>
  );
};

