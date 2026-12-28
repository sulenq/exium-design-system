// src/design-system/components/formula-builder/utils/formula.runner.ts

import type {
  FormulaBatchResult,
  FormulaDependencyItem,
  FormulaEvalResult,
  FormulaLookupTable,
  FormulaSnapshot,
  FormulaValidationOptions,
  FormulaValidationResult,
  FormulaValue,
} from "@/design-system/components/formula-builder/types/formula.type";
import { astToFormula } from "@/design-system/components/formula-builder/utils/formula.ast-utils";
import { evaluateFormula } from "@/design-system/components/formula-builder/utils/formula.evaluator";
import { parseFormula } from "@/design-system/components/formula-builder/utils/formula.parser";
import {
  detectFormulaCycles,
  extractFormulaTables,
  extractFormulaVariables,
  validateFormulaAst,
} from "@/design-system/components/formula-builder/utils/formula.validator";

/**
 * Validates a formula expression without needing runtime sample values.
 * Ideal for form validation before saving a Master Formula record.
 */
export function validateFormulaExpression(
  expression: string,
  options: FormulaValidationOptions = {},
): FormulaValidationResult {
  const { ast, diagnostics: parseDiagnostics } = parseFormula(expression);
  const validationDiagnostics = validateFormulaAst(ast, options);
  const diagnostics = [...parseDiagnostics, ...validationDiagnostics];
  const hasErrors = diagnostics.some((d) => d.severity === "error");

  return {
    valid: Boolean(ast) && !hasErrors,
    ast,
    diagnostics,
    referencedVariables: extractFormulaVariables(ast),
    referencedTables: extractFormulaTables(ast),
  };
}

/**
 * Returns a canonically formatted formula string using precedence-aware AST
 * serialization. Returns the original expression unchanged if it has syntax errors.
 */
export function formatFormulaExpression(expression: string): string {
  const { ast, diagnostics } = parseFormula(expression);
  if (!ast || diagnostics.some((d) => d.severity === "error")) {
    return expression;
  }
  return astToFormula(ast);
}

/**
 * Builds an immutable, minimal JSON-serializable snapshot containing only the
 * lookup tables and variable keys actually referenced by the formula.
 */
export function createFormulaSnapshot(
  expression: string,
  lookupTables: FormulaLookupTable[] = [],
): FormulaSnapshot {
  const { ast } = parseFormula(expression);
  const referencedVariables = extractFormulaVariables(ast);
  const referencedTables = extractFormulaTables(ast);
  const tableSet = new Set(referencedTables);

  return {
    expression: formatFormulaExpression(expression),
    referencedVariables,
    referencedTables,
    lookupTables: lookupTables
      .filter((table) => tableSet.has(table.id))
      .map((table) => ({
        ...table,
        ...(table.valueColumns && {
          valueColumns: table.valueColumns.map((col) => ({ ...col })),
        }),
        rows: table.rows.map((row) => ({
          ...row,
          ...(row.values && { values: { ...row.values } }),
        })),
      })),
  };
}

/**
 * Evaluates a set of interdependent named formulas in topological order.
 * Each computed formula value becomes available as a variable for formulas
 * that depend on it. Detects circular dependencies before running.
 */
export function evaluateFormulaBatch(
  items: FormulaDependencyItem[],
  initialValues: Record<string, FormulaValue>,
  options: FormulaValidationOptions = {},
): FormulaBatchResult {
  const cycleCheck = detectFormulaCycles(items);
  if (cycleCheck.hasCycle) {
    return {
      ok: false,
      values: { ...initialValues },
      results: {},
      order: [],
      cycle: cycleCheck.cycle,
    };
  }

  const itemMap = new Map(items.map((item) => [item.key, item]));
  const depsMap = new Map<string, string[]>();

  for (const item of items) {
    const parsed = parseFormula(item.expression);
    const deps = extractFormulaVariables(parsed.ast).filter((dep) =>
      itemMap.has(dep),
    );
    depsMap.set(item.key, deps);
  }

  const visited = new Set<string>();
  const order: string[] = [];

  const visit = (key: string) => {
    if (visited.has(key)) return;
    visited.add(key);
    for (const dep of depsMap.get(key) ?? []) {
      visit(dep);
    }
    order.push(key);
  };

  for (const item of items) {
    visit(item.key);
  }

  const values: Record<string, FormulaValue> = { ...initialValues };
  const results: Record<string, FormulaEvalResult> = {};
  let allOk = true;

  for (const key of order) {
    const item = itemMap.get(key);
    if (!item) continue;

    // Include already-declared formula keys as valid variables during batch validation
    const extendedVariables = options.variables
      ? [
          ...options.variables,
          ...items
            .filter((entry) => entry.key !== key)
            .map((entry) => ({
              key: entry.key,
              label: entry.key,
              type: "number" as const,
            })),
        ]
      : undefined;

    const result = evaluateFormula(item.expression, {
      values,
      variables: extendedVariables,
      lookupTables: options.lookupTables,
    });

    results[key] = result;
    if (result.ok && result.value !== null) {
      values[key] = result.value;
    } else {
      allOk = false;
    }
  }

  return {
    ok: allOk,
    values,
    results,
    order,
    cycle: [],
  };
}

