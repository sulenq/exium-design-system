// src/design-system/components/formula-builder/utils/formula.evaluator.ts

import type {
  FormulaAstNode,
  FormulaDiagnostic,
  FormulaEvalContext,
  FormulaEvalResult,
  FormulaEvalState,
  FormulaLookupRow,
  FormulaLookupTable,
  FormulaValue,
} from "@/design-system/components/formula-builder/types/formula.type";
import { parseFormula } from "@/design-system/components/formula-builder/utils/formula.parser";
import {
  extractFormulaVariables,
  validateFormulaAst,
} from "@/design-system/components/formula-builder/utils/formula.validator";

function toNumber(
  value: FormulaValue,
  node: FormulaAstNode,
  diagnostics: FormulaDiagnostic[],
): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  const parsed = Number(value);
  if (
    typeof value === "string" &&
    value.trim() !== "" &&
    Number.isFinite(parsed)
  ) {
    return parsed;
  }

  diagnostics.push({
    severity: "error",
    code: "TYPE_ERROR",
    message: `Expected a numeric value, got "${String(value)}".`,
    start: node.start,
    end: node.end,
  });
  return null;
}

function toBoolean(value: FormulaValue): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  return value.length > 0;
}

function roundWithMode(
  value: number,
  decimals: number,
  mode: "nearest" | "up" | "down",
): number {
  const factor = 10 ** Math.max(0, Math.trunc(decimals));
  if (mode === "nearest") {
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }
  if (mode === "up") {
    return value >= 0
      ? Math.ceil(value * factor) / factor
      : Math.floor(value * factor) / factor;
  }
  return value >= 0
    ? Math.floor(value * factor) / factor
    : Math.ceil(value * factor) / factor;
}

function resolveRowNumericValue(
  table: FormulaLookupTable,
  row: FormulaLookupRow,
  columnKey?: string,
): number | null {
  if (row.values) {
    const resolvedKey =
      columnKey ?? table.valueColumns?.[0]?.key ?? Object.keys(row.values)[0];
    if (resolvedKey && resolvedKey in row.values) {
      const candidate = row.values[resolvedKey];
      return typeof candidate === "number" && Number.isFinite(candidate)
        ? candidate
        : null;
    }
    if (columnKey) return null;
  }

  return typeof row.value === "number" && Number.isFinite(row.value)
    ? row.value
    : null;
}

function toNumericKey(key: FormulaLookupRow["key"]): number | null {
  if (typeof key === "number" && Number.isFinite(key)) return key;
  if (typeof key === "string" && key.trim() !== "") {
    const parsed = Number(key);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function evaluateVlookupExact(
  table: FormulaLookupTable,
  lookupValue: FormulaValue,
  columnKey?: string,
): { value: number; detail: string; missingColumn?: boolean } | null {
  const targetStr = String(lookupValue);
  for (const row of table.rows) {
    if (row.key === lookupValue || String(row.key) === targetStr) {
      const resolved = resolveRowNumericValue(table, row, columnKey);
      if (resolved === null) {
        return { value: 0, detail: "", missingColumn: true };
      }
      const colSuffix = columnKey ? ` [${columnKey}]` : "";
      return {
        value: resolved,
        detail: `${String(row.key)}${colSuffix} -> ${resolved}`,
      };
    }
  }
  return null;
}

function evaluateVlookupRange(
  table: FormulaLookupTable,
  inputValue: number,
  columnKey?: string,
): { value: number; detail: string; missingColumn?: boolean } | null {
  // Excel approximate match: sort numeric keys ascending, pick the largest key <= inputValue
  const numericRows = table.rows
    .map((row) => {
      const numericKey = toNumericKey(row.key);
      return numericKey === null ? null : { row, numericKey };
    })
    .filter(
      (entry): entry is { row: FormulaLookupRow; numericKey: number } =>
        entry !== null,
    )
    .sort((a, b) => a.numericKey - b.numericKey);

  let matched: { row: FormulaLookupRow; numericKey: number } | null = null;
  for (const entry of numericRows) {
    if (entry.numericKey <= inputValue) {
      matched = entry;
    } else {
      break;
    }
  }

  if (!matched) return null;

  const resolved = resolveRowNumericValue(table, matched.row, columnKey);
  if (resolved === null) {
    return { value: 0, detail: "", missingColumn: true };
  }
  const keyLabel = matched.row.label ?? `>= ${matched.numericKey}`;
  const colSuffix = columnKey ? ` [${columnKey}]` : "";
  return {
    value: resolved,
    detail: `${keyLabel}${colSuffix} -> ${resolved}`,
  };
}

function evaluateBracketProgressive(
  table: FormulaLookupTable,
  inputValue: number,
  columnKey?: string,
): { value: number; detail: string; missingColumn?: boolean } {
  if (inputValue <= 0) {
    return { value: 0, detail: "Input <= 0" };
  }

  let total = 0;
  const parts: string[] = [];
  const sortedRows = table.rows
    .map((row) => {
      const lower = toNumericKey(row.key);
      return lower === null ? null : { row, lower };
    })
    .filter(
      (entry): entry is { row: FormulaLookupRow; lower: number } =>
        entry !== null,
    )
    .sort((a, b) => a.lower - b.lower);

  for (let i = 0; i < sortedRows.length; i += 1) {
    const { row, lower } = sortedRows[i];
    const upper =
      i + 1 < sortedRows.length ? sortedRows[i + 1].lower : Infinity;
    if (inputValue <= lower) continue;

    const slice = Math.min(inputValue, upper) - lower;
    if (slice <= 0) continue;

    const rate = resolveRowNumericValue(table, row, columnKey);
    if (rate === null) {
      return { value: 0, detail: "", missingColumn: true };
    }

    const contribution = slice * rate;
    total += contribution;
    parts.push(`${slice} * ${rate} = ${contribution}`);
  }

  return {
    value: total,
    detail: parts.length > 0 ? parts.join(" + ") : "No matching brackets",
  };
}

function evalNode(
  node: FormulaAstNode,
  state: FormulaEvalState,
): FormulaValue | null {
  switch (node.type) {
    case "literal":
      return node.value;

    case "variable": {
      if (!(node.name in state.values)) {
        state.diagnostics.push({
          severity: "error",
          code: "MISSING_VALUE",
          message: `No value provided for variable "${node.name}".`,
          start: node.start,
          end: node.end,
        });
        return null;
      }
      const value = state.values[node.name];
      state.trace.push({
        expression: node.name,
        value,
        kind: "variable",
      });
      return value;
    }

    case "unary": {
      const operand = evalNode(node.operand, state);
      if (operand === null) return null;

      if (node.operator === "NOT") {
        return !toBoolean(operand);
      }

      const num = toNumber(operand, node.operand, state.diagnostics);
      if (num === null) return null;
      return node.operator === "-" ? -num : num;
    }

    case "binary": {
      if (node.operator === "AND") {
        const left = evalNode(node.left, state);
        if (left === null) return null;
        if (!toBoolean(left)) return false;
        const right = evalNode(node.right, state);
        if (right === null) return null;
        return toBoolean(right);
      }

      if (node.operator === "OR") {
        const left = evalNode(node.left, state);
        if (left === null) return null;
        if (toBoolean(left)) return true;
        const right = evalNode(node.right, state);
        if (right === null) return null;
        return toBoolean(right);
      }

      const left = evalNode(node.left, state);
      const right = evalNode(node.right, state);
      if (left === null || right === null) return null;

      if (node.operator === "==") return left === right;
      if (node.operator === "!=") return left !== right;

      const leftNum = toNumber(left, node.left, state.diagnostics);
      const rightNum = toNumber(right, node.right, state.diagnostics);
      if (leftNum === null || rightNum === null) return null;

      switch (node.operator) {
        case "+":
          return leftNum + rightNum;
        case "-":
          return leftNum - rightNum;
        case "*":
          return leftNum * rightNum;
        case "/":
          if (rightNum === 0) {
            state.diagnostics.push({
              severity: "error",
              code: "DIVISION_BY_ZERO",
              message: "Division by zero.",
              start: node.right.start,
              end: node.right.end,
            });
            return null;
          }
          return leftNum / rightNum;
        case "%":
          if (rightNum === 0) {
            state.diagnostics.push({
              severity: "error",
              code: "DIVISION_BY_ZERO",
              message: "Modulo by zero.",
              start: node.right.start,
              end: node.right.end,
            });
            return null;
          }
          return leftNum % rightNum;
        case "<":
          return leftNum < rightNum;
        case "<=":
          return leftNum <= rightNum;
        case ">":
          return leftNum > rightNum;
        case ">=":
          return leftNum >= rightNum;
      }
      return null;
    }

    case "call": {
      const name = node.name;

      // Lazy short-circuit for IF
      if (name === "IF") {
        if (node.args.length !== 3) return null;
        const cond = evalNode(node.args[0], state);
        if (cond === null) return null;
        const branchNode = toBoolean(cond) ? node.args[1] : node.args[2];
        const result = evalNode(branchNode, state);
        if (result !== null) {
          state.trace.push({
            expression: `IF(${String(cond)})`,
            value: result,
            kind: "call",
          });
        }
        return result;
      }

      if (name === "VLOOKUP") {
        if (node.args.length < 2 || node.args.length > 4) return null;
        const lookupVal = evalNode(node.args[0], state);
        const tableIdVal = evalNode(node.args[1], state);
        const columnVal =
          node.args.length >= 3 ? evalNode(node.args[2], state) : undefined;
        const rangeLookupVal =
          node.args.length === 4 ? evalNode(node.args[3], state) : undefined;
        if (
          lookupVal === null ||
          tableIdVal === null ||
          columnVal === null ||
          rangeLookupVal === null
        ) {
          return null;
        }

        const tableId = String(tableIdVal);
        const columnKey =
          columnVal !== undefined ? String(columnVal) : undefined;
        const table = state.tableMap.get(tableId);
        if (!table) {
          state.diagnostics.push({
            severity: "error",
            code: "UNKNOWN_TABLE",
            message: `Unknown lookup table "${tableId}".`,
            start: node.args[1].start,
            end: node.args[1].end,
          });
          return null;
        }

        // Excel default: rangeLookup = true (approximate/range match)
        const useExactMatch =
          rangeLookupVal !== undefined ? !toBoolean(rangeLookupVal) : false;

        const exprLabel = columnKey
          ? `${name}(${String(lookupVal)}, "${table.id}", "${columnKey}")`
          : `${name}(${String(lookupVal)}, "${table.id}")`;

        let match: {
          value: number;
          detail: string;
          missingColumn?: boolean;
        } | null;

        if (useExactMatch) {
          match = evaluateVlookupExact(table, lookupVal, columnKey);
        } else {
          const num = toNumber(lookupVal, node.args[0], state.diagnostics);
          if (num === null) return null;
          match = evaluateVlookupRange(table, num, columnKey);
        }

        if (!match) {
          state.diagnostics.push({
            severity: "error",
            code: "LOOKUP_NO_MATCH",
            message: `No matching row in "${table.id}" for value ${String(lookupVal)}.`,
            start: node.start,
            end: node.end,
          });
          return null;
        }
        if (match.missingColumn) {
          state.diagnostics.push({
            severity: "error",
            code: "UNKNOWN_COLUMN",
            message: `Unknown column "${columnKey}" in table "${table.id}".`,
            start: node.args[2]?.start ?? node.start,
            end: node.args[2]?.end ?? node.end,
          });
          return null;
        }
        state.trace.push({
          expression: exprLabel,
          value: match.value,
          kind: "lookup",
          detail: match.detail,
        });
        return match.value;
      }

      if (name === "BRACKET_PROGRESSIVE") {
        if (node.args.length < 2 || node.args.length > 3) return null;
        const tableIdVal = evalNode(node.args[0], state);
        const inputVal = evalNode(node.args[1], state);
        const columnVal =
          node.args.length === 3 ? evalNode(node.args[2], state) : undefined;
        if (tableIdVal === null || inputVal === null || columnVal === null) {
          return null;
        }

        const tableId = String(tableIdVal);
        const columnKey =
          columnVal !== undefined ? String(columnVal) : undefined;
        const table = state.tableMap.get(tableId);
        if (!table) {
          state.diagnostics.push({
            severity: "error",
            code: "UNKNOWN_TABLE",
            message: `Unknown lookup table "${tableId}".`,
            start: node.args[0].start,
            end: node.args[0].end,
          });
          return null;
        }

        const num = toNumber(inputVal, node.args[1], state.diagnostics);
        if (num === null) return null;

        const exprLabel = columnKey
          ? `${name}("${table.id}", ${num}, "${columnKey}")`
          : `${name}("${table.id}", ${num})`;

        const progressive = evaluateBracketProgressive(table, num, columnKey);
        if (progressive.missingColumn) {
          state.diagnostics.push({
            severity: "error",
            code: "UNKNOWN_COLUMN",
            message: `Unknown column "${columnKey}" in table "${table.id}".`,
            start: node.args[2]?.start ?? node.start,
            end: node.args[2]?.end ?? node.end,
          });
          return null;
        }
        state.trace.push({
          expression: exprLabel,
          value: progressive.value,
          kind: "lookup",
          detail: progressive.detail,
        });
        return progressive.value;
      }

      const numericArgs: number[] = [];
      for (const argNode of node.args) {
        const val = evalNode(argNode, state);
        if (val === null) return null;
        const num = toNumber(val, argNode, state.diagnostics);
        if (num === null) return null;
        numericArgs.push(num);
      }

      let result: number | null;
      switch (name) {
        case "MIN":
          result = numericArgs.length > 0 ? Math.min(...numericArgs) : null;
          break;
        case "MAX":
          result = numericArgs.length > 0 ? Math.max(...numericArgs) : null;
          break;
        case "SUM":
          result = numericArgs.reduce((acc, n) => acc + n, 0);
          break;
        case "AVG":
          result =
            numericArgs.length > 0
              ? numericArgs.reduce((acc, n) => acc + n, 0) / numericArgs.length
              : null;
          break;
        case "ABS":
          result = numericArgs.length === 1 ? Math.abs(numericArgs[0]) : null;
          break;
        case "CLAMP":
          result =
            numericArgs.length === 3
              ? Math.min(
                  Math.max(numericArgs[0], numericArgs[1]),
                  numericArgs[2],
                )
              : null;
          break;
        case "ROUND":
          result =
            numericArgs.length >= 1
              ? roundWithMode(numericArgs[0], numericArgs[1] ?? 0, "nearest")
              : null;
          break;
        case "ROUNDUP":
          result =
            numericArgs.length >= 1
              ? roundWithMode(numericArgs[0], numericArgs[1] ?? 0, "up")
              : null;
          break;
        case "ROUNDDOWN":
          result =
            numericArgs.length >= 1
              ? roundWithMode(numericArgs[0], numericArgs[1] ?? 0, "down")
              : null;
          break;
        default:
          return null;
      }

      if (result !== null) {
        state.trace.push({
          expression: `${name}(${numericArgs.join(", ")})`,
          value: result,
          kind: "call",
        });
      }
      return result;
    }
  }
}

export function evaluateFormula(
  expression: string,
  context: FormulaEvalContext,
): FormulaEvalResult {
  const {
    ast,
    tokens,
    diagnostics: parseDiagnostics,
  } = parseFormula(expression);
  const referencedVariables = extractFormulaVariables(ast);

  const validationDiagnostics = validateFormulaAst(ast, {
    variables: context.variables,
    lookupTables: context.lookupTables,
  });

  const diagnostics = [...parseDiagnostics, ...validationDiagnostics];
  const hasErrors = diagnostics.some((d) => d.severity === "error");

  if (!ast || hasErrors) {
    return {
      ok: false,
      value: null,
      ast,
      tokens,
      diagnostics,
      trace: [],
      referencedVariables,
    };
  }

  const state: FormulaEvalState = {
    values: context.values,
    tableMap: new Map((context.lookupTables ?? []).map((t) => [t.id, t])),
    diagnostics,
    trace: [],
  };

  const value = evalNode(ast, state);
  const evalHasErrors = state.diagnostics.some((d) => d.severity === "error");

  return {
    ok: !evalHasErrors && value !== null,
    value: evalHasErrors ? null : value,
    ast,
    tokens,
    diagnostics: state.diagnostics,
    trace: state.trace,
    referencedVariables,
  };
}
