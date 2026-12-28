// src/design-system/components/formula-builder/types/formula-ui.type.ts

import type {
  FormulaBlock,
  FormulaDiagnostic,
  FormulaEvalResult,
  FormulaLookupTable,
  FormulaPointer,
  FormulaSlotStep,
  FormulaValue,
  FormulaVariable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type FormulaSuggestionKind = "variable" | "function" | "table";

export type FormulaSuggestion = {
  kind: FormulaSuggestionKind;
  label: string;
  insertText: string;
  cursorOffset?: number;
  meta: string;
  description?: string;
};

export type UseFormulaEditorOptions = {
  value?: string;
  defaultValue?: string;
  onChange?: (nextValue: string) => void;
  variables?: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
  sampleValues?: Record<string, FormulaValue>;
  onSampleValuesChange?: (nextValues: Record<string, FormulaValue>) => void;
};

export type FormulaEditorProps = {
  value: string;
  onChange: (nextValue: string) => void;
  diagnostics: FormulaDiagnostic[];
  suggestions: FormulaSuggestion[];
  placeholder?: string;
  readOnly?: boolean;
  minH?: string | number;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onCursorChange: (pos: number) => void;
  onApplySuggestion: (suggestion: FormulaSuggestion) => void;
};

export type FormulaPaletteTab = "variables" | "functions" | "operators";

export type FormulaPaletteProps = {
  variables: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
  onInsertBlock?: (block: FormulaBlock) => void;
  onInsert: (snippet: string, cursorOffset?: number) => void;
};

export type FormulaPreviewProps = {
  result: FormulaEvalResult;
  variables: FormulaVariable[];
  sampleValues: Record<string, FormulaValue>;
  baselineValue?: number | null;
  formatNumber?: (value: number) => string;
  onSampleValueChange: (key: string, value: FormulaValue) => void;
  onSelectDiagnostic: (diagnostic: FormulaDiagnostic) => void;
};

export type FormulaLookupTableEditorProps = {
  tables: FormulaLookupTable[];
  onChange?: (nextTables: FormulaLookupTable[]) => void;
  readOnly?: boolean;
};

export type FormulaBuilderMode = "visual" | "text";

export type FormulaPreset = {
  id: string;
  label: string;
  expression: string;
  description?: string;
};

export type FormulaVisualBuilderProps = {
  blocks: FormulaBlock[];
  pointer: FormulaPointer;
  variables: FormulaVariable[];
  lookupTables: FormulaLookupTable[];
  readOnly?: boolean;
  onPointerChange: (pointer: FormulaPointer) => void;
  onBlocksChange: (nextBlocks: FormulaBlock[], nextPointer?: FormulaPointer) => void;
};

export type FormulaBlockListViewProps = {
  blocks: FormulaBlock[];
  containerPath: FormulaSlotStep[];
  pointer: FormulaPointer;
  variables: FormulaVariable[];
  lookupTables: FormulaLookupTable[];
  readOnly: boolean;
  emptyLabel?: string;
  onPointerChange: (pointer: FormulaPointer) => void;
  onRemoveBlock: (containerPath: FormulaSlotStep[], index: number) => void;
  onUpdateBlock: (
    containerPath: FormulaSlotStep[],
    index: number,
    updater: (block: FormulaBlock) => FormulaBlock,
  ) => void;
};

export type FormulaBuilderProps = Omit<StackProps, "onChange"> & {
  value?: string;
  defaultValue?: string;
  defaultMode?: FormulaBuilderMode;
  onChange?: (nextValue: string) => void;
  variables?: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
  onLookupTablesChange?: (nextTables: FormulaLookupTable[]) => void;
  presets?: FormulaPreset[];
  sampleValues?: Record<string, FormulaValue>;
  onSampleValuesChange?: (nextValues: Record<string, FormulaValue>) => void;
  baselineValue?: number | null;
  placeholder?: string;
  readOnly?: boolean;
  formatNumber?: (value: number) => string;
};

