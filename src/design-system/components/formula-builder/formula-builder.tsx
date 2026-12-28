// src/design-system/components/formula-builder/formula-builder.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { FormulaEditor } from "@/design-system/components/formula-builder/components/formula-editor";
import { FormulaLookupTableEditor } from "@/design-system/components/formula-builder/components/formula-lookup-table";
import { FormulaPalette } from "@/design-system/components/formula-builder/components/formula-palette";
import { FormulaPreview } from "@/design-system/components/formula-builder/components/formula-preview";
import { useFormulaEditor } from "@/design-system/components/formula-builder/hooks/use-formula-editor";
import type { FormulaBuilderProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useState } from "react";

export const FormulaBuilder = (props: FormulaBuilderProps) => {
  // Props
  const {
    value,
    defaultValue = "",
    onChange,
    variables = [],
    lookupTables = [],
    onLookupTablesChange,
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

  // States
  const [view, setView] = useState<"editor" | "tables">("editor");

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

  // Derived Values
  const hasTables = !isEmptyArray(lookupTables);

  return (
    <VStack
      w={"full"}
      gap={4}
      p={4}
      rounded={radii.container}
      borderWidth={"1px"}
      borderColor={"border.muted"}
      bg={"bg.body"}
      {...restProps}
    >
      {hasTables && (
        <HStack justify={"space-between"} align={"center"} gap={2}>
          <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
            {"Formula Builder"}
          </P>
          <HStack gap={1} p={1} rounded={radii.component} bg={"bg.muted"}>
            <Button
              variant={view === "editor" ? "solid" : "ghost"}
              colorPalette={view === "editor" ? undefined : "neutral"}
              onClick={() => setView("editor")}
            >
              {"Expression"}
            </Button>
            <Button
              variant={view === "tables" ? "solid" : "ghost"}
              colorPalette={view === "tables" ? undefined : "neutral"}
              onClick={() => setView("tables")}
            >
              {`Lookup Tables (${lookupTables.length})`}
            </Button>
          </HStack>
        </HStack>
      )}

      {view === "editor" && (
        <Grid
          templateColumns={{ base: "1fr", lg: "minmax(0, 1.4fr) minmax(260px, 0.9fr)" }}
          gap={4}
          alignItems={"start"}
        >
          <VStack gap={4} minW={0}>
            <FormulaEditor
              value={editor.value}
              onChange={editor.setValue}
              tokens={editor.evalResult.tokens}
              diagnostics={editor.evalResult.diagnostics}
              suggestions={editor.suggestions}
              placeholder={placeholder}
              readOnly={readOnly}
              textareaRef={editor.textareaRef}
              onCursorChange={editor.setCursorPos}
              onApplySuggestion={editor.applySuggestion}
            />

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

          <FormulaPalette
            variables={variables}
            onInsert={editor.insertText}
          />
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

