// src/design-system/components/formula-builder/formula-builder.tsx

"use client";

import { IconButton } from "@/design-system/components/button/button/button";
import { ClipboardButton } from "@/design-system/components/data-display/clipboard/clipboard-button";
import { FormulaEditor } from "@/design-system/components/formula-builder/components/formula-editor";
import { FormulaLookupTableEditor } from "@/design-system/components/formula-builder/components/formula-lookup-table";
import { FormulaPalette } from "@/design-system/components/formula-builder/components/formula-palette";
import { FormulaPreview } from "@/design-system/components/formula-builder/components/formula-preview";
import { useFormulaEditor } from "@/design-system/components/formula-builder/hooks/use-formula-editor";
import type { FormulaBuilderProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { formatFormulaExpression } from "@/design-system/components/formula-builder/utils/formula.runner";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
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
import { useEffect, useMemo, useState } from "react";

const SHOW_HINTS_STORAGE_KEY = "formula-builder-show-hints";

function readShowHintsPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const stored = window.localStorage.getItem(SHOW_HINTS_STORAGE_KEY);
    if (stored === null) return true;
    return stored === "true";
  } catch {
    return true;
  }
}

export const FormulaBuilder = (props: FormulaBuilderProps) => {
  // Props
  const {
    value,
    defaultValue = "",
    onChange,
    variables = [],
    lookupTables = [],
    lookupTablesAction,
    presets = [],
    sampleValues,
    onSampleValuesChange,
    baselineValue = null,
    placeholder,
    readOnly = false,
    formatNumber,
    ...restProps
  } = props;

  // Stores
  const radii = useThemeRadii();

  // Hooks
  const editor = useFormulaEditor({
    value,
    defaultValue,
    onChange,
    variables,
    lookupTables,
    sampleValues,
    onSampleValuesChange,
  });

  // States
  const [view, setView] = useState<"editor" | "tables">("editor");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHints, setShowHints] = useState<boolean>(readShowHintsPreference);
  const [tableQuery, setTableQuery] = useState("");

  // Derived Values
  const hasTables = !isEmptyArray(lookupTables) || Boolean(lookupTablesAction);
  const hasPresets = !isEmptyArray(presets);
  const filteredLookupTables = useMemo(() => {
    const normalized = tableQuery.trim().toLowerCase();
    if (!normalized) return lookupTables;
    return lookupTables.filter(
      (table) =>
        table.id.toLowerCase().includes(normalized) ||
        table.label.toLowerCase().includes(normalized) ||
        (table.description?.toLowerCase().includes(normalized) ?? false) ||
        table.keyColumn.key.toLowerCase().includes(normalized) ||
        table.keyColumn.label.toLowerCase().includes(normalized) ||
        table.valueColumns.some(
          (col) =>
            col.key.toLowerCase().includes(normalized) ||
            col.label.toLowerCase().includes(normalized),
        ),
    );
  }, [lookupTables, tableQuery]);

  // Effects
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Handlers
  const handleToggleFullscreen = () => setIsFullscreen((prev) => !prev);
  const handleToggleHints = () => {
    setShowHints((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SHOW_HINTS_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors (private mode / quota).
      }
      return next;
    });
  };
  const handleHistoryKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    const isMod = e.ctrlKey || e.metaKey;
    if (!isMod) return;

    const key = e.key.toLowerCase();
    if (key === "z" && !e.shiftKey) {
      e.preventDefault();
      editor.undo();
      return;
    }
    if ((key === "z" && e.shiftKey) || key === "y") {
      e.preventDefault();
      editor.redo();
    }
  };

  const handleFormat = () => {
    const formatted = formatFormulaExpression(editor.value);
    if (formatted !== editor.value) {
      editor.setValue(formatted);
    }
  };

  const handleClear = () => {
    if (!editor.value) return;
    editor.setValue("");
  };

  return (
    <VStack
      pos={isFullscreen ? "fixed" : undefined}
      inset={isFullscreen ? 0 : undefined}
      zIndex={isFullscreen ? 1000 : undefined}
      bg={isFullscreen ? "bg.body" : undefined}
      p={isFullscreen ? 3 : undefined}
      h={isFullscreen ? "100dvh" : undefined}
      w={"full"}
      gap={2}
      overflowY={isFullscreen ? "hidden" : undefined}
      onKeyDown={handleHistoryKeyDown}
      {...restProps}
    >
      {/* Top toolbar */}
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
                  disabled={!editor.canUndo}
                  aria-label={t["formula_builder.undo"]()}
                  tooltip={t["formula_builder.undo"]()}
                  onClick={editor.undo}
                >
                  <AppIcon icon={ArrowUUpLeftIcon} />
                </IconButton>

                <IconButton
                  size={"xs"}
                  variant={"ghost"}
                  colorPalette={"neutral"}
                  disabled={!editor.canRedo}
                  aria-label={t["formula_builder.redo"]()}
                  tooltip={t["formula_builder.redo"]()}
                  onClick={editor.redo}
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
                      disabled={!editor.value.trim() || !editor.evalResult.ast}
                      aria-label={t["formula_builder.format"]()}
                      tooltip={t["formula_builder.format"]()}
                      onClick={handleFormat}
                    >
                      <AppIcon icon={MagicWandIcon} />
                    </IconButton>

                    <IconButton
                      size={"xs"}
                      variant={"ghost"}
                      colorPalette={"neutral"}
                      disabled={!editor.value}
                      aria-label={t["formula_builder.clear"]()}
                      tooltip={t["formula_builder.clear"]()}
                      onClick={handleClear}
                    >
                      <AppIcon icon={TrashIcon} />
                    </IconButton>
                  </>
                )}
              </>
            )}

            {view === "editor" && (
              <ClipboardButton
                value={editor.value}
                size={"xs"}
                variant={"ghost"}
                colorPalette={"neutral"}
                disabled={!editor.value.trim()}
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
                      onClick={() => editor.setValue(preset.expression)}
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
              onClick={handleToggleHints}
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
            onClick={handleToggleFullscreen}
          >
            <AppIcon icon={isFullscreen ? CornersInIcon : CornersOutIcon} />
          </IconButton>

          {hasTables && (
            <SegmentGroupInput
              size={"sm"}
              value={view}
              onValueChange={(e) => {
                if (e.value) setView(e.value as "editor" | "tables");
              }}
              options={[
                {
                  value: "editor",
                  label: t["formula_builder.tab_expression"](),
                },
                {
                  value: "tables",
                  label: t["formula_builder.tab_lookup_tables"]({
                    count: lookupTables.length,
                  }),
                },
              ]}
            />
          )}
        </HStack>
      </HStack>

      {/* Main Content Area (matching Floorplan fixed-height side-by-side shell) */}
      {view === "editor" && (
        <HStack
          flexDirection={{ base: "column-reverse", lg: "row" }}
          align={"stretch"}
          gap={2}
          w={"full"}
          flex={isFullscreen ? 1 : undefined}
          h={isFullscreen ? "full" : { base: "auto", lg: "560px" }}
          minH={isFullscreen ? 0 : "440px"}
        >
          {/* Left Palette (272px so Variabel / Operator / Fungsi never truncate) */}
          <Box
            w={{ base: "full", lg: "272px" }}
            h={{ base: isFullscreen ? "200px" : "280px", lg: "full" }}
            flexShrink={0}
            overflow={"hidden"}
          >
            <FormulaPalette
              variables={variables}
              lookupTables={lookupTables}
              onInsert={editor.insertText}
            />
          </Box>

          {/* Right Workspace */}
          <VStack flex={1} minW={0} minH={0} h={"full"} gap={2}>
            <Box flexShrink={0}>
              <FormulaEditor
                value={editor.value}
                onChange={editor.setValue}
                tokens={editor.evalResult.tokens}
                diagnostics={editor.evalResult.diagnostics}
                suggestions={editor.suggestions}
                activeFunctionHint={editor.activeFunctionHint}
                referencedVariables={editor.referencedVariables}
                placeholder={placeholder}
                readOnly={readOnly}
                showHints={showHints}
                textareaRef={editor.textareaRef}
                onCursorChange={editor.setCursorPos}
                onApplySuggestion={editor.applySuggestion}
              />
            </Box>

            <FormulaPreview
              result={editor.evalResult}
              variables={variables}
              sampleValues={editor.sampleValues}
              baselineValue={baselineValue}
              formatNumber={formatNumber}
              onSampleValueChange={editor.setSampleValue}
              onSelectDiagnostic={editor.selectDiagnostic}
            />
          </VStack>
        </HStack>
      )}

      {view === "tables" && (
        <VStack
          gap={2}
          w={"full"}
          flex={isFullscreen ? 1 : undefined}
          h={isFullscreen ? "full" : { base: "auto", lg: "560px" }}
          minH={isFullscreen ? 0 : "440px"}
          overflow={"hidden"}
        >
          <HStack
            justify={"space-between"}
            align={"center"}
            gap={2}
            w={"full"}
            flexShrink={0}
            flexWrap={"wrap"}
          >
            <SearchInput
              w={"full"}
              flex={1}
              maxW={{ base: "full", md: "360px" }}
              placeholder={t["formula_builder.search_tables"]()}
              value={tableQuery}
              onChange={(e) => setTableQuery(e.target.value)}
            />

            {lookupTablesAction && (
              <Box flexShrink={0}>{lookupTablesAction}</Box>
            )}
          </HStack>

          <VScrollContainer flex={1} minH={0} w={"full"} pt={2} pb={4}>
            {isEmptyArray(filteredLookupTables) && (
              <P
                color={"fg.subtle"}
                py={8}
                textAlign={"center"}
                fontSize={"sm"}
              >
                {t["formula_builder.empty_tables"]()}
              </P>
            )}

            {!isEmptyArray(filteredLookupTables) && (
              <VStack gap={4} w={"full"}>
                {filteredLookupTables.map((table) => (
                  <Box
                    key={table.id}
                    w={"full"}
                    pt={4}
                    rounded={radii.container}
                    border={"1px solid"}
                    borderColor={"border.subtle"}
                    bg={"bg.body"}
                    overflow={"hidden"}
                  >
                    <FormulaLookupTableEditor table={table} readOnly={true} />
                  </Box>
                ))}
              </VStack>
            )}
          </VScrollContainer>
        </VStack>
      )}
    </VStack>
  );
};
