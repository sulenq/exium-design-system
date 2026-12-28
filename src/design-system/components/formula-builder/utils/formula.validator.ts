// src/design-system/components/formula-builder/utils/formula.validator.ts

import { FORMULA_FUNCTION_MAP } from "@/design-system/components/formula-builder/constants/formula.functions";
import type {
  FormulaAstNode,
  FormulaCycleResult,
  FormulaDependencyItem,
  FormulaDiagnostic,
  FormulaValidationOptions,
} from "@/design-system/components/formula-builder/types/formula.type";
import { parseFormula } from "@/design-system/components/formula-builder/utils/formula.parser";

export function extractFormulaVariables(ast: FormulaAstNode | null): string[] {
  if (!ast) return [];
  const found = new Set<string>();

  const walk = (node: FormulaAstNode) => {
    switch (node.type) {
      case "variable":
        found.add(node.name);
        return;
      case "unary":
        walk(node.operand);
        return;
      case "binary":
        walk(node.left);
        walk(node.right);
        return;
      case "call":
        for (const arg of node.args) {
          walk(arg);
        }
        return;
      case "literal":
        return;
    }
  };

  walk(ast);
  return Array.from(found);
}

export function extractFormulaTables(ast: FormulaAstNode | null): string[] {
  if (!ast) return [];
  const found = new Set<string>();

  const walk = (node: FormulaAstNode) => {
    switch (node.type) {
      case "unary":
        walk(node.operand);
        return;
      case "binary":
        walk(node.left);
        walk(node.right);
        return;
      case "call": {
        const tableArgIdx =
          node.name === "VLOOKUP"
            ? 1
            : node.name === "BRACKET_PROGRESSIVE"
              ? 0
              : -1;
        if (tableArgIdx !== -1 && node.args.length > tableArgIdx) {
          const tableArg = node.args[tableArgIdx];
          if (tableArg.type === "literal" && tableArg.valueType === "string") {
            found.add(String(tableArg.value));
          }
        }
        for (const arg of node.args) {
          walk(arg);
        }
        return;
      }
      case "variable":
      case "literal":
        return;
    }
  };

  walk(ast);
  return Array.from(found);
}

export function validateFormulaAst(
  ast: FormulaAstNode | null,
  options: FormulaValidationOptions = {},
): FormulaDiagnostic[] {
  if (!ast) return [];

  const diagnostics: FormulaDiagnostic[] = [];
  const knownVariables = options.variables
    ? new Set(options.variables.map((v) => v.key))
    : null;
  const knownTables = options.lookupTables
    ? new Set(options.lookupTables.map((t) => t.id))
    : null;

  const walk = (node: FormulaAstNode) => {
    switch (node.type) {
      case "variable": {
        if (knownVariables && !knownVariables.has(node.name)) {
          diagnostics.push({
            severity: "error",
            code: "UNKNOWN_VARIABLE",
            message: `Unknown variable "${node.name}".`,
            start: node.start,
            end: node.end,
          });
        }
        return;
      }

      case "unary":
        walk(node.operand);
        return;

      case "binary":
        walk(node.left);
        walk(node.right);
        return;

      case "call": {
        const def = FORMULA_FUNCTION_MAP.get(node.name);
        if (!def) {
          diagnostics.push({
            severity: "error",
            code: "UNKNOWN_FUNCTION",
            message: `Unknown function "${node.name}".`,
            start: node.start,
            end: node.end,
          });
        } else {
          if (node.args.length < def.minArgs) {
            diagnostics.push({
              severity: "error",
              code: "TOO_FEW_ARGS",
              message: `${def.name} expects at least ${def.minArgs} argument(s).`,
              start: node.start,
              end: node.end,
            });
          } else if (def.maxArgs !== null && node.args.length > def.maxArgs) {
            diagnostics.push({
              severity: "error",
              code: "TOO_MANY_ARGS",
              message: `${def.name} accepts at most ${def.maxArgs} argument(s).`,
              start: node.start,
              end: node.end,
            });
          }

          const tableArgIdx =
            def.name === "VLOOKUP"
              ? 1
              : def.name === "BRACKET_PROGRESSIVE"
                ? 0
                : -1;
          if (
            knownTables &&
            tableArgIdx !== -1 &&
            node.args.length > tableArgIdx
          ) {
            const tableArg = node.args[tableArgIdx];
            if (
              tableArg.type === "literal" &&
              tableArg.valueType === "string"
            ) {
              const tableId = String(tableArg.value);
              if (!knownTables.has(tableId)) {
                diagnostics.push({
                  severity: "error",
                  code: "UNKNOWN_TABLE",
                  message: `Unknown lookup table "${tableId}".`,
                  start: tableArg.start,
                  end: tableArg.end,
                });
              }
            }
          }
        }

        for (const arg of node.args) {
          walk(arg);
        }
        return;
      }

      case "literal":
        return;
    }
  };

  walk(ast);
  return diagnostics;
}

export function detectFormulaCycles(
  items: FormulaDependencyItem[],
): FormulaCycleResult {
  const graph = new Map<string, string[]>();
  const validKeys = new Set(items.map((item) => item.key));

  for (const item of items) {
    const parsed = parseFormula(item.expression);
    const deps = extractFormulaVariables(parsed.ast).filter((dep) =>
      validKeys.has(dep),
    );
    graph.set(item.key, deps);
  }

  const visited = new Set<string>();
  const inStack = new Set<string>();
  const path: string[] = [];

  const dfs = (node: string): string[] | null => {
    visited.add(node);
    inStack.add(node);
    path.push(node);

    const neighbors = graph.get(node) ?? [];
    for (const next of neighbors) {
      if (!visited.has(next)) {
        const found = dfs(next);
        if (found) return found;
      } else if (inStack.has(next)) {
        const cycleStart = path.indexOf(next);
        return [...path.slice(cycleStart), next];
      }
    }

    path.pop();
    inStack.delete(node);
    return null;
  };

  for (const key of validKeys) {
    if (!visited.has(key)) {
      const cycle = dfs(key);
      if (cycle) {
        return { hasCycle: true, cycle };
      }
    }
  }

  return { hasCycle: false, cycle: [] };
}
