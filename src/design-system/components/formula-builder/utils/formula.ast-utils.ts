// src/design-system/components/formula-builder/utils/formula.ast-utils.ts

import type {
  FormulaAstNode,
  FormulaLookupRenameResult,
  FormulaLookupRenameSpec,
} from "@/design-system/components/formula-builder/types/formula.type";
import { parseFormula } from "@/design-system/components/formula-builder/utils/formula.parser";

const BINARY_PRECEDENCE: Record<string, number> = {
  OR: 1,
  AND: 2,
  "==": 3,
  "!=": 3,
  "<": 4,
  "<=": 4,
  ">": 4,
  ">=": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
  "%": 6,
};

/**
 * Converts an AST back into a syntactically valid formula string,
 * adding parentheses only where operator precedence requires them.
 */
export function astToFormula(
  node: FormulaAstNode,
  parentPrecedence = 0,
  isRightOperand = false,
): string {
  switch (node.type) {
    case "literal":
      if (node.valueType === "string") {
        return `"${String(node.value).replace(/"/g, '\\"')}"`;
      }
      return String(node.value);

    case "variable":
      return node.name;

    case "unary": {
      const inner = astToFormula(node.operand, 7, false);
      if (node.operator === "NOT") {
        return `NOT ${inner}`;
      }
      return `${node.operator}${inner}`;
    }

    case "binary": {
      const prec = BINARY_PRECEDENCE[node.operator] ?? 0;
      const left = astToFormula(node.left, prec, false);
      const right = astToFormula(node.right, prec, true);
      const expr = `${left} ${node.operator} ${right}`;
      const needsParens =
        prec < parentPrecedence ||
        (prec === parentPrecedence && isRightOperand);
      return needsParens ? `(${expr})` : expr;
    }

    case "call": {
      const args = node.args.map((arg) => astToFormula(arg, 0, false));
      return `${node.name}(${args.join(", ")})`;
    }
  }
}

export function createNumberNode(value = 0): FormulaAstNode {
  return {
    type: "literal",
    value,
    valueType: "number",
    start: 0,
    end: 0,
  };
}

export function createStringNode(value = ""): FormulaAstNode {
  return {
    type: "literal",
    value,
    valueType: "string",
    start: 0,
    end: 0,
  };
}

export function createVariableNode(name: string): FormulaAstNode {
  return {
    type: "variable",
    name,
    start: 0,
    end: 0,
  };
}

export function createFunctionNode(
  fnName: string,
  firstArg: FormulaAstNode,
  firstTableId?: string,
): FormulaAstNode {
  const upper = fnName.toUpperCase();
  switch (upper) {
    case "IF":
      return {
        type: "call",
        name: "IF",
        args: [
          {
            type: "binary",
            operator: ">",
            left: firstArg,
            right: createNumberNode(0),
            start: 0,
            end: 0,
          },
          firstArg,
          createNumberNode(0),
        ],
        start: 0,
        end: 0,
      };
    case "ROUND":
    case "ROUNDUP":
    case "ROUNDDOWN":
      return {
        type: "call",
        name: upper,
        args: [firstArg, createNumberNode(0)],
        start: 0,
        end: 0,
      };
    case "VLOOKUP":
      return {
        type: "call",
        name: "VLOOKUP",
        args: [firstArg, createStringNode(firstTableId ?? "")],
        start: 0,
        end: 0,
      };
    case "BRACKET_PROGRESSIVE":
      return {
        type: "call",
        name: upper,
        args: [createStringNode(firstTableId ?? ""), firstArg],
        start: 0,
        end: 0,
      };
    case "CLAMP":
      return {
        type: "call",
        name: "CLAMP",
        args: [firstArg, createNumberNode(0), createNumberNode(100)],
        start: 0,
        end: 0,
      };
    case "MIN":
    case "MAX":
    case "SUM":
    case "AVG":
      return {
        type: "call",
        name: upper,
        args: [firstArg, createNumberNode(0)],
        start: 0,
        end: 0,
      };
    default:
      return {
        type: "call",
        name: upper,
        args: [firstArg],
        start: 0,
        end: 0,
      };
  }
}

export function replaceAstNodeAtPath(
  root: FormulaAstNode,
  path: number[],
  updater: (target: FormulaAstNode) => FormulaAstNode,
): FormulaAstNode {
  if (path.length === 0) {
    return updater(root);
  }

  const [head, ...rest] = path;

  switch (root.type) {
    case "unary":
      return {
        ...root,
        operand: replaceAstNodeAtPath(root.operand, rest, updater),
      };

    case "binary":
      if (head === 0) {
        return {
          ...root,
          left: replaceAstNodeAtPath(root.left, rest, updater),
        };
      }
      return {
        ...root,
        right: replaceAstNodeAtPath(root.right, rest, updater),
      };

    case "call":
      return {
        ...root,
        args: root.args.map((arg, idx) =>
          idx === head ? replaceAstNodeAtPath(arg, rest, updater) : arg,
        ),
      };

    default:
      return root;
  }
}

export function getFunctionArgLabels(fnName: string): string[] {
  switch (fnName.toUpperCase()) {
    case "IF":
      return ["condition", "then", "else"];
    case "ROUND":
    case "ROUNDUP":
    case "ROUNDDOWN":
      return ["value", "decimals"];
    case "CLAMP":
      return ["value", "min", "max"];
    case "VLOOKUP":
      return ["lookupValue", "table", "column", "rangeLookup"];
    case "BRACKET_PROGRESSIVE":
      return ["table", "value", "column"];
    default:
      return [];
  }
}

/**
 * Rewrites literal table ID and column key references inside VLOOKUP and
 * BRACKET_PROGRESSIVE calls using the AST (never mutates unrelated strings).
 */
export function renameFormulaLookupRefs(
  expression: string,
  renameSpec: FormulaLookupRenameSpec,
): FormulaLookupRenameResult {
  const { oldTableId, newTableId, renamedColumns } = renameSpec;
  const colMap = new Map(
    renamedColumns
      .filter((item) => item.oldKey !== item.newKey)
      .map((item) => [item.oldKey, item.newKey]),
  );
  const tableRenamed = oldTableId !== newTableId;

  if (!tableRenamed && colMap.size === 0) {
    return { expression, changed: false };
  }

  const { ast, diagnostics } = parseFormula(expression);
  if (!ast || diagnostics.some((d) => d.severity === "error")) {
    return { expression, changed: false };
  }

  let changed = false;

  const visit = (node: FormulaAstNode): FormulaAstNode => {
    switch (node.type) {
      case "unary":
        return { ...node, operand: visit(node.operand) };
      case "binary":
        return { ...node, left: visit(node.left), right: visit(node.right) };
      case "call": {
        const upper = node.name.toUpperCase();
        const isVlookup = upper === "VLOOKUP";
        const isBracket = upper === "BRACKET_PROGRESSIVE";

        if (!isVlookup && !isBracket) {
          return { ...node, args: node.args.map(visit) };
        }

        const tableIdx = isVlookup ? 1 : 0;
        const colIdx = isVlookup ? 2 : 2;
        const tableArg = node.args[tableIdx];
        const matchesTable =
          tableArg?.type === "literal" &&
          tableArg.valueType === "string" &&
          String(tableArg.value) === oldTableId;

        const nextArgs = node.args.map((arg, idx) => {
          if (matchesTable && idx === tableIdx && tableRenamed) {
            changed = true;
            return { ...arg, value: newTableId };
          }
          if (
            matchesTable &&
            idx === colIdx &&
            arg.type === "literal" &&
            arg.valueType === "string"
          ) {
            const nextCol = colMap.get(String(arg.value));
            if (nextCol) {
              changed = true;
              return { ...arg, value: nextCol };
            }
          }
          return visit(arg);
        });

        return { ...node, args: nextArgs };
      }
      default:
        return node;
    }
  };

  const nextAst = visit(ast);
  if (!changed) {
    return { expression, changed: false };
  }
  return { expression: astToFormula(nextAst), changed: true };
}
