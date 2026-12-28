// src/design-system/components/formula-builder/constants/formula.functions.ts

import type { FormulaFunctionDef } from "@/design-system/components/formula-builder/types/formula.type";

export const FORMULA_FUNCTIONS: FormulaFunctionDef[] = [
  {
    name: "IF",
    category: "logic",
    signature: "IF(condition, thenValue, elseValue)",
    description:
      "Returns thenValue when condition is true, otherwise returns elseValue.",
    example: "IF(amount > 1000, amount * 0.1, 0)",
    minArgs: 3,
    maxArgs: 3,
  },
  {
    name: "MIN",
    category: "aggregate",
    signature: "MIN(a, b, ...)",
    description: "Returns the smallest numeric value among arguments.",
    example: "MIN(value, 5000000)",
    minArgs: 1,
    maxArgs: null,
  },
  {
    name: "MAX",
    category: "aggregate",
    signature: "MAX(a, b, ...)",
    description: "Returns the largest numeric value among arguments.",
    example: "MAX(value - deduction, 0)",
    minArgs: 1,
    maxArgs: null,
  },
  {
    name: "SUM",
    category: "aggregate",
    signature: "SUM(a, b, ...)",
    description: "Returns the sum of all numeric arguments.",
    example: "SUM(base, allowance, bonus)",
    minArgs: 1,
    maxArgs: null,
  },
  {
    name: "AVG",
    category: "aggregate",
    signature: "AVG(a, b, ...)",
    description: "Returns the arithmetic mean of all numeric arguments.",
    example: "AVG(q1, q2, q3, q4)",
    minArgs: 1,
    maxArgs: null,
  },
  {
    name: "ABS",
    category: "math",
    signature: "ABS(value)",
    description: "Returns the absolute value of a number.",
    example: "ABS(actual - target)",
    minArgs: 1,
    maxArgs: 1,
  },
  {
    name: "CLAMP",
    category: "math",
    signature: "CLAMP(value, min, max)",
    description: "Restricts value to stay within the [min, max] range.",
    example: "CLAMP(score, 0, 100)",
    minArgs: 3,
    maxArgs: 3,
  },
  {
    name: "ROUND",
    category: "math",
    signature: "ROUND(value, [decimals])",
    description: "Rounds value to the nearest number of decimal places.",
    example: "ROUND(total, 0)",
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: "ROUNDUP",
    category: "math",
    signature: "ROUNDUP(value, [decimals])",
    description: "Rounds value up away from zero to the given decimals.",
    example: "ROUNDUP(rate * qty, 0)",
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: "ROUNDDOWN",
    category: "math",
    signature: "ROUNDDOWN(value, [decimals])",
    description: "Rounds value down toward zero to the given decimals.",
    example: "ROUNDDOWN(amount / 3, 2)",
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: "LOOKUP_TABLE",
    category: "lookup",
    signature: 'LOOKUP_TABLE("tableId", value, [columnKey])',
    description:
      "Finds the first row in a lookup table matching min <= value <= max and returns its value (or columnKey value).",
    example: 'LOOKUP_TABLE("tier_rate", gross, "tier_a")',
    minArgs: 2,
    maxArgs: 3,
  },
  {
    name: "BRACKET_PROGRESSIVE",
    category: "lookup",
    signature: 'BRACKET_PROGRESSIVE("tableId", value, [columnKey])',
    description:
      "Calculates a cumulative tiered total across ordered bracket rows (slice * row value).",
    example: 'BRACKET_PROGRESSIVE("progressive_tiers", taxable)',
    minArgs: 2,
    maxArgs: 3,
  },
];

export const FORMULA_FUNCTION_MAP = new Map<string, FormulaFunctionDef>(
  FORMULA_FUNCTIONS.map((def) => [def.name, def]),
);

export const FORMULA_OPERATORS = [
  { symbol: "+", label: "Add" },
  { symbol: "-", label: "Subtract" },
  { symbol: "*", label: "Multiply" },
  { symbol: "/", label: "Divide" },
  { symbol: "%", label: "Modulo" },
  { symbol: "(", label: "Open" },
  { symbol: ")", label: "Close" },
  { symbol: "==", label: "Equals" },
  { symbol: "!=", label: "Not equal" },
  { symbol: ">", label: "Greater" },
  { symbol: ">=", label: "Greater/eq" },
  { symbol: "<", label: "Less" },
  { symbol: "<=", label: "Less/eq" },
  { symbol: "AND", label: "And" },
  { symbol: "OR", label: "Or" },
  { symbol: "NOT", label: "Not" },
] as const;

