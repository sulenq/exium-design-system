// src/design-system/components/formula-builder/utils/formula.hint.ts

import { FORMULA_FUNCTION_MAP } from "@/design-system/components/formula-builder/constants/formula.functions";
import type { FormulaFunctionHint } from "@/design-system/components/formula-builder/types/formula.type";

/**
 * Finds the innermost function call enclosing `cursorPos` and counts which
 * argument slot (0-based) the cursor is currently inside.
 */
export function getActiveFunctionHint(
  expression: string,
  cursorPos: number,
): FormulaFunctionHint | null {
  const clamped = Math.max(0, Math.min(cursorPos, expression.length));
  let depth = 0;
  let commaCount = 0;
  let inQuote: '"' | "'" | null = null;

  for (let i = clamped - 1; i >= 0; i -= 1) {
    const ch = expression[i];
    const prev = i > 0 ? expression[i - 1] : "";

    if ((ch === '"' || ch === "'") && prev !== "\\") {
      if (inQuote === ch) {
        inQuote = null;
      } else if (inQuote === null) {
        inQuote = ch;
      }
      continue;
    }

    if (inQuote !== null) continue;

    if (ch === ")") {
      depth += 1;
      continue;
    }

    if (ch === "(") {
      if (depth > 0) {
        depth -= 1;
        continue;
      }

      // Walk backwards across optional whitespace and function identifier
      let end = i;
      while (end > 0 && /\s/.test(expression[end - 1])) {
        end -= 1;
      }
      let start = end;
      while (start > 0 && /[a-zA-Z0-9_]/.test(expression[start - 1])) {
        start -= 1;
      }

      const fnName = expression.slice(start, end).toUpperCase();
      const def = FORMULA_FUNCTION_MAP.get(fnName);
      if (!def) return null;

      return {
        name: def.name,
        signature: def.signature,
        description: def.description,
        activeArgIndex: commaCount,
      };
    }

    if (ch === "," && depth === 0) {
      commaCount += 1;
    }
  }

  return null;
}

/**
 * Detects if the cursor is inside the first quoted string argument of a lookup
 * function (LOOKUP_TABLE or BRACKET_PROGRESSIVE) and returns the typed query
 * plus replacement range so autocomplete can trigger immediately after `"`.
 */
export function getLookupTableQueryContext(
  expression: string,
  cursorPos: number,
): { start: number; end: number; query: string } | null {
  const before = expression.slice(0, Math.max(0, Math.min(cursorPos, expression.length)));
  const match = /(LOOKUP_TABLE|BRACKET_PROGRESSIVE)\s*\(\s*(["'])([^"']*)$/i.exec(
    before,
  );
  if (!match) return null;

  const query = match[3];
  return {
    start: cursorPos - query.length,
    end: cursorPos,
    query,
  };
}

