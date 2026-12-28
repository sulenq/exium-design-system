// src/design-system/components/formula-builder/utils/formula.i18n.ts

import type { FormulaDiagnostic } from "@/design-system/components/formula-builder/types/formula.type";
import { t } from "@/shared/libs/i18n";

const FUNCTION_DESC_KEYS: Record<string, keyof typeof t> = {
  IF: "formula_builder.fn_IF",
  MIN: "formula_builder.fn_MIN",
  MAX: "formula_builder.fn_MAX",
  SUM: "formula_builder.fn_SUM",
  AVG: "formula_builder.fn_AVG",
  ABS: "formula_builder.fn_ABS",
  CLAMP: "formula_builder.fn_CLAMP",
  ROUND: "formula_builder.fn_ROUND",
  ROUNDUP: "formula_builder.fn_ROUNDUP",
  ROUNDDOWN: "formula_builder.fn_ROUNDDOWN",
  LOOKUP_TABLE: "formula_builder.fn_LOOKUP_TABLE",
  BRACKET_PROGRESSIVE: "formula_builder.fn_BRACKET_PROGRESSIVE",
};

const DIAGNOSTIC_MSG_KEYS: Record<string, keyof typeof t> = {
  UNKNOWN_VARIABLE: "formula_builder.err_UNKNOWN_VARIABLE",
  UNKNOWN_FUNCTION: "formula_builder.err_UNKNOWN_FUNCTION",
  UNKNOWN_TABLE: "formula_builder.err_UNKNOWN_TABLE",
  UNKNOWN_COLUMN: "formula_builder.err_UNKNOWN_COLUMN",
  DIVISION_BY_ZERO: "formula_builder.err_DIVISION_BY_ZERO",
  TOO_FEW_ARGS: "formula_builder.err_TOO_FEW_ARGS",
  TOO_MANY_ARGS: "formula_builder.err_TOO_MANY_ARGS",
  LOOKUP_NO_MATCH: "formula_builder.err_LOOKUP_NO_MATCH",
  MISSING_VALUE: "formula_builder.err_MISSING_VALUE",
  TYPE_ERROR: "formula_builder.err_TYPE_ERROR",
  UNEXPECTED_CHARACTER: "formula_builder.err_UNEXPECTED_CHARACTER",
  UNTERMINATED_STRING: "formula_builder.err_UNTERMINATED_STRING",
  EXPECTED_CLOSE_PAREN: "formula_builder.err_EXPECTED_CLOSE_PAREN",
  EXPECTED_EXPRESSION: "formula_builder.err_EXPECTED_EXPRESSION",
  UNEXPECTED_END: "formula_builder.err_UNEXPECTED_END",
  UNEXPECTED_TOKEN: "formula_builder.err_UNEXPECTED_TOKEN",
  UNEXPECTED_TRAILING_TOKEN: "formula_builder.err_UNEXPECTED_TRAILING_TOKEN",
};

export function getLocalizedFunctionDescription(
  fnName: string,
  fallback: string,
): string {
  const key = FUNCTION_DESC_KEYS[fnName.toUpperCase()];
  if (!key) return fallback;
  const fn = t[key] as (() => string) | undefined;
  return fn ? fn() : fallback;
}

export function getLocalizedDiagnosticMessage(
  diagnostic: FormulaDiagnostic,
): string {
  const key = DIAGNOSTIC_MSG_KEYS[diagnostic.code];
  if (!key) return diagnostic.message;
  const fn = t[key] as (() => string) | undefined;
  return fn ? fn() : diagnostic.message;
}

