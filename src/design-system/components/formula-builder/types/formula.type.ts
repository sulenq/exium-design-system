// src/design-system/components/formula-builder/types/formula.type.ts

export type FormulaValueType = "number" | "string" | "boolean";

export type FormulaValue = number | string | boolean;

export type FormulaTokenKind =
  | "number"
  | "string"
  | "boolean"
  | "identifier"
  | "function"
  | "operator"
  | "paren"
  | "comma"
  | "unknown";

export type FormulaToken = {
  kind: FormulaTokenKind;
  value: string;
  start: number;
  end: number;
};

export type FormulaVariable = {
  key: string;
  label: string;
  type: FormulaValueType;
  group?: string;
  description?: string;
  sampleValue?: FormulaValue;
};

export type FormulaLookupValueColumn = {
  key: string;
  label: string;
  suffix?: string;
};

export type FormulaLookupRow = {
  key: string | number | boolean;
  values: Record<string, number>;
  label?: string;
};

export type FormulaLookupMatchMode = "exact" | "range";

export type FormulaLookupTable = {
  id: string;
  label: string;
  matchMode?: FormulaLookupMatchMode;
  keyColumn: FormulaLookupValueColumn;
  description?: string;
  valueColumns: FormulaLookupValueColumn[];
  effectiveFrom?: string;
  rows: FormulaLookupRow[];
};

export type FormulaFunctionCategory = "logic" | "math" | "aggregate" | "lookup";

export type FormulaFunctionDef = {
  name: string;
  category: FormulaFunctionCategory;
  signature: string;
  description: string;
  example: string;
  minArgs: number;
  maxArgs: number | null;
};

export type FormulaDiagnosticSeverity = "error" | "warning";

export type FormulaDiagnostic = {
  severity: FormulaDiagnosticSeverity;
  code: string;
  message: string;
  start: number;
  end: number;
};

export type FormulaAstNode =
  | {
      type: "literal";
      value: FormulaValue;
      valueType: FormulaValueType;
      start: number;
      end: number;
    }
  | {
      type: "variable";
      name: string;
      start: number;
      end: number;
    }
  | {
      type: "unary";
      operator: "-" | "+" | "NOT";
      operand: FormulaAstNode;
      start: number;
      end: number;
    }
  | {
      type: "binary";
      operator:
        | "+"
        | "-"
        | "*"
        | "/"
        | "%"
        | "=="
        | "!="
        | "<"
        | "<="
        | ">"
        | ">="
        | "AND"
        | "OR";
      left: FormulaAstNode;
      right: FormulaAstNode;
      start: number;
      end: number;
    }
  | {
      type: "call";
      name: string;
      args: FormulaAstNode[];
      start: number;
      end: number;
    };

export type FormulaParseResult = {
  ast: FormulaAstNode | null;
  tokens: FormulaToken[];
  diagnostics: FormulaDiagnostic[];
};

export type FormulaValidationOptions = {
  variables?: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
};

export type FormulaTraceStep = {
  expression: string;
  value: FormulaValue;
  kind: "variable" | "call" | "lookup";
  detail?: string;
};

export type FormulaEvalContext = {
  values: Record<string, FormulaValue>;
  variables?: FormulaVariable[];
  lookupTables?: FormulaLookupTable[];
};

export type FormulaEvalResult = {
  ok: boolean;
  value: FormulaValue | null;
  ast: FormulaAstNode | null;
  tokens: FormulaToken[];
  diagnostics: FormulaDiagnostic[];
  trace: FormulaTraceStep[];
  referencedVariables: string[];
};

export type FormulaDependencyItem = {
  key: string;
  expression: string;
};

export type FormulaCycleResult = {
  hasCycle: boolean;
  cycle: string[];
};

export type FormulaParserState = {
  tokens: FormulaToken[];
  diagnostics: FormulaDiagnostic[];
  index: number;
};

export type FormulaEvalState = {
  values: Record<string, FormulaValue>;
  tableMap: Map<string, FormulaLookupTable>;
  diagnostics: FormulaDiagnostic[];
  trace: FormulaTraceStep[];
};

export type FormulaFunctionHint = {
  name: string;
  signature: string;
  description: string;
  activeArgIndex: number;
};

export type FormulaValidationResult = {
  valid: boolean;
  ast: FormulaAstNode | null;
  diagnostics: FormulaDiagnostic[];
  referencedVariables: string[];
  referencedTables: string[];
};

export type FormulaSnapshot = {
  expression: string;
  referencedVariables: string[];
  referencedTables: string[];
  lookupTables: FormulaLookupTable[];
};

export type FormulaLookupColumnRename = {
  oldKey: string;
  newKey: string;
};

export type FormulaLookupRenameSpec = {
  oldTableId: string;
  newTableId: string;
  renamedColumns: FormulaLookupColumnRename[];
};

export type FormulaLookupRenameResult = {
  expression: string;
  changed: boolean;
};

export type FormulaBatchResult = {
  ok: boolean;
  values: Record<string, FormulaValue>;
  results: Record<string, FormulaEvalResult>;
  order: string[];
  cycle: string[];
};
