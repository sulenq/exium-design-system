// src/design-system/components/formula-builder/utils/formula.serializer.ts

import type { FormulaToken } from "@/design-system/components/formula-builder/types/formula.type";

function formatTokenText(token: FormulaToken): string {
  if (token.kind === "string") {
    return `"${token.value.replace(/"/g, '\\"')}"`;
  }
  return token.value;
}

/**
 * Serializes formula tokens back into a clean, readable expression string.
 * Keeps tight spacing around `(`, `)`, `,`, and function names, while spacing
 * binary operators cleanly.
 */
export function serializeFormulaTokens(tokens: FormulaToken[]): string {
  if (tokens.length === 0) return "";

  let out = "";
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;
    const text = formatTokenText(token);

    if (!prev) {
      out += text;
      continue;
    }

    const noSpaceAfterPrev =
      (prev.kind === "paren" && prev.value === "(") ||
      prev.kind === "function" ||
      (prev.kind === "operator" && prev.value === "!");

    const noSpaceBeforeCurr =
      (token.kind === "paren" && token.value === ")") ||
      token.kind === "comma" ||
      (prev.kind === "function" && token.kind === "paren" && token.value === "(");

    if (noSpaceAfterPrev || noSpaceBeforeCurr) {
      out += text;
    } else {
      out += ` ${text}`;
    }
  }

  return out;
}

