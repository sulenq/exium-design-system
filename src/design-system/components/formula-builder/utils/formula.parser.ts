// src/design-system/components/formula-builder/utils/formula.parser.ts

import type {
  FormulaAstNode,
  FormulaParseResult,
  FormulaParserState,
  FormulaToken,
} from "@/design-system/components/formula-builder/types/formula.type";
import { tokenizeFormula } from "@/design-system/components/formula-builder/utils/formula.tokenizer";
import { isEmptyArray } from "@/shared/utils/data/array";

function peek(state: FormulaParserState): FormulaToken | undefined {
  return state.tokens[state.index];
}

function advance(state: FormulaParserState): FormulaToken | undefined {
  const token = state.tokens[state.index];
  if (token) state.index += 1;
  return token;
}

function matchOperator(
  state: FormulaParserState,
  ...ops: string[]
): FormulaToken | null {
  const token = peek(state);
  if (token && token.kind === "operator" && ops.includes(token.value)) {
    state.index += 1;
    return token;
  }
  return null;
}

function matchParen(
  state: FormulaParserState,
  paren: "(" | ")",
): FormulaToken | null {
  const token = peek(state);
  if (token && token.kind === "paren" && token.value === paren) {
    state.index += 1;
    return token;
  }
  return null;
}

function matchComma(state: FormulaParserState): FormulaToken | null {
  const token = peek(state);
  if (token && token.kind === "comma") {
    state.index += 1;
    return token;
  }
  return null;
}

function parseOr(state: FormulaParserState): FormulaAstNode | null {
  let left = parseAnd(state);
  if (!left) return null;

  while (matchOperator(state, "OR", "||")) {
    const right = parseAnd(state);
    if (!right) {
      const prev = state.tokens[state.index - 1];
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: 'Expected expression after "OR".',
        start: prev?.start ?? 0,
        end: prev?.end ?? 0,
      });
      return null;
    }
    left = {
      type: "binary",
      operator: "OR",
      left,
      right,
      start: left.start,
      end: right.end,
    };
  }

  return left;
}

function parseAnd(state: FormulaParserState): FormulaAstNode | null {
  let left = parseEquality(state);
  if (!left) return null;

  while (matchOperator(state, "AND", "&&")) {
    const right = parseEquality(state);
    if (!right) {
      const prev = state.tokens[state.index - 1];
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: 'Expected expression after "AND".',
        start: prev?.start ?? 0,
        end: prev?.end ?? 0,
      });
      return null;
    }
    left = {
      type: "binary",
      operator: "AND",
      left,
      right,
      start: left.start,
      end: right.end,
    };
  }

  return left;
}

function parseEquality(state: FormulaParserState): FormulaAstNode | null {
  let left = parseComparison(state);
  if (!left) return null;

  let opToken = matchOperator(state, "==", "=", "!=");
  while (opToken) {
    const right = parseComparison(state);
    if (!right) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: `Expected expression after "${opToken.value}".`,
        start: opToken.start,
        end: opToken.end,
      });
      return null;
    }
    const operator = opToken.value === "!=" ? "!=" : "==";
    left = {
      type: "binary",
      operator,
      left,
      right,
      start: left.start,
      end: right.end,
    };
    opToken = matchOperator(state, "==", "=", "!=");
  }

  return left;
}

function parseComparison(state: FormulaParserState): FormulaAstNode | null {
  let left = parseAdditive(state);
  if (!left) return null;

  let opToken = matchOperator(state, "<", "<=", ">", ">=");
  while (opToken) {
    const right = parseAdditive(state);
    if (!right) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: `Expected expression after "${opToken.value}".`,
        start: opToken.start,
        end: opToken.end,
      });
      return null;
    }
    left = {
      type: "binary",
      operator: opToken.value as "<" | "<=" | ">" | ">=",
      left,
      right,
      start: left.start,
      end: right.end,
    };
    opToken = matchOperator(state, "<", "<=", ">", ">=");
  }

  return left;
}

function parseAdditive(state: FormulaParserState): FormulaAstNode | null {
  let left = parseMultiplicative(state);
  if (!left) return null;

  let opToken = matchOperator(state, "+", "-");
  while (opToken) {
    const right = parseMultiplicative(state);
    if (!right) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: `Expected expression after "${opToken.value}".`,
        start: opToken.start,
        end: opToken.end,
      });
      return null;
    }
    left = {
      type: "binary",
      operator: opToken.value as "+" | "-",
      left,
      right,
      start: left.start,
      end: right.end,
    };
    opToken = matchOperator(state, "+", "-");
  }

  return left;
}

function parseMultiplicative(state: FormulaParserState): FormulaAstNode | null {
  let left = parseUnary(state);
  if (!left) return null;

  let opToken = matchOperator(state, "*", "/", "%");
  while (opToken) {
    const right = parseUnary(state);
    if (!right) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: `Expected expression after "${opToken.value}".`,
        start: opToken.start,
        end: opToken.end,
      });
      return null;
    }
    left = {
      type: "binary",
      operator: opToken.value as "*" | "/" | "%",
      left,
      right,
      start: left.start,
      end: right.end,
    };
    opToken = matchOperator(state, "*", "/", "%");
  }

  return left;
}

function parseUnary(state: FormulaParserState): FormulaAstNode | null {
  const opToken = matchOperator(state, "-", "+", "NOT", "!");
  if (opToken) {
    const operand = parseUnary(state);
    if (!operand) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_EXPRESSION",
        message: `Expected expression after "${opToken.value}".`,
        start: opToken.start,
        end: opToken.end,
      });
      return null;
    }
    const operator =
      opToken.value === "!" ? "NOT" : (opToken.value as "-" | "+" | "NOT");
    return {
      type: "unary",
      operator,
      operand,
      start: opToken.start,
      end: operand.end,
    };
  }

  return parsePrimary(state);
}

function parsePrimary(state: FormulaParserState): FormulaAstNode | null {
  const token = peek(state);
  if (!token) {
    const last = state.tokens[state.tokens.length - 1];
    state.diagnostics.push({
      severity: "error",
      code: "UNEXPECTED_END",
      message: "Unexpected end of formula.",
      start: last?.end ?? 0,
      end: last?.end ?? 0,
    });
    return null;
  }

  if (token.kind === "number") {
    advance(state);
    return {
      type: "literal",
      value: Number(token.value),
      valueType: "number",
      start: token.start,
      end: token.end,
    };
  }

  if (token.kind === "string") {
    advance(state);
    return {
      type: "literal",
      value: token.value,
      valueType: "string",
      start: token.start,
      end: token.end,
    };
  }

  if (token.kind === "boolean") {
    advance(state);
    return {
      type: "literal",
      value: token.value.toUpperCase() === "TRUE",
      valueType: "boolean",
      start: token.start,
      end: token.end,
    };
  }

  if (token.kind === "function") {
    advance(state);
    const openParen = matchParen(state, "(");
    if (!openParen) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_PAREN",
        message: `Expected "(" after function "${token.value}".`,
        start: token.start,
        end: token.end,
      });
      return null;
    }

    const args: FormulaAstNode[] = [];
    if (!matchParen(state, ")")) {
      while (true) {
        const arg = parseOr(state);
        if (!arg) return null;
        args.push(arg);

        if (matchComma(state)) continue;

        const closeParen = matchParen(state, ")");
        if (!closeParen) {
          const current = peek(state);
          state.diagnostics.push({
            severity: "error",
            code: "EXPECTED_CLOSE_PAREN",
            message: `Expected ")" to close "${token.value}(...)".`,
            start: current?.start ?? token.start,
            end: current?.end ?? token.end,
          });
          return null;
        }

        return {
          type: "call",
          name: token.value.toUpperCase(),
          args,
          start: token.start,
          end: closeParen.end,
        };
      }
    }

    const closeToken = state.tokens[state.index - 1];
    return {
      type: "call",
      name: token.value.toUpperCase(),
      args,
      start: token.start,
      end: closeToken?.end ?? token.end,
    };
  }

  if (token.kind === "identifier") {
    advance(state);
    return {
      type: "variable",
      name: token.value,
      start: token.start,
      end: token.end,
    };
  }

  if (matchParen(state, "(")) {
    const inner = parseOr(state);
    if (!inner) return null;

    const closeParen = matchParen(state, ")");
    if (!closeParen) {
      state.diagnostics.push({
        severity: "error",
        code: "EXPECTED_CLOSE_PAREN",
        message: 'Expected closing ")".',
        start: token.start,
        end: token.end,
      });
      return null;
    }

    return {
      ...inner,
      start: token.start,
      end: closeParen.end,
    };
  }

  advance(state);
  state.diagnostics.push({
    severity: "error",
    code: "UNEXPECTED_TOKEN",
    message: `Unexpected token "${token.value}".`,
    start: token.start,
    end: token.end,
  });
  return null;
}

export function parseFormula(input: string): FormulaParseResult {
  const { tokens, diagnostics: lexerDiagnostics } = tokenizeFormula(input);

  if (isEmptyArray(tokens)) {
    return {
      ast: null,
      tokens,
      diagnostics: lexerDiagnostics,
    };
  }

  const state: FormulaParserState = {
    tokens,
    diagnostics: [...lexerDiagnostics],
    index: 0,
  };

  const ast = parseOr(state);

  if (ast && state.index < state.tokens.length) {
    const extra = state.tokens[state.index];
    state.diagnostics.push({
      severity: "error",
      code: "UNEXPECTED_TRAILING_TOKEN",
      message: `Unexpected token "${extra.value}".`,
      start: extra.start,
      end: extra.end,
    });
  }

  return {
    ast,
    tokens,
    diagnostics: state.diagnostics,
  };
}
