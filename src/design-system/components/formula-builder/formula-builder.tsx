// src/design-system/components/formula-builder/formula-builder.tsx

"use client";

import { FormulaEditor } from "@/design-system/components/formula-builder/components/formula-editor";
import { FormulaLookupTablesTab } from "@/design-system/components/formula-builder/components/formula-lookup-tables-tab";
import { FormulaPalette } from "@/design-system/components/formula-builder/components/formula-palette";
import { FormulaPreview } from "@/design-system/components/formula-builder/components/formula-preview";
import { FormulaTopBar } from "@/design-system/components/formula-builder/components/formula-top-bar";
import { useFormulaEditor } from "@/design-system/components/formula-builder/hooks/use-formula-editor";
import type {
  FormulaBuilderProps,
  FormulaBuilderView,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { formatFormulaExpression } from "@/design-system/components/formula-builder/utils/formula.runner";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useEffect, useState } from "react";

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
  const [view, setView] = useState<FormulaBuilderView>("editor");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHints, setShowHints] = useState<boolean>(readShowHintsPreference);

  // Derived Values
  const hasTables = !isEmptyArray(lookupTables) || Boolean(lookupTablesAction);
  const hasPresets = !isEmptyArray(presets);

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
      <FormulaTopBar
        view={view}
        readOnly={readOnly}
        expression={editor.value}
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        canFormat={Boolean(editor.value.trim() && editor.evalResult.ast)}
        hasPresets={hasPresets}
        hasTables={hasTables}
        lookupTablesCount={lookupTables.length}
        presets={presets}
        showHints={showHints}
        isFullscreen={isFullscreen}
        onUndo={editor.undo}
        onRedo={editor.redo}
        onFormat={handleFormat}
        onClear={handleClear}
        onSelectPreset={editor.setValue}
        onToggleHints={handleToggleHints}
        onToggleFullscreen={handleToggleFullscreen}
        onViewChange={setView}
      />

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
        <FormulaLookupTablesTab
          lookupTables={lookupTables}
          lookupTablesAction={lookupTablesAction}
          isFullscreen={isFullscreen}
        />
      )}
    </VStack>
  );
};
