// src/design-system/components/formula-builder/utils/formula.engine.test.ts

import {
  astToFormula,
  renameFormulaLookupRefs,
} from "@/design-system/components/formula-builder/utils/formula.ast-utils";
import { evaluateFormula } from "@/design-system/components/formula-builder/utils/formula.evaluator";
import {
  getActiveFunctionHint,
  getLookupTableQueryContext,
} from "@/design-system/components/formula-builder/utils/formula.hint";
import { parseFormula } from "@/design-system/components/formula-builder/utils/formula.parser";
import {
  createFormulaSnapshot,
  evaluateFormulaBatch,
  formatFormulaExpression,
  validateFormulaExpression,
} from "@/design-system/components/formula-builder/utils/formula.runner";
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
  {
    key: "allowance",
    label: "Allowance",
    type: "number",
    sampleValue: 2000000,
  },
  { key: "bonus", label: "Bonus", type: "number", sampleValue: 0 },
  { key: "deduction", label: "Deduction", type: "number", sampleValue: 500000 },
  { key: "tier", label: "Tier", type: "string", sampleValue: "A" },
  { key: "active", label: "Active", type: "boolean", sampleValue: true },
];

const SAMPLE_TABLES: FormulaLookupTable[] = [
  {
    id: "tier_rate",
    label: "Tier Rate Table",
    keyColumn: { key: "gross_income", label: "Gross Income" },
    valueColumns: [{ key: "rate", label: "Rate" }],
    rows: [
      { key: 0, values: { rate: 0 } },
      { key: 5400001, values: { rate: 0.02 } },
      { key: 10000001, values: { rate: 0.05 } },
      { key: 15000001, values: { rate: 0.1 } },
    ],
  },
  {
    id: "progressive_tiers",
    label: "Progressive Tiers",
    keyColumn: { key: "taxable_income", label: "Taxable Income" },
    valueColumns: [{ key: "rate", label: "Rate" }],
    rows: [
      { key: 0, values: { rate: 0.05 } },
      { key: 60000000, values: { rate: 0.15 } },
      { key: 250000000, values: { rate: 0.25 } },
      { key: 500000000, values: { rate: 0.3 } },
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
    expect(tokens.some((t) => t.kind === "operator" && t.value === "AND")).toBe(
      true,
    );
    expect(
      tokens.some((t) => t.kind === "number" && t.value === "1000.5"),
    ).toBe(true);
  });

  it("reports unterminated string literals without throwing", () => {
    const { diagnostics } = tokenizeFormula('VLOOKUP(base, "tier_rate)');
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
    expect(
      parsed.diagnostics.some((d) => d.code === "EXPECTED_CLOSE_PAREN"),
    ).toBe(true);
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
    expect(
      evaluateFormula("MIN(base, 8000000)", { values: { base: 10000000 } })
        .value,
    ).toBe(8000000);
    expect(
      evaluateFormula("MAX(bonus - deduction, 0)", {
        values: { bonus: 100, deduction: 500 },
      }).value,
    ).toBe(0);
    expect(evaluateFormula("ABS(-42.5)", { values: {} }).value).toBe(42.5);
    expect(evaluateFormula("CLAMP(120, 0, 100)", { values: {} }).value).toBe(
      100,
    );
    expect(evaluateFormula("ROUNDUP(10.12, 1)", { values: {} }).value).toBe(
      10.2,
    );
    expect(evaluateFormula("ROUNDDOWN(10.99, 1)", { values: {} }).value).toBe(
      10.9,
    );
  });

  it("evaluates VLOOKUP with range matching and trace output", () => {
    const res = evaluateFormula(
      'ROUND((base + allowance) * VLOOKUP(base + allowance, "tier_rate"), 0)',
      {
        values: { base: 10000000, allowance: 2000000 },
        variables: SAMPLE_VARIABLES,
        lookupTables: SAMPLE_TABLES,
      },
    );

    expect(res.ok).toBe(true);
    expect(res.value).toBe(600000);
    expect(res.trace.some((step) => step.kind === "lookup")).toBe(true);
  });

  it("evaluates VLOOKUP exact match on string keys", () => {
    const exactTables: FormulaLookupTable[] = [
      {
        id: "ptkp_table",
        label: "PTKP",
        keyColumn: { key: "ptkp_status", label: "PTKP Status" },
        valueColumns: [{ key: "amount", label: "Amount" }],
        rows: [
          { key: "TK/0", values: { amount: 54000000 } },
          { key: "K/1", values: { amount: 63000000 } },
        ],
      },
    ];

    // Excel exact match requires rangeLookup = false
    const matched = evaluateFormula(
      'VLOOKUP(tier, "ptkp_table", "amount", false)',
      {
        values: { tier: "K/1" },
        variables: SAMPLE_VARIABLES,
        lookupTables: exactTables,
      },
    );
    expect(matched.ok).toBe(true);
    expect(matched.value).toBe(63000000);

    // Explicit rangeLookup = true performs approximate match (largest key <= value)
    const explicitRange = evaluateFormula(
      'VLOOKUP(base + allowance, "tier_rate", "rate", true)',
      {
        values: { base: 10000000, allowance: 2000000 },
        variables: SAMPLE_VARIABLES,
        lookupTables: SAMPLE_TABLES,
      },
    );
    expect(explicitRange.ok).toBe(true);
    expect(explicitRange.value).toBe(0.05);

    const noMatch = evaluateFormula(
      'VLOOKUP("MISSING", "ptkp_table", "amount", false)',
      {
        values: {},
        variables: SAMPLE_VARIABLES,
        lookupTables: exactTables,
      },
    );
    expect(noMatch.ok).toBe(false);
    expect(noMatch.diagnostics.some((d) => d.code === "LOOKUP_NO_MATCH")).toBe(
      true,
    );
  });

  it("evaluates BRACKET_PROGRESSIVE cumulatively across ordered tiers", () => {
    // 100M: 60M * 5% (3M) + 40M * 15% (6M) = 9M
    const res = evaluateFormula(
      'BRACKET_PROGRESSIVE("progressive_tiers", base)',
      {
        values: { base: 100000000 },
        variables: SAMPLE_VARIABLES,
        lookupTables: SAMPLE_TABLES,
      },
    );

    expect(res.ok).toBe(true);
    expect(res.value).toBe(9000000);
  });

  it("reports division by zero, unknown variables, unknown tables, and wrong arity", () => {
    const divZero = evaluateFormula("10 / 0", { values: {} });
    expect(divZero.ok).toBe(false);
    expect(divZero.diagnostics.some((d) => d.code === "DIVISION_BY_ZERO")).toBe(
      true,
    );

    const unknownVar = evaluateFormula("missing + 1", {
      values: {},
      variables: SAMPLE_VARIABLES,
    });
    expect(unknownVar.ok).toBe(false);
    expect(
      unknownVar.diagnostics.some((d) => d.code === "UNKNOWN_VARIABLE"),
    ).toBe(true);

    const unknownTable = evaluateFormula('VLOOKUP(base, "nope")', {
      values: { base: 100 },
      variables: SAMPLE_VARIABLES,
      lookupTables: SAMPLE_TABLES,
    });
    expect(unknownTable.ok).toBe(false);
    expect(
      unknownTable.diagnostics.some((d) => d.code === "UNKNOWN_TABLE"),
    ).toBe(true);

    const wrongArity = evaluateFormula("IF(true, 1)", { values: {} });
    expect(wrongArity.ok).toBe(false);
    expect(wrongArity.diagnostics.some((d) => d.code === "TOO_FEW_ARGS")).toBe(
      true,
    );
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

  it("round-trips nested AST formulas with minimal parentheses via astToFormula", () => {
    const expr =
      'ROUND((base + allowance) * VLOOKUP(base + allowance, "tier_rate"), 0)';
    const { ast } = parseFormula(expr);
    expect(ast).not.toBeNull();
    expect(astToFormula(ast!)).toBe(expr);
  });

  it("detects active function hint and argument index at cursor", () => {
    const expr = "IF(base > 1000, ROUND(base * 0.1, 0), 0)";
    const inCond = getActiveFunctionHint(expr, 5);
    expect(inCond?.name).toBe("IF");
    expect(inCond?.activeArgIndex).toBe(0);

    const inRoundSecondArg = getActiveFunctionHint(expr, 35);
    expect(inRoundSecondArg?.name).toBe("ROUND");
    expect(inRoundSecondArg?.activeArgIndex).toBe(1);

    const inIfThirdArg = getActiveFunctionHint(expr, 38);
    expect(inIfThirdArg?.name).toBe("IF");
    expect(inIfThirdArg?.activeArgIndex).toBe(2);

    // Cursor placed inside a quoted string argument (e.g. "pph|21_ter")
    const vlookupExpr =
      'VLOOKUP(base_salary + fixed_allowance, "pph21_ter", "ter_a")';
    const insideTableName = getActiveFunctionHint(
      vlookupExpr,
      vlookupExpr.indexOf("21_ter"),
    );
    expect(insideTableName?.name).toBe("VLOOKUP");
    expect(insideTableName?.activeArgIndex).toBe(1);

    const insideColumnName = getActiveFunctionHint(
      vlookupExpr,
      vlookupExpr.indexOf("ter_a") + 3,
    );
    expect(insideColumnName?.name).toBe("VLOOKUP");
    expect(insideColumnName?.activeArgIndex).toBe(2);
  });

  it("detects lookup table quote context right after opening quote", () => {
    const afterQuote = 'VLOOKUP(ROUND(base, 0), "';
    expect(getLookupTableQueryContext(afterQuote, afterQuote.length)).toEqual({
      start: 25,
      end: 25,
      query: "",
    });

    const partial = 'BRACKET_PROGRESSIVE("prog';
    expect(getLookupTableQueryContext(partial, partial.length)).toEqual({
      start: 21,
      end: 25,
      query: "prog",
    });

    expect(getLookupTableQueryContext("base + allowance", 4)).toBeNull();
  });
});

describe("formula.runner", () => {
  it("validates expressions and extracts referenced variables and tables", () => {
    const res = validateFormulaExpression(
      'ROUND((base + allowance) * VLOOKUP(base + allowance, "tier_rate"), 0)',
      { variables: SAMPLE_VARIABLES, lookupTables: SAMPLE_TABLES },
    );
    expect(res.valid).toBe(true);
    expect(res.referencedVariables).toEqual(["base", "allowance"]);
    expect(res.referencedTables).toEqual(["tier_rate"]);

    const bad = validateFormulaExpression('VLOOKUP(unknown_var, "missing")', {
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
      'ROUND(base * VLOOKUP(base, "tier_rate"), 0)',
      SAMPLE_TABLES,
    );
    expect(snapshot.referencedVariables).toEqual(["base"]);
    expect(snapshot.referencedTables).toEqual(["tier_rate"]);
    expect(snapshot.lookupTables).toHaveLength(1);
    expect(snapshot.lookupTables[0].id).toBe("tier_rate");

    // Mutating original table must not affect the snapshot
    const originalVal = SAMPLE_TABLES[0].rows[0].values.rate;
    snapshot.lookupTables[0].rows[0].values.rate = 0.99;
    expect(SAMPLE_TABLES[0].rows[0].values.rate).toBe(originalVal);
  });

  it("evaluates interdependent formula batches in topological order", () => {
    const batch = evaluateFormulaBatch(
      [
        { key: "net", expression: "gross - tax" },
        {
          key: "tax",
          expression: 'ROUND(gross * VLOOKUP(gross, "tier_rate"), 0)',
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

  it("supports multi-column lookup tables with optional 3rd columnKey argument", () => {
    const multiTables: FormulaLookupTable[] = [
      {
        id: "multi_ter",
        label: "Multi Column TER",
        keyColumn: { key: "gross_income", label: "Gross Income" },
        valueColumns: [
          { key: "ter_a", label: "TER A" },
          { key: "ter_b", label: "TER B" },
        ],
        rows: [
          { key: 0, values: { ter_a: 0, ter_b: 0 } },
          { key: 5400001, values: { ter_a: 0.05, ter_b: 0.03 } },
        ],
      },
    ];

    const defaultCol = evaluateFormula('VLOOKUP(base, "multi_ter")', {
      values: { base: 10000000 },
      variables: SAMPLE_VARIABLES,
      lookupTables: multiTables,
    });
    expect(defaultCol.ok).toBe(true);
    expect(defaultCol.value).toBe(0.05);

    const colB = evaluateFormula('VLOOKUP(base, "multi_ter", "ter_b")', {
      values: { base: 10000000 },
      variables: SAMPLE_VARIABLES,
      lookupTables: multiTables,
    });
    expect(colB.ok).toBe(true);
    expect(colB.value).toBe(0.03);

    const badCol = evaluateFormula('VLOOKUP(base, "multi_ter", "ter_z")', {
      values: { base: 10000000 },
      variables: SAMPLE_VARIABLES,
      lookupTables: multiTables,
    });
    expect(badCol.ok).toBe(false);
    expect(badCol.diagnostics.some((d) => d.code === "UNKNOWN_COLUMN")).toBe(
      true,
    );

    // Snapshot deep-clones multi-column values
    const snap = createFormulaSnapshot(
      'VLOOKUP(base, "multi_ter", "ter_b")',
      multiTables,
    );
    snap.lookupTables[0].rows[1].values!.ter_b = 0.99;
    expect(multiTables[0].rows[1].values!.ter_b).toBe(0.03);
  });

  it("rewrites table ID and column key references safely via AST", () => {
    const vlookupRes = renameFormulaLookupRefs(
      'IF(tier == "pph21_ter", ROUND(base * VLOOKUP(base, "pph21_ter", "ter_a"), 0), 0)',
      {
        oldTableId: "pph21_ter",
        newTableId: "pph21_ter_2027",
        renamedColumns: [{ oldKey: "ter_a", newKey: "tarif_a" }],
      },
    );
    expect(vlookupRes.changed).toBe(true);
    // Unrelated string literal "pph21_ter" in `tier == "pph21_ter"` must NOT be mutated.
    expect(vlookupRes.expression).toBe(
      'IF(tier == "pph21_ter", ROUND(base * VLOOKUP(base, "pph21_ter_2027", "tarif_a"), 0), 0)',
    );

    const bracketRes = renameFormulaLookupRefs(
      'BRACKET_PROGRESSIVE("pph21_progresif", base, "tax_rate")',
      {
        oldTableId: "pph21_progresif",
        newTableId: "prog_2027",
        renamedColumns: [{ oldKey: "tax_rate", newKey: "rate" }],
      },
    );
    expect(bracketRes.changed).toBe(true);
    expect(bracketRes.expression).toBe(
      'BRACKET_PROGRESSIVE("prog_2027", base, "rate")',
    );

    const untouched = renameFormulaLookupRefs('VLOOKUP(base, "other", "x")', {
      oldTableId: "pph21_ter",
      newTableId: "pph21_ter_2027",
      renamedColumns: [{ oldKey: "ter_a", newKey: "tarif_a" }],
    });
    expect(untouched.changed).toBe(false);
    expect(untouched.expression).toBe('VLOOKUP(base, "other", "x")');
  });
});
