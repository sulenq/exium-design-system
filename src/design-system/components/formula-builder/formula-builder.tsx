// src/design-system/components/formula-builder/formula-builder.tsx

"use client";

import { IconButton } from "@/design-system/components/button/button/button";
import { FormulaEditor } from "@/design-system/components/formula-builder/components/formula-editor";
import { FormulaLookupTableEditor } from "@/design-system/components/formula-builder/components/formula-lookup-table";
import { FormulaPalette } from "@/design-system/components/formula-builder/components/formula-palette";
import { FormulaPreview } from "@/design-system/components/formula-builder/components/formula-preview";
import { FormulaVisualBuilder } from "@/design-system/components/formula-builder/components/formula-visual-builder";
import { useFormulaEditor } from "@/design-system/components/formula-builder/hooks/use-formula-editor";
import type {
  FormulaBlock,
  FormulaPointer,
} from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaBuilderMode,
  FormulaBuilderProps,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import {
  blocksToFormula,
  formulaToBlocks,
  insertBlockAtPointer,
} from "@/design-system/components/formula-builder/utils/formula.blocks";
import { formatFormulaExpression } from "@/design-system/components/formula-builder/utils/formula.runner";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import SelectInput from "@/design-system/components/input/select/select";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { toast } from "@/design-system/components/toast";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  CopyIcon,
  MagicWandIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useState } from "react";

export const FormulaBuilder = (props: FormulaBuilderProps) => {
  // Props
  const {
    value,
    defaultValue = "",
    defaultMode = "text",
    onChange,
    variables = [],
    lookupTables = [],
    onLookupTablesChange,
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
  const [mode, setMode] = useState<FormulaBuilderMode>(defaultMode);
  const [blocks, setBlocks] = useState<FormulaBlock[]>(() =>
    formulaToBlocks(editor.value),
  );
  const [lastSyncedValue, setLastSyncedValue] = useState<string>(editor.value);
  const [pointer, setPointer] = useState<FormulaPointer>(() => ({
    containerPath: [],
    index: formulaToBlocks(editor.value).length,
  }));

  // Re-hydrate visual blocks when expression changes externally (Text mode, Undo/Redo, Presets)
  if (editor.value !== lastSyncedValue) {
    const parsedBlocks = formulaToBlocks(editor.value);
    setLastSyncedValue(editor.value);
    setBlocks(parsedBlocks);
    setPointer({ containerPath: [], index: parsedBlocks.length });
  }

  // Derived Values
  const hasTables = !isEmptyArray(lookupTables) || Boolean(onLookupTablesChange);
  const hasPresets = !isEmptyArray(presets);

  // Handlers
  const commitBlocks = (
    nextBlocks: FormulaBlock[],
    nextPointer?: FormulaPointer,
  ) => {
    const serialized = blocksToFormula(nextBlocks);
    setBlocks(nextBlocks);
    setLastSyncedValue(serialized);
    if (nextPointer) {
      setPointer(nextPointer);
    }
    editor.setValue(serialized);
  };

  const handleInsertBlock = (block: FormulaBlock) => {
    const result = insertBlockAtPointer(blocks, pointer, block);
    commitBlocks(result.blocks, result.pointer);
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

  const handleCopy = () => {
    if (!editor.value.trim()) return;
    void navigator.clipboard?.writeText(editor.value).then(() => {
      toast.success("Formula copied.");
    });
  };

  const handleClear = () => {
    if (!editor.value) return;
    commitBlocks([], { containerPath: [], index: 0 });
  };

  return (
    <VStack
      w={"full"}
      gap={2}
      onKeyDown={handleHistoryKeyDown}
      {...restProps}
    >
      {/* Floorplan-style floating toolbar pills */}
      <HStack justify={"space-between"} align={"center"} gap={2} flexWrap={"wrap"}>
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
                  aria-label={"Undo"}
                  tooltip={"Undo (Ctrl+Z)"}
                  onClick={editor.undo}
                >
                  <AppIcon icon={ArrowUUpLeftIcon} />
                </IconButton>

                <IconButton
                  size={"xs"}
                  variant={"ghost"}
                  colorPalette={"neutral"}
                  disabled={!editor.canRedo}
                  aria-label={"Redo"}
                  tooltip={"Redo (Ctrl+Shift+Z)"}
                  onClick={editor.redo}
                >
                  <AppIcon icon={ArrowUUpRightIcon} />
                </IconButton>

                {view === "editor" && (
                  <>
                    <Separator orientation={"vertical"} h={"16px"} mx={0.5} />

                    <IconButton
                      size={"xs"}
                      variant={"ghost"}
                      colorPalette={"neutral"}
                      disabled={!editor.value.trim() || !editor.evalResult.ast}
                      aria-label={"Format formula"}
                      tooltip={"Format formula"}
                      onClick={handleFormat}
                    >
                      <AppIcon icon={MagicWandIcon} />
                    </IconButton>

                    <IconButton
                      size={"xs"}
                      variant={"ghost"}
                      colorPalette={"neutral"}
                      disabled={!editor.value}
                      aria-label={"Clear formula"}
                      tooltip={"Clear formula (undoable)"}
                      onClick={handleClear}
                    >
                      <AppIcon icon={TrashIcon} />
                    </IconButton>
                  </>
                )}
              </>
            )}

            {view === "editor" && (
              <IconButton
                size={"xs"}
                variant={"ghost"}
                colorPalette={"neutral"}
                disabled={!editor.value.trim()}
                aria-label={"Copy formula"}
                tooltip={"Copy formula"}
                onClick={handleCopy}
              >
                <AppIcon icon={CopyIcon} />
              </IconButton>
            )}
          </HStack>

          {view === "editor" && (
            <SegmentGroupInput
              size={"sm"}
              value={mode}
              onValueChange={(e) => {
                if (e.value) setMode(e.value as FormulaBuilderMode);
              }}
              options={[
                { value: "text", label: "Text" },
                { value: "visual", label: "Visual" },
              ]}
            />
          )}

          {!readOnly && hasPresets && view === "editor" && (
            <SelectInput
              modalKey={"formula-builder-preset-select"}
              size={"sm"}
              w={"200px"}
              floatingLabel={false}
              clearable={false}
              placeholder={"Apply preset..."}
              value={""}
              options={presets.map((preset) => ({
                value: preset.id,
                label: preset.label,
              }))}
              onValueChange={(nextId) => {
                const preset = presets.find((p) => p.id === nextId);
                if (preset) {
                  editor.setValue(preset.expression);
                }
              }}
            />
          )}
        </HStack>

        {hasTables && (
          <SegmentGroupInput
            size={"sm"}
            value={view}
            onValueChange={(e) => {
              if (e.value) setView(e.value as "editor" | "tables");
            }}
            options={[
              { value: "editor", label: "Expression" },
              {
                value: "tables",
                label: `Lookup Tables (${lookupTables.length})`,
              },
            ]}
          />
        )}
      </HStack>

      {/* Main Content Area (matching Floorplan fixed-height side-by-side shell) */}
      {view === "editor" && (
        <HStack
          flexDirection={{ base: "column-reverse", lg: "row" }}
          align={"stretch"}
          gap={2}
          w={"full"}
          h={{ base: "auto", lg: "560px" }}
          minH={"440px"}
        >
          {/* Left Palette (240px, matching Floorplan 230px rail) */}
          <Box
            w={{ base: "full", lg: "240px" }}
            h={{ base: "280px", lg: "full" }}
            flexShrink={0}
            overflow={"hidden"}
          >
            <FormulaPalette
              variables={variables}
              lookupTables={lookupTables}
              onInsertBlock={mode === "visual" ? handleInsertBlock : undefined}
              onInsert={editor.insertText}
            />
          </Box>

          {/* Right Workspace */}
          <VStack flex={1} minW={0} minH={0} h={"full"} gap={2}>
            <Box flexShrink={0}>
              {mode === "visual" && (
                <FormulaVisualBuilder
                  blocks={blocks}
                  pointer={pointer}
                  variables={variables}
                  lookupTables={lookupTables}
                  readOnly={readOnly}
                  onPointerChange={setPointer}
                  onBlocksChange={commitBlocks}
                />
              )}

              {mode === "text" && (
                <FormulaEditor
                  value={editor.value}
                  onChange={editor.setValue}
                  diagnostics={editor.evalResult.diagnostics}
                  suggestions={editor.suggestions}
                  placeholder={placeholder}
                  readOnly={readOnly}
                  textareaRef={editor.textareaRef}
                  onCursorChange={editor.setCursorPos}
                  onApplySuggestion={editor.applySuggestion}
                />
              )}
            </Box>

            <FormulaPreview
              result={editor.evalResult}
              variables={variables}
              sampleValues={editor.sampleValues}
              baselineValue={baselineValue}
              formatNumber={formatNumber}
              onSampleValueChange={editor.setSampleValue}
              onSelectDiagnostic={(diag) => {
                setMode("text");
                editor.selectDiagnostic(diag);
              }}
            />
          </VStack>
        </HStack>
      )}

      {view === "tables" && (
        <FormulaLookupTableEditor
          tables={lookupTables}
          onChange={onLookupTablesChange}
          readOnly={readOnly}
        />
      )}
    </VStack>
  );
};
