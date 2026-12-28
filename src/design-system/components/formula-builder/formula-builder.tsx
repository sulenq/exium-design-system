// src/design-system/components/formula-builder/formula-builder.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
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
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import { chakra } from "@chakra-ui/react";
import { ArrowUUpLeftIcon, ArrowUUpRightIcon } from "@phosphor-icons/react";
import { useState } from "react";

export const FormulaBuilder = (props: FormulaBuilderProps) => {
  // Props
  const {
    value,
    defaultValue = "",
    defaultMode = "visual",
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
  const hasTables = !isEmptyArray(lookupTables);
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

  return (
    <VStack
      w={"full"}
      gap={4}
      p={4}
      rounded={radii.container}
      borderWidth={"1px"}
      borderColor={"border.muted"}
      bg={"bg.body"}
      onKeyDown={handleHistoryKeyDown}
      {...restProps}
    >
      {/* Top toolbar */}
      <HStack justify={"space-between"} align={"center"} gap={2} flexWrap={"wrap"}>
        <HStack gap={2} align={"center"} flexWrap={"wrap"}>
          {!readOnly && (
            <HStack gap={1} align={"center"}>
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

              <Separator orientation={"vertical"} h={"20px"} mx={1} />
            </HStack>
          )}

          {view === "editor" && (
            <HStack gap={1} p={1} rounded={radii.component} bg={"bg.muted"}>
              <Button
                size={"xs"}
                variant={mode === "visual" ? "solid" : "ghost"}
                colorPalette={mode === "visual" ? undefined : "neutral"}
                onClick={() => setMode("visual")}
              >
                {"Visual"}
              </Button>
              <Button
                size={"xs"}
                variant={mode === "text" ? "solid" : "ghost"}
                colorPalette={mode === "text" ? undefined : "neutral"}
                onClick={() => setMode("text")}
              >
                {"Text"}
              </Button>
            </HStack>
          )}

          {!readOnly && hasPresets && view === "editor" && (
            <chakra.select
              aria-label={"Apply preset"}
              defaultValue={""}
              onChange={(e) => {
                const preset = presets.find((p) => p.id === e.target.value);
                if (preset) {
                  editor.setValue(preset.expression);
                  e.target.value = "";
                }
              }}
              h={"30px"}
              px={3}
              rounded={radii.component}
              borderWidth={"1px"}
              borderColor={"border.muted"}
              bg={"bg.body"}
              fontSize={"xs"}
              fontWeight={"medium"}
              cursor={"pointer"}
              outline={"none"}
            >
              <option value={""}>{"Apply preset..."}</option>
              {presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </chakra.select>
          )}
        </HStack>

        {hasTables && (
          <HStack gap={1} p={1} rounded={radii.component} bg={"bg.muted"}>
            <Button
              size={"xs"}
              variant={view === "editor" ? "solid" : "ghost"}
              colorPalette={view === "editor" ? undefined : "neutral"}
              onClick={() => setView("editor")}
            >
              {"Expression"}
            </Button>
            <Button
              size={"xs"}
              variant={view === "tables" ? "solid" : "ghost"}
              colorPalette={view === "tables" ? undefined : "neutral"}
              onClick={() => setView("tables")}
            >
              {`Lookup Tables (${lookupTables.length})`}
            </Button>
          </HStack>
        )}
      </HStack>

      {view === "editor" && (
        <Grid
          templateColumns={{
            base: "1fr",
            lg: "minmax(250px, 0.75fr) minmax(0, 1.5fr)",
          }}
          gap={4}
          alignItems={"start"}
        >
          {/* Left Palette (similar to floorplan builder) */}
          <FormulaPalette
            variables={variables}
            lookupTables={lookupTables}
            onInsertBlock={mode === "visual" ? handleInsertBlock : undefined}
            onInsert={editor.insertText}
          />

          {/* Right Canvas + Live Preview */}
          <VStack gap={4} minW={0}>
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
        </Grid>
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
