// src/design-system/components/formula-builder/types/formula-ui.type.ts

import type {
  FormulaDiagnostic,
  FormulaEvalResult,
  FormulaFunctionHint,
  FormulaLookupMatchMode,
  FormulaLookupRenameSpec,
  FormulaLookupTable,
  FormulaToken,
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
  tokens: FormulaToken[];
  diagnostics: FormulaDiagnostic[];
  suggestions: FormulaSuggestion[];
  activeFunctionHint: FormulaFunctionHint | null;
  referencedVariables: FormulaVariable[];
  placeholder?: string;
  readOnly?: boolean;
  showHints?: boolean;
  minH?: string | number;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onCursorChange: (pos: number) => void;
  onApplySuggestion: (suggestion: FormulaSuggestion) => void;
};

export type FormulaPaletteTab = "variables" | "functions" | "operators";

export type FormulaPaletteProps = {
  variables: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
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

export type FormulaLookupDraftColumn = {
  id: string;
  originalKey: string | null;
  key: string;
  label: string;
  suffix?: string;
};

export type FormulaLookupDraftRow = {
  key: string | number | boolean;
  values: Record<string, number>;
  label?: string;
};

export type FormulaLookupTableEditorProps = {
  table: FormulaLookupTable;
  onChange?: (
    nextTable: FormulaLookupTable,
    renameSpec: FormulaLookupRenameSpec,
  ) => void;
  onDelete?: () => void;
  /** Disables deleting the table when still referenced by active formulas. */
  canDelete?: boolean;
  /** Column keys currently referenced by active formulas (disables column delete). */
  lockedColumnKeys?: string[];
  readOnly?: boolean;
};

export type FormulaPreset = {
  id: string;
  label: string;
  expression: string;
  description?: string;
};

export type FormulaLookupTableReadOnlyProps = {
  table: FormulaLookupTable;
};

export type FormulaLookupTableMetadataProps = {
  tableId: string;
  draftId: string;
  draftLabel: string;
  draftEffectiveFrom: string | undefined;
  draftDescription: string;
  draftMatchMode: FormulaLookupMatchMode;
  tableIdError: string | null;
  onIdChange: (nextId: string) => void;
  onLabelChange: (nextLabel: string) => void;
  onEffectiveFromChange: (nextDate: string | undefined) => void;
  onDescriptionChange: (nextDescription: string) => void;
  onMatchModeChange: (nextMode: FormulaLookupMatchMode) => void;
};

export type UseFormulaLookupDraftOptions = {
  table: FormulaLookupTable;
  onChange?: (
    nextTable: FormulaLookupTable,
    renameSpec: FormulaLookupRenameSpec,
  ) => void;
  numberFormat: string;
};

export type FormulaBuilderView = "editor" | "tables";

export type FormulaTopBarProps = {
  view: FormulaBuilderView;
  readOnly: boolean;
  expression: string;
  canUndo: boolean;
  canRedo: boolean;
  canFormat: boolean;
  hasPresets: boolean;
  hasTables: boolean;
  lookupTablesCount: number;
  presets: FormulaPreset[];
  showHints: boolean;
  isFullscreen: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onFormat: () => void;
  onClear: () => void;
  onSelectPreset: (expression: string) => void;
  onToggleHints: () => void;
  onToggleFullscreen: () => void;
  onViewChange: (nextView: FormulaBuilderView) => void;
};

export type FormulaLookupTablesTabProps = {
  lookupTables: FormulaLookupTable[];
  lookupTablesAction?: React.ReactNode;
  isFullscreen: boolean;
};

export type FormulaBuilderProps = Omit<StackProps, "onChange"> & {
  value?: string;
  defaultValue?: string;
  onChange?: (nextValue: string) => void;
  variables?: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
  lookupTablesAction?: React.ReactNode;
  presets?: FormulaPreset[];
  sampleValues?: Record<string, FormulaValue>;
  onSampleValuesChange?: (nextValues: Record<string, FormulaValue>) => void;
  baselineValue?: number | null;
  placeholder?: string;
  readOnly?: boolean;
  formatNumber?: (value: number) => string;
};
