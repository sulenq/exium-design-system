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
  const stack: Array<{ fnName: string | null; argIndex: number }> = [];
  let inQuote: '"' | "'" | null = null;

  for (let i = 0; i < clamped; i += 1) {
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

    if (ch === "(") {
      let end = i;
      while (end > 0 && /\s/.test(expression[end - 1])) {
        end -= 1;
      }
      let start = end;
      while (start > 0 && /[a-zA-Z0-9_]/.test(expression[start - 1])) {
        start -= 1;
      }
      const rawName = expression.slice(start, end).toUpperCase();
      stack.push({
        fnName: FORMULA_FUNCTION_MAP.has(rawName) ? rawName : null,
        argIndex: 0,
      });
      continue;
    }

    if (ch === ",") {
      const top = stack[stack.length - 1];
      if (top) {
        top.argIndex += 1;
      }
      continue;
    }

    if (ch === ")") {
      stack.pop();
    }
  }

  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const entry = stack[i];
    if (!entry.fnName) continue;
    const def = FORMULA_FUNCTION_MAP.get(entry.fnName);
    if (!def) continue;

    return {
      name: def.name,
      signature: def.signature,
      description: def.description,
      activeArgIndex: entry.argIndex,
    };
  }

  return null;
}

/**
 * Detects if the cursor is inside the quoted tableId argument of a lookup
 * function (VLOOKUP arg 1 or BRACKET_PROGRESSIVE arg 0) and returns the typed
 * query plus replacement range so autocomplete can trigger immediately after `"`.
 */
export function getLookupTableQueryContext(
  expression: string,
  cursorPos: number,
): { start: number; end: number; query: string } | null {
  const clamped = Math.max(0, Math.min(cursorPos, expression.length));
  const before = expression.slice(0, clamped);
  const match = /(?:^|[(,])\s*(["'])([^"']*)$/.exec(before);
  if (!match) return null;

  // Strip the unclosed quote literal before resolving the enclosing function call
  const quoteStart = clamped - match[2].length - 1;
  const hint = getActiveFunctionHint(before.slice(0, quoteStart), quoteStart);
  if (!hint) return null;

  const expectedArgIndex =
    hint.name === "VLOOKUP" ? 1 : hint.name === "BRACKET_PROGRESSIVE" ? 0 : -1;
  if (expectedArgIndex === -1 || hint.activeArgIndex !== expectedArgIndex) {
    return null;
  }

  const query = match[2];
  return {
    start: clamped - query.length,
    end: clamped,
    query,
  };
}
