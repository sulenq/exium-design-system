// src/design-system/components/formula-builder/hooks/use-formula-editor.ts

import { FORMULA_FUNCTIONS } from "@/design-system/components/formula-builder/constants/formula.functions";
import type {
  FormulaDiagnostic,
  FormulaValue,
  FormulaVariable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaSuggestion,
  UseFormulaEditorOptions,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { evaluateFormula } from "@/design-system/components/formula-builder/utils/formula.evaluator";
import {
  getActiveFunctionHint,
  getLookupTableQueryContext,
} from "@/design-system/components/formula-builder/utils/formula.hint";
import { useCallback, useMemo, useRef, useState } from "react";

function buildDefaultSampleValues(
  variables: FormulaVariable[],
): Record<string, FormulaValue> {
  const defaults: Record<string, FormulaValue> = {};
  for (const variable of variables) {
    if (variable.sampleValue !== undefined) {
      defaults[variable.key] = variable.sampleValue;
    } else if (variable.type === "number") {
      defaults[variable.key] = 0;
    } else if (variable.type === "boolean") {
      defaults[variable.key] = false;
    } else {
      defaults[variable.key] = "";
    }
  }
  return defaults;
}

function getWordRangeBeforeCursor(
  text: string,
  cursor: number,
): { start: number; end: number; query: string } {
  let start = cursor;
  while (start > 0 && /[a-zA-Z0-9_.]/.test(text[start - 1])) {
    start -= 1;
  }
  return { start, end: cursor, query: text.slice(start, cursor) };
}

const MAX_HISTORY_SIZE = 100;

export function useFormulaEditor(options: UseFormulaEditorOptions = {}) {
  // Options
  const {
    value: controlledValue,
    defaultValue = "",
    onChange,
    variables = [],
    lookupTables = [],
    sampleValues: controlledSamples,
    onSampleValuesChange,
  } = options;

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // States
  const [internalValue, setInternalValue] = useState<string>(defaultValue);
  const [history, setHistory] = useState<{ past: string[]; future: string[] }>({
    past: [],
    future: [],
  });
  const [cursorPos, setCursorPos] = useState<number>(defaultValue.length);
  const [internalSamples, setInternalSamples] = useState<
    Record<string, FormulaValue>
  >(() => buildDefaultSampleValues(variables));

  // Derived Values
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;
  const isSamplesControlled = controlledSamples !== undefined;
  const sampleValues = useMemo(
    () => ({
      ...buildDefaultSampleValues(variables),
      ...(isSamplesControlled ? controlledSamples : internalSamples),
    }),
    [variables, isSamplesControlled, controlledSamples, internalSamples],
  );

  const evalResult = useMemo(
    () =>
      evaluateFormula(value, {
        values: sampleValues,
        variables,
        lookupTables,
      }),
    [value, sampleValues, variables, lookupTables],
  );

  const activeFunctionHint = useMemo(
    () => getActiveFunctionHint(value, cursorPos),
    [value, cursorPos],
  );

  const referencedVariables = useMemo(
    () =>
      variables.filter((v) => evalResult.referencedVariables.includes(v.key)),
    [variables, evalResult.referencedVariables],
  );

  const suggestions = useMemo<FormulaSuggestion[]>(() => {
    // Immediate lookup table suggestions right after typing `VLOOKUP(x, "` or `BRACKET_PROGRESSIVE("`
    const tableCtx = getLookupTableQueryContext(value, cursorPos);
    if (tableCtx) {
      const q = tableCtx.query.trim().toLowerCase();
      return lookupTables
        .filter(
          (table) =>
            !q ||
            table.id.toLowerCase().includes(q) ||
            table.label.toLowerCase().includes(q),
        )
        .map((table) => ({
          kind: "table" as const,
          label: table.id,
          insertText: `${table.id}"`,
          meta: "table",
          description: table.label,
        }))
        .slice(0, 8);
    }

    const { query } = getWordRangeBeforeCursor(value, cursorPos);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];

    const items: FormulaSuggestion[] = [];

    for (const variable of variables) {
      if (
        variable.key.toLowerCase().includes(trimmed) ||
        variable.label.toLowerCase().includes(trimmed)
      ) {
        items.push({
          kind: "variable",
          label: variable.key,
          insertText: variable.key,
          meta: variable.type,
          description: variable.label,
        });
      }
    }

    for (const fn of FORMULA_FUNCTIONS) {
      if (fn.name.toLowerCase().includes(trimmed)) {
        const snippet = `${fn.name}()`;
        items.push({
          kind: "function",
          label: fn.signature,
          insertText: snippet,
          cursorOffset: -1,
          meta: fn.category,
          description: fn.description,
        });
      }
    }

    for (const table of lookupTables) {
      if (
        table.id.toLowerCase().includes(trimmed) ||
        table.label.toLowerCase().includes(trimmed)
      ) {
        items.push({
          kind: "table",
          label: table.id,
          insertText: `"${table.id}"`,
          meta: "table",
          description: table.label,
        });
      }
    }

    return items.slice(0, 8);
  }, [value, cursorPos, variables, lookupTables]);

  // Handlers
  const applyRawValue = useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onChange?.(nextValue);
    },
    [isControlled, onChange],
  );

  const setValue = useCallback(
    (nextValue: string) => {
      if (nextValue === value) return;
      setHistory((prev) => ({
        past: [...prev.past.slice(-(MAX_HISTORY_SIZE - 1)), value],
        future: [],
      }));
      applyRawValue(nextValue);
    },
    [value, applyRawValue],
  );

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    if (history.past.length === 0) return;
    const previous = history.past[history.past.length - 1];
    setHistory((prev) => ({
      past: prev.past.slice(0, -1),
      future: [value, ...prev.future.slice(0, MAX_HISTORY_SIZE - 1)],
    }));
    applyRawValue(previous);
  }, [history.past, value, applyRawValue]);

  const redo = useCallback(() => {
    if (history.future.length === 0) return;
    const next = history.future[0];
    setHistory((prev) => ({
      past: [...prev.past.slice(-(MAX_HISTORY_SIZE - 1)), value],
      future: prev.future.slice(1),
    }));
    applyRawValue(next);
  }, [history.future, value, applyRawValue]);

  const focusCursorAt = useCallback((nextCursor: number) => {
    setCursorPos(nextCursor);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(nextCursor, nextCursor);
    });
  }, []);

  const insertText = useCallback(
    (snippet: string, cursorOffset = 0) => {
      const el = textareaRef.current;
      const start = el ? el.selectionStart : value.length;
      const end = el ? el.selectionEnd : value.length;
      const nextValue = value.slice(0, start) + snippet + value.slice(end);
      setValue(nextValue);
      focusCursorAt(start + snippet.length + cursorOffset);
    },
    [value, setValue, focusCursorAt],
  );

  const applySuggestion = useCallback(
    (suggestion: FormulaSuggestion) => {
      const el = textareaRef.current;
      const activeCursor = el ? el.selectionStart : cursorPos;
      const tableCtx = getLookupTableQueryContext(value, activeCursor);
      const range =
        tableCtx && suggestion.kind === "table"
          ? tableCtx
          : getWordRangeBeforeCursor(value, activeCursor);
      const nextValue =
        value.slice(0, range.start) +
        suggestion.insertText +
        value.slice(range.end);
      setValue(nextValue);
      focusCursorAt(
        range.start +
          suggestion.insertText.length +
          (suggestion.cursorOffset ?? 0),
      );
    },
    [value, cursorPos, setValue, focusCursorAt],
  );

  const setSampleValue = useCallback(
    (key: string, nextVal: FormulaValue) => {
      const next = { ...sampleValues, [key]: nextVal };
      if (!isSamplesControlled) {
        setInternalSamples(next);
      }
      onSampleValuesChange?.(next);
    },
    [sampleValues, isSamplesControlled, onSampleValuesChange],
  );

  const selectDiagnostic = useCallback((diagnostic: FormulaDiagnostic) => {
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(
        diagnostic.start,
        Math.max(diagnostic.end, diagnostic.start),
      );
      setCursorPos(diagnostic.start);
    });
  }, []);

  return {
    textareaRef,
    value,
    setValue,
    canUndo,
    canRedo,
    undo,
    redo,
    cursorPos,
    setCursorPos,
    evalResult,
    activeFunctionHint,
    referencedVariables,
    suggestions,
    sampleValues,
    setSampleValue,
    insertText,
    applySuggestion,
    selectDiagnostic,
  };
}
