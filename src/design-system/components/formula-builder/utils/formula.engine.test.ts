// src/design-system/components/formula-builder/utils/formula.engine.test.ts

import { astToFormula } from "@/design-system/components/formula-builder/utils/formula.ast-utils";
import {
  blocksToFormula,
  createFunctionBlock,
  createGroupBlock,
  formulaToBlocks,
  insertBlockAtPointer,
  removeBlockAtPath,
} from "@/design-system/components/formula-builder/utils/formula.blocks";
import { evaluateFormula } from "@/design-system/components/formula-builder/utils/formula.evaluator";
import { parseFormula } from "@/design-system/components/formula-builder/utils/formula.parser";
import {
  createFormulaSnapshot,
  evaluateFormulaBatch,
  formatFormulaExpression,
  validateFormulaExpression,
} from "@/design-system/components/formula-builder/utils/formula.runner";
import { serializeFormulaTokens } from "@/design-system/components/formula-builder/utils/formula.serializer";
import { tokenizeFormula } from "@/design-system/components/formula-builder/utils/formula.tokenizer";
import {
  detectFormulaCycles,
  extractFormulaVariables,
} from "@/design-system/components/formula-builder/utils/formula.validator";
import type {
  FormulaLookupTable,
  FormulaVariable,
} from "@/design-system/components/formula-builder/types/formula.type";
import { describe, expect, it } from "vitest";

const SAMPLE_VARIABLES: FormulaVariable[] = [
  { key: "base", label: "Base Amount", type: "number", sampleValue: 10000000 },
  { key: "allowance", label: "Allowance", type: "number", sampleValue: 2000000 },
  { key: "bonus", label: "Bonus", type: "number", sampleValue: 0 },
  { key: "deduction", label: "Deduction", type: "number", sampleValue: 500000 },
  { key: "tier", label: "Tier", type: "string", sampleValue: "A" },
  { key: "active", label: "Active", type: "boolean", sampleValue: true },
];

const SAMPLE_TABLES: FormulaLookupTable[] = [
  {
    id: "tier_rate",
    label: "Tier Rate Table",
    rows: [
      { min: 0, max: 5400000, value: 0 },
      { min: 5400001, max: 10000000, value: 0.02 },
      { min: 10000001, max: 15000000, value: 0.05 },
      { min: 15000001, max: null, value: 0.1 },
    ],
  },
  {
    id: "progressive_tiers",
    label: "Progressive Tiers",
    rows: [
      { min: 0, max: 60000000, value: 0.05 },
      { min: 60000000, max: 250000000, value: 0.15 },
      { min: 250000000, max: 500000000, value: 0.25 },
      { min: 500000000, max: null, value: 0.3 },
    ],
  },
];

describe("formula.tokenizer", () => {
  it("tokenizes numbers, identifiers, functions, strings, and operators", () => {
    const { tokens, diagnostics } = tokenizeFormula(
      'IF(tier == "A" AND base > 1000.5, ROUND(base * 0.1, 0), 0)',
    );
    expect(diagnostics).toHaveLength(0);
    expect(tokens.some((t) => t.kind === "function" && t.value === "IF")).toBe(
      true,
    );
    expect(tokens.some((t) => t.kind === "string" && t.value === "A")).toBe(
      true,
    );
    expect(
      tokens.some((t) => t.kind === "operator" && t.value === "AND"),
    ).toBe(true);
    expect(
      tokens.some((t) => t.kind === "number" && t.value === "1000.5"),
    ).toBe(true);
  });

  it("reports unterminated string literals without throwing", () => {
    const { diagnostics } = tokenizeFormula('LOOKUP_TABLE("tier_rate, base)');
    expect(diagnostics.some((d) => d.code === "UNTERMINATED_STRING")).toBe(
      true,
    );
  });
});

describe("formula.parser", () => {
  it("respects operator precedence and parentheses", () => {
    const res = evaluateFormula("2 + 3 * 4", { values: {} });
    expect(res.ok).toBe(true);
    expect(res.value).toBe(14);

    const grouped = evaluateFormula("(2 + 3) * 4", { values: {} });
    expect(grouped.ok).toBe(true);
    expect(grouped.value).toBe(20);
  });

  it("handles unary minus and NOT operator", () => {
    expect(evaluateFormula("-5 + 12", { values: {} }).value).toBe(7);
    expect(evaluateFormula("NOT false", { values: {} }).value).toBe(true);
    expect(evaluateFormula("!(1 > 2)", { values: {} }).value).toBe(true);
  });

  it("reports syntax errors cleanly", () => {
    const parsed = parseFormula("(base + allowance");
    expect(parsed.ast).toBeNull();
    expect(parsed.diagnostics.some((d) => d.code === "EXPECTED_CLOSE_PAREN")).toBe(
      true,
    );
  });
});

describe("formula.evaluator", () => {
  it("evaluates arithmetic, comparisons, and IF short-circuiting", () => {
    const res = evaluateFormula(
      "IF(active AND base > 5000000, ROUND((base + allowance) * 0.1, 0), 1 / 0)",
      {
        values: {
          base: 10000000,
          allowance: 2000000,
          active: true,
        },
        variables: SAMPLE_VARIABLES,
      },
    );

    // False branch (1 / 0) must NOT execute when condition is true
    expect(res.ok).toBe(true);
    expect(res.value).toBe(1200000);
    expect(res.referencedVariables).toEqual(["active", "base", "allowance"]);
  });

  it("supports aggregate and math built-in functions", () => {
    expect(
      evaluateFormula("SUM(10, 20, 30) + AVG(4, 6)", { values: {} }).value,
    ).toBe(65);
    expect(evaluateFormula("MIN(base, 8000000)", { values: { base: 10000000 } }).value).toBe(
      8000000,
    );
    expect(evaluateFormula("MAX(bonus - deduction, 0)", { values: { bonus: 100, deduction: 500 } }).value).toBe(
      0,
    );
    expect(evaluateFormula("ABS(-42.5)", { values: {} }).value).toBe(42.5);
    expect(evaluateFormula("CLAMP(120, 0, 100)", { values: {} }).value).toBe(100);
    expect(evaluateFormula("ROUNDUP(10.12, 1)", { values: {} }).value).toBe(10.2);
    expect(evaluateFormula("ROUNDDOWN(10.99, 1)", { values: {} }).value).toBe(10.9);
  });

  it("evaluates LOOKUP_TABLE with range matching and trace output", () => {
    const res = evaluateFormula('ROUND((base + allowance) * LOOKUP_TABLE("tier_rate", base + allowance), 0)', {
      values: { base: 10000000, allowance: 2000000 },
      variables: SAMPLE_VARIABLES,
      lookupTables: SAMPLE_TABLES,
    });

    expect(res.ok).toBe(true);
    expect(res.value).toBe(600000);
    expect(res.trace.some((step) => step.kind === "lookup")).toBe(true);
  });

  it("evaluates BRACKET_PROGRESSIVE cumulatively across ordered tiers", () => {
    // 100M: 60M * 5% (3M) + 40M * 15% (6M) = 9M
    const res = evaluateFormula('BRACKET_PROGRESSIVE("progressive_tiers", base)', {
      values: { base: 100000000 },
      variables: SAMPLE_VARIABLES,
      lookupTables: SAMPLE_TABLES,
    });

    expect(res.ok).toBe(true);
    expect(res.value).toBe(9000000);
  });

  it("reports division by zero, unknown variables, unknown tables, and wrong arity", () => {
    const divZero = evaluateFormula("10 / 0", { values: {} });
    expect(divZero.ok).toBe(false);
    expect(divZero.diagnostics.some((d) => d.code === "DIVISION_BY_ZERO")).toBe(true);

    const unknownVar = evaluateFormula("missing + 1", {
      values: {},
      variables: SAMPLE_VARIABLES,
    });
    expect(unknownVar.ok).toBe(false);
    expect(unknownVar.diagnostics.some((d) => d.code === "UNKNOWN_VARIABLE")).toBe(true);

    const unknownTable = evaluateFormula('LOOKUP_TABLE("nope", base)', {
      values: { base: 100 },
      variables: SAMPLE_VARIABLES,
      lookupTables: SAMPLE_TABLES,
    });
    expect(unknownTable.ok).toBe(false);
    expect(unknownTable.diagnostics.some((d) => d.code === "UNKNOWN_TABLE")).toBe(true);

    const wrongArity = evaluateFormula("IF(true, 1)", { values: {} });
    expect(wrongArity.ok).toBe(false);
    expect(wrongArity.diagnostics.some((d) => d.code === "TOO_FEW_ARGS")).toBe(true);
  });
});

describe("formula.validator", () => {
  it("extracts unique referenced variables", () => {
    const parsed = parseFormula("base + allowance + base * 0.1");
    expect(extractFormulaVariables(parsed.ast)).toEqual(["base", "allowance"]);
  });

  it("detects circular dependencies across formulas", () => {
    const cyclic = detectFormulaCycles([
      { key: "gross", expression: "base + tax" },
      { key: "tax", expression: "gross * 0.1" },
    ]);
    expect(cyclic.hasCycle).toBe(true);
    expect(cyclic.cycle).toEqual(["gross", "tax", "gross"]);

    const acyclic = detectFormulaCycles([
      { key: "gross", expression: "base + allowance" },
      { key: "tax", expression: "gross * 0.1" },
      { key: "net", expression: "gross - tax" },
    ]);
    expect(acyclic.hasCycle).toBe(false);
    expect(acyclic.cycle).toEqual([]);
  });

  it("round-trips tokens cleanly with serializeFormulaTokens", () => {
    const expr = 'ROUND(gross * LOOKUP_TABLE("ter_a", gross), 0)';
    const { tokens } = tokenizeFormula(expr);
    expect(serializeFormulaTokens(tokens)).toBe(expr);
  });

  it("round-trips nested AST formulas with minimal parentheses via astToFormula", () => {
    const expr =
      'ROUND((base + allowance) * LOOKUP_TABLE("tier_rate", base + allowance), 0)';
    const { ast } = parseFormula(expr);
    expect(ast).not.toBeNull();
    expect(astToFormula(ast!)).toBe(expr);
  });

  it("supports left-to-right block building with auto-focus inside groups and functions", () => {
    // gaji_bruto * (valueA + valueB)
    let state = insertBlockAtPointer(
      [],
      { containerPath: [], index: 0 },
      { id: "b1", kind: "variable", name: "gaji_bruto" },
    );
    state = insertBlockAtPointer(state.blocks, state.pointer, {
      id: "b2",
      kind: "operator",
      value: "*",
    });
    state = insertBlockAtPointer(
      state.blocks,
      state.pointer,
      createGroupBlock(),
    );
    // Pointer must now be inside the group at index 0
    expect(state.pointer.containerPath).toHaveLength(1);
    state = insertBlockAtPointer(state.blocks, state.pointer, {
      id: "b3",
      kind: "variable",
      name: "valueA",
    });
    state = insertBlockAtPointer(state.blocks, state.pointer, {
      id: "b4",
      kind: "operator",
      value: "+",
    });
    state = insertBlockAtPointer(state.blocks, state.pointer, {
      id: "b5",
      kind: "variable",
      name: "valueB",
    });

    expect(blocksToFormula(state.blocks)).toBe(
      "gaji_bruto * (valueA + valueB)",
    );

    // Deleting only the "+" operator inside the group leaves neighbors intact
    const afterRemove = removeBlockAtPath(
      state.blocks,
      state.pointer.containerPath,
      1,
    );
    expect(blocksToFormula(afterRemove)).toBe("gaji_bruto * (valueA valueB)");

    // Function block auto-focuses into its first empty parameter slot
    const withFn = insertBlockAtPointer(
      [],
      { containerPath: [], index: 0 },
      createFunctionBlock("ROUND"),
    );
    expect(withFn.pointer).toEqual({
      containerPath: [{ blockIndex: 0, argIndex: 0 }],
      index: 0,
    });

    // Round-trip existing formula string into visual blocks and back
    const parsed = formulaToBlocks('ROUND(base * (allowance + 100), 0)');
    expect(blocksToFormula(parsed)).toBe("ROUND(base * (allowance + 100), 0)");
  });
});

describe("formula.runner", () => {
  it("validates expressions and extracts referenced variables and tables", () => {
    const res = validateFormulaExpression(
      'ROUND((base + allowance) * LOOKUP_TABLE("tier_rate", base + allowance), 0)',
      { variables: SAMPLE_VARIABLES, lookupTables: SAMPLE_TABLES },
    );
    expect(res.valid).toBe(true);
    expect(res.referencedVariables).toEqual(["base", "allowance"]);
    expect(res.referencedTables).toEqual(["tier_rate"]);

    const bad = validateFormulaExpression('LOOKUP_TABLE("missing", unknown_var)', {
      variables: SAMPLE_VARIABLES,
      lookupTables: SAMPLE_TABLES,
    });
    expect(bad.valid).toBe(false);
    expect(bad.diagnostics.length).toBeGreaterThanOrEqual(2);
  });

  it("formats valid expressions canonically and preserves invalid ones", () => {
    expect(formatFormulaExpression("  (base+allowance)* 0.1  ")).toBe(
      "(base + allowance) * 0.1",
    );
    expect(formatFormulaExpression("(base + ")).toBe("(base + ");
  });

  it("creates immutable snapshots containing only referenced lookup tables", () => {
    const snapshot = createFormulaSnapshot(
      'ROUND(base * LOOKUP_TABLE("tier_rate", base), 0)',
      SAMPLE_TABLES,
    );
    expect(snapshot.referencedVariables).toEqual(["base"]);
    expect(snapshot.referencedTables).toEqual(["tier_rate"]);
    expect(snapshot.lookupTables).toHaveLength(1);
    expect(snapshot.lookupTables[0].id).toBe("tier_rate");

    // Mutating original table must not affect the snapshot
    const originalVal = SAMPLE_TABLES[0].rows[0].value;
    snapshot.lookupTables[0].rows[0].value = 0.99;
    expect(SAMPLE_TABLES[0].rows[0].value).toBe(originalVal);
  });

  it("evaluates interdependent formula batches in topological order", () => {
    const batch = evaluateFormulaBatch(
      [
        { key: "net", expression: "gross - tax" },
        {
          key: "tax",
          expression: 'ROUND(gross * LOOKUP_TABLE("tier_rate", gross), 0)',
        },
        { key: "gross", expression: "base + allowance" },
      ],
      { base: 10000000, allowance: 2000000 },
      { variables: SAMPLE_VARIABLES, lookupTables: SAMPLE_TABLES },
    );

    expect(batch.ok).toBe(true);
    expect(batch.order).toEqual(["gross", "tax", "net"]);
    expect(batch.values.gross).toBe(12000000);
    expect(batch.values.tax).toBe(600000);
    expect(batch.values.net).toBe(11400000);

    const cyclic = evaluateFormulaBatch(
      [
        { key: "a", expression: "b + 1" },
        { key: "b", expression: "a + 1" },
      ],
      {},
    );
    expect(cyclic.ok).toBe(false);
    expect(cyclic.cycle).toEqual(["a", "b", "a"]);
  });
});

