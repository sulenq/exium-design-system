// src/design-system/components/formula-builder/utils/formula.tokenizer.ts

import type {
  FormulaDiagnostic,
  FormulaToken,
} from "@/design-system/components/formula-builder/types/formula.type";

const TWO_CHAR_OPERATORS = new Set(["==", "!=", "<=", ">=", "&&", "||"]);
const ONE_CHAR_OPERATORS = new Set([
  "+",
  "-",
  "*",
  "/",
  "%",
  "<",
  ">",
  "=",
  "!",
]);
const LOGICAL_KEYWORDS = new Set(["AND", "OR", "NOT"]);
const BOOLEAN_KEYWORDS = new Set(["TRUE", "FALSE"]);

function isWhitespace(ch: string): boolean {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r";
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

function isIdentifierStart(ch: string): boolean {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_";
}

function isIdentifierPart(ch: string): boolean {
  return isIdentifierStart(ch) || isDigit(ch) || ch === ".";
}

function peekNextNonWhitespace(input: string, from: number): string {
  let idx = from;
  while (idx < input.length && isWhitespace(input[idx])) {
    idx += 1;
  }
  return input[idx] ?? "";
}

export function tokenizeFormula(input: string): {
  tokens: FormulaToken[];
  diagnostics: FormulaDiagnostic[];
} {
  const tokens: FormulaToken[] = [];
  const diagnostics: FormulaDiagnostic[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    const ch = input[cursor];

    if (isWhitespace(ch)) {
      cursor += 1;
      continue;
    }

    // String literal (single or double quotes)
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const start = cursor;
      cursor += 1;
      let raw = "";
      let closed = false;

      while (cursor < input.length) {
        const current = input[cursor];
        if (current === "\\" && cursor + 1 < input.length) {
          raw += input[cursor + 1];
          cursor += 2;
          continue;
        }
        if (current === quote) {
          closed = true;
          cursor += 1;
          break;
        }
        raw += current;
        cursor += 1;
      }

      if (!closed) {
        diagnostics.push({
          severity: "error",
          code: "UNTERMINATED_STRING",
          message: "Unterminated string literal.",
          start,
          end: cursor,
        });
      }

      tokens.push({ kind: "string", value: raw, start, end: cursor });
      continue;
    }

    // Number literal (integer or decimal)
    if (
      isDigit(ch) ||
      (ch === "." && cursor + 1 < input.length && isDigit(input[cursor + 1]))
    ) {
      const start = cursor;
      let hasDot = false;

      while (cursor < input.length) {
        const current = input[cursor];
        if (current === ".") {
          if (hasDot) break;
          hasDot = true;
          cursor += 1;
          continue;
        }
        if (!isDigit(current)) break;
        cursor += 1;
      }

      tokens.push({
        kind: "number",
        value: input.slice(start, cursor),
        start,
        end: cursor,
      });
      continue;
    }

    // Two-character operator
    const twoChar = input.slice(cursor, cursor + 2);
    if (TWO_CHAR_OPERATORS.has(twoChar)) {
      tokens.push({
        kind: "operator",
        value: twoChar,
        start: cursor,
        end: cursor + 2,
      });
      cursor += 2;
      continue;
    }

    // Single-character operator
    if (ONE_CHAR_OPERATORS.has(ch)) {
      tokens.push({
        kind: "operator",
        value: ch,
        start: cursor,
        end: cursor + 1,
      });
      cursor += 1;
      continue;
    }

    // Parentheses
    if (ch === "(" || ch === ")") {
      tokens.push({
        kind: "paren",
        value: ch,
        start: cursor,
        end: cursor + 1,
      });
      cursor += 1;
      continue;
    }

    // Argument separator
    if (ch === ",") {
      tokens.push({
        kind: "comma",
        value: ch,
        start: cursor,
        end: cursor + 1,
      });
      cursor += 1;
      continue;
    }

    // Identifier, boolean, logical keyword, or function name
    if (isIdentifierStart(ch)) {
      const start = cursor;
      cursor += 1;
      while (cursor < input.length && isIdentifierPart(input[cursor])) {
        cursor += 1;
      }
      const raw = input.slice(start, cursor);
      const upper = raw.toUpperCase();

      if (BOOLEAN_KEYWORDS.has(upper)) {
        tokens.push({ kind: "boolean", value: raw, start, end: cursor });
        continue;
      }

      if (LOGICAL_KEYWORDS.has(upper)) {
        tokens.push({ kind: "operator", value: upper, start, end: cursor });
        continue;
      }

      const isCall = peekNextNonWhitespace(input, cursor) === "(";
      tokens.push({
        kind: isCall ? "function" : "identifier",
        value: raw,
        start,
        end: cursor,
      });
      continue;
    }

    // Unrecognized character
    diagnostics.push({
      severity: "error",
      code: "UNEXPECTED_CHARACTER",
      message: `Unexpected character "${ch}".`,
      start: cursor,
      end: cursor + 1,
    });
    tokens.push({
      kind: "unknown",
      value: ch,
      start: cursor,
      end: cursor + 1,
    });
    cursor += 1;
  }

  return { tokens, diagnostics };
}
