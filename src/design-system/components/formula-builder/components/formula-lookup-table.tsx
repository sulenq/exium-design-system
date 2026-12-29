// src/design-system/components/formula-builder/components/formula-lookup-table.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { ClipboardButton } from "@/design-system/components/data-display/clipboard/clipboard-button";
import { DataViewTable } from "@/design-system/components/data-display/data-view/data-view-table";
import type {
  FormattedListItem,
  FormattedTableHeader,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import type {
  FormulaLookupColumnRename,
  FormulaLookupMatchMode,
  FormulaLookupRenameSpec,
  FormulaLookupRow,
  FormulaLookupTable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaLookupDraftColumn,
  FormulaLookupDraftRow,
  FormulaLookupTableEditorProps,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { DateInput } from "@/design-system/components/input/date-input/date-input";
import { Field } from "@/design-system/components/input/field/field";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Textarea } from "@/design-system/components/input/textarea/textarea";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useAppConfigStore } from "@/design-system/stores/app-config-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatNumber } from "@/shared/utils/formatter/number.formatter";
import {
  FloppyDiskIcon,
  LockIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useMemo, useRef, useState } from "react";

const IDENTIFIER_KEY_REGEX = /^[a-z][a-z0-9_]*$/;

function getKeySyntaxError(rawKey: string): string | null {
  if (!rawKey || !IDENTIFIER_KEY_REGEX.test(rawKey)) {
    return t["formula_builder.err_invalid_key"]();
  }
  return null;
}

function getColumnKeyError(rawKey: string, otherKeys: string[]): string | null {
  if (!rawKey) return null;
  if (!IDENTIFIER_KEY_REGEX.test(rawKey)) {
    return t["formula_builder.err_invalid_key"]();
  }
  if (otherKeys.includes(rawKey)) {
    return t["formula_builder.err_duplicate_column_key"]();
  }
  return null;
}

function toDraftColumns(table: FormulaLookupTable): FormulaLookupDraftColumn[] {
  return table.valueColumns.map((col, idx) => ({
    id: `col-${idx}-${col.key}`,
    originalKey: col.key,
    key: col.key,
    label: col.label,
    suffix: col.suffix,
  }));
}

function toDraftRows(
  table: FormulaLookupTable,
  draftCols: FormulaLookupDraftColumn[],
): FormulaLookupDraftRow[] {
  return table.rows.map((row) => ({
    key: row.key,
    label: row.label,
    values: Object.fromEntries(
      draftCols.map((col) => [
        col.id,
        col.originalKey ? (row.values[col.originalKey] ?? 0) : 0,
      ]),
    ),
  }));
}

function inferMatchMode(table: FormulaLookupTable): FormulaLookupMatchMode {
  if (table.matchMode) return table.matchMode;
  if (
    !isEmptyArray(table.rows) &&
    table.rows.every((row) => typeof row.key === "number")
  ) {
    return "range";
  }
  return "exact";
}

function getRangeSuffixByRow(
  rows: Array<{ key: string | number | boolean }>,
  locale: string,
): string[] {
  const numericEntries = rows
    .map((row, idx) => {
      const raw = String(row.key).trim();
      const num = raw === "" ? NaN : Number(raw);
      return Number.isFinite(num) ? { idx, num } : null;
    })
    .filter((item): item is { idx: number; num: number } => item !== null)
    .sort((a, b) => a.num - b.num);

  const suffixes = new Array<string>(rows.length).fill("");
  for (let i = 0; i < numericEntries.length; i += 1) {
    const current = numericEntries[i];
    const next = numericEntries[i + 1];
    if (!next) {
      suffixes[current.idx] = ">= +∞";
    } else if (next.num > current.num) {
      const maxStr = formatNumber(next.num - 1, {
        locale,
        maximumFractionDigits: 4,
      });
      suffixes[current.idx] = `– ${maxStr}`;
    } else {
      suffixes[current.idx] = "";
    }
  }
  return suffixes;
}

function buildCommittedTable(
  draftId: string,
  draftLabel: string,
  draftMatchMode: FormulaLookupMatchMode,
  draftEffectiveFrom: string | undefined,
  draftDescription: string | undefined,
  draftKeyColKey: string,
  draftKeyColLabel: string,
  draftCols: FormulaLookupDraftColumn[],
  draftRows: FormulaLookupDraftRow[],
): FormulaLookupTable {
  return {
    id: draftId,
    label: draftLabel,
    matchMode: draftMatchMode,
    keyColumn: {
      key: draftKeyColKey,
      label: draftKeyColLabel.trim() || draftKeyColKey,
    },
    ...(draftDescription ? { description: draftDescription } : {}),
    ...(draftEffectiveFrom ? { effectiveFrom: draftEffectiveFrom } : {}),
    valueColumns: draftCols.map((col) => ({
      key: col.key,
      label: col.label.trim() || col.key,
      ...(col.suffix ? { suffix: col.suffix } : {}),
    })),
    rows: draftRows.map((row) => ({
      key: row.key,
      ...(row.label ? { label: row.label } : {}),
      values: Object.fromEntries(
        draftCols.map((col) => [col.key, row.values[col.id] ?? 0]),
      ),
    })),
  };
}

export const FormulaLookupTableEditor = (
  props: FormulaLookupTableEditorProps,
) => {
  // Props
  const {
    table,
    onChange,
    onDelete,
    canDelete = true,
    lockedColumnKeys = [],
    readOnly = false,
  } = props;

  // Stores
  const numberFormat = useAppConfigStore((s) => s.numberFormat);

  // Refs
  const nextColSeqRef = useRef(0);

  // States (local draft; only committed when clicking Save)
  const [draftId, setDraftId] = useState(table.id);
  const [draftLabel, setDraftLabel] = useState(table.label);
  const [draftMatchMode, setDraftMatchMode] = useState<FormulaLookupMatchMode>(
    () => inferMatchMode(table),
  );
  const [draftEffectiveFrom, setDraftEffectiveFrom] = useState(
    table.effectiveFrom,
  );
  const [draftDescription, setDraftDescription] = useState(
    table.description ?? "",
  );
  const [draftKeyColKey, setDraftKeyColKey] = useState(table.keyColumn.key);
  const [draftKeyColLabel, setDraftKeyColLabel] = useState(
    table.keyColumn.label,
  );
  const [draftCols, setDraftCols] = useState<FormulaLookupDraftColumn[]>(() =>
    toDraftColumns(table),
  );
  const [draftRows, setDraftRows] = useState<FormulaLookupDraftRow[]>(() =>
    toDraftRows(table, toDraftColumns(table)),
  );
  const [newColKey, setNewColKey] = useState("");
  const [newColLabel, setNewColLabel] = useState("");

  // Derived Values
  const canEdit = !readOnly && Boolean(onChange);
  const lockedColSet = useMemo(
    () => new Set(lockedColumnKeys),
    [lockedColumnKeys],
  );

  const tableIdError = getKeySyntaxError(draftId);
  const keyColError = getColumnKeyError(
    draftKeyColKey,
    draftCols.map((c) => c.key),
  );
  const colErrorsById = useMemo(() => {
    const errors: Record<string, string | null> = {};
    for (const col of draftCols) {
      const otherKeys = [
        draftKeyColKey,
        ...draftCols.filter((c) => c.id !== col.id).map((c) => c.key),
      ];
      errors[col.id] =
        getKeySyntaxError(col.key) ??
        (otherKeys.includes(col.key)
          ? t["formula_builder.err_duplicate_column_key"]()
          : null);
    }
    return errors;
  }, [draftCols, draftKeyColKey]);

  const hasValidationErrors =
    Boolean(tableIdError) ||
    Boolean(keyColError) ||
    draftCols.some((col) => Boolean(colErrorsById[col.id]));

  const newColExistingKeys = [draftKeyColKey, ...draftCols.map((c) => c.key)];
  const newColKeyError = getColumnKeyError(newColKey, newColExistingKeys);
  const canAddColumn = Boolean(newColKey) && !newColKeyError;

  const committedCandidate = useMemo(
    () =>
      buildCommittedTable(
        draftId,
        draftLabel,
        draftMatchMode,
        draftEffectiveFrom,
        draftDescription.trim() || undefined,
        draftKeyColKey,
        draftKeyColLabel,
        draftCols,
        draftRows,
      ),
    [
      draftId,
      draftLabel,
      draftMatchMode,
      draftEffectiveFrom,
      draftDescription,
      draftKeyColKey,
      draftKeyColLabel,
      draftCols,
      draftRows,
    ],
  );

  const rangeSuffixes = useMemo(
    () =>
      draftMatchMode === "range"
        ? getRangeSuffixByRow(draftRows, numberFormat)
        : [],
    [draftMatchMode, draftRows, numberFormat],
  );

  const isNumericKeyColumn = useMemo(() => {
    if (!isEmptyArray(draftRows)) {
      const hasNumber = draftRows.some((row) => typeof row.key === "number");
      const allNumberOrEmpty = draftRows.every(
        (row) => typeof row.key === "number" || String(row.key).trim() === "",
      );
      if (hasNumber && allNumberOrEmpty) return true;
      if (!allNumberOrEmpty) return false;
    }
    return (
      !isEmptyArray(table.rows) &&
      table.rows.every((row) => typeof row.key === "number")
    );
  }, [draftRows, table.rows]);

  const showNumericKeyInput = draftMatchMode === "range" || isNumericKeyColumn;

  const duplicateRowKeySet = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of draftRows) {
      const normalized = String(row.key).trim();
      if (!normalized) continue;
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
    }
    const dups = new Set<string>();
    for (const [k, count] of counts.entries()) {
      if (count > 1) dups.add(k);
    }
    return dups;
  }, [draftRows]);

  const hasDuplicateRowKeys = duplicateRowKeySet.size > 0;

  const isDirty = useMemo(
    () => JSON.stringify(committedCandidate) !== JSON.stringify(table),
    [committedCandidate, table],
  );

  const totalCols = 1 + draftCols.length;
  const keyColMinWidth = draftMatchMode === "range" ? 240 : 180;
  const gridTemplate = `minmax(${keyColMinWidth}px, 1.3fr) repeat(${draftCols.length}, minmax(180px, 1fr)) 44px`;
  const minTableWidth =
    keyColMinWidth + draftCols.length * 180 + totalCols * 12 + 44;

  // Handlers
  const handleReset = () => {
    const nextCols = toDraftColumns(table);
    setDraftId(table.id);
    setDraftLabel(table.label);
    setDraftMatchMode(inferMatchMode(table));
    setDraftEffectiveFrom(table.effectiveFrom);
    setDraftDescription(table.description ?? "");
    setDraftKeyColKey(table.keyColumn.key);
    setDraftKeyColLabel(table.keyColumn.label);
    setDraftCols(nextCols);
    setDraftRows(toDraftRows(table, nextCols));
    setNewColKey("");
    setNewColLabel("");
  };

  const handleSave = () => {
    if (!onChange || hasValidationErrors) return;

    const renamedColumns: FormulaLookupColumnRename[] = draftCols
      .filter((col) => col.originalKey !== null && col.originalKey !== col.key)
      .map((col) => ({
        oldKey: col.originalKey!,
        newKey: col.key,
      }));

    const renameSpec: FormulaLookupRenameSpec = {
      oldTableId: table.id,
      newTableId: committedCandidate.id,
      renamedColumns,
    };

    onChange(committedCandidate, renameSpec);

    // Promote saved keys to originalKey so subsequent renames diff from the latest saved state.
    setDraftCols((prev) =>
      prev.map((col) => ({ ...col, originalKey: col.key })),
    );
  };

  const handleRowKeyChange = (rowIndex: number, nextKey: string | number) => {
    setDraftRows((prev) =>
      prev.map((row, idx) =>
        idx === rowIndex ? { ...row, key: nextKey } : row,
      ),
    );
  };

  const handleRowCellChange = (
    rowIndex: number,
    colId: string,
    nextNumber: number,
  ) => {
    const safeNumber = Number.isFinite(nextNumber) ? nextNumber : 0;
    setDraftRows((prev) =>
      prev.map((row, idx) =>
        idx === rowIndex
          ? {
              ...row,
              values: {
                ...row.values,
                [colId]: safeNumber,
              },
            }
          : row,
      ),
    );
  };

  const handleAddRow = () => {
    const newRow: FormulaLookupDraftRow = {
      key: "",
      values: Object.fromEntries(draftCols.map((col) => [col.id, 0])),
    };
    setDraftRows((prev) => [...prev, newRow]);
  };

  const handleRemoveRow = (rowIndex: number) => {
    setDraftRows((prev) => prev.filter((_, idx) => idx !== rowIndex));
  };

  const handleColumnPatch = (
    colId: string,
    patch: Partial<Pick<FormulaLookupDraftColumn, "key" | "label">>,
  ) => {
    setDraftCols((prev) =>
      prev.map((col) => (col.id === colId ? { ...col, ...patch } : col)),
    );
  };

  const handleAddColumn = () => {
    if (!canAddColumn) return;

    nextColSeqRef.current += 1;
    const newColId = `col-new-${nextColSeqRef.current}`;
    const colLabel = newColLabel.trim() || newColKey;

    setDraftCols((prev) => [
      ...prev,
      {
        id: newColId,
        originalKey: null,
        key: newColKey,
        label: colLabel,
      },
    ]);
    setDraftRows((prev) =>
      prev.map((row) => ({
        ...row,
        values: {
          ...row.values,
          [newColId]: 0,
        },
      })),
    );
    setNewColKey("");
    setNewColLabel("");
  };

  const handleRemoveColumn = (col: FormulaLookupDraftColumn) => {
    if (draftCols.length <= 1) return;
    if (col.originalKey && lockedColSet.has(col.originalKey)) return;

    setDraftCols((prev) => prev.filter((item) => item.id !== col.id));
    setDraftRows((prev) =>
      prev.map((row) => {
        const nextValues = { ...row.values };
        delete nextValues[col.id];
        return { ...row, values: nextValues };
      }),
    );
  };

  return (
    <VStack gap={4} w={"full"} minW={0}>
      {/* Read-only view (header + table combined in ReadOnlyLookupTable) */}
      {!canEdit && <ReadOnlyLookupTable table={table} />}

      {/* Editable Header & Metadata (flat, floating-label Fields, no extra wrapper) */}
      {canEdit && (
        <VStack gap={3} w={"full"}>
          <Grid
            templateColumns={{ base: "1fr", md: "1fr 1fr 220px" }}
            gap={3}
            alignItems={"start"}
            w={"full"}
          >
            <Field
              label={t["formula_builder.table_id_label"]()}
              errorText={tableIdError ?? undefined}
              invalid={Boolean(tableIdError)}
            >
              <Input
                w={"full"}
                fontFamily={"mono"}
                value={draftId}
                onChange={(e) => setDraftId(e.target.value)}
              />
            </Field>

            <Field label={t["formula_builder.table_label_placeholder"]()}>
              <Input
                w={"full"}
                value={draftLabel}
                onChange={(e) => setDraftLabel(e.target.value)}
              />
            </Field>

            <Field label={t["formula_builder.effective_from_label"]()}>
              <DateInput
                w={"full"}
                modalKey={`lookup-table-effective-${table.id}`}
                value={draftEffectiveFrom ?? null}
                onValueChange={(nextDate) =>
                  setDraftEffectiveFrom(nextDate ?? undefined)
                }
              />
            </Field>
          </Grid>

          <Field
            label={t["formula_builder.table_description_label"]()}
            optional={true}
          >
            <Textarea
              w={"full"}
              minH={"96px"}
              value={draftDescription}
              onChange={(e) => setDraftDescription(e.target.value)}
            />
          </Field>

          <VStack gap={1.5} align={"start"} w={"full"}>
            <P fontSize={"xs"} fontWeight={"medium"} color={"fg.muted"}>
              {t["formula_builder.match_mode_label"]()}
            </P>

            <SegmentGroupInput
              size={"sm"}
              value={draftMatchMode}
              onValueChange={(e) => {
                if (e.value) {
                  setDraftMatchMode(e.value as FormulaLookupMatchMode);
                }
              }}
              options={[
                {
                  value: "exact",
                  label: t["formula_builder.match_mode_exact"](),
                },
                {
                  value: "range",
                  label: t["formula_builder.match_mode_range"](),
                },
              ]}
            />

            <P fontSize={"xs"} color={"fg.subtle"}>
              {draftMatchMode === "range"
                ? t["formula_builder.match_mode_range_hint"]()
                : t["formula_builder.match_mode_exact_hint"]()}
            </P>
          </VStack>
        </VStack>
      )}

      {canEdit && <Separator />}

      {/* Editable columns & rows */}
      {canEdit && (
        <VStack gap={3} w={"full"} minW={0}>
          <Box w={"full"} overflowX={"auto"} pb={1}>
            <VStack gap={3} w={"full"} minW={`${minTableWidth}px`}>
              {/* Editable Column Key & Label Headers */}
              <Grid
                templateColumns={gridTemplate}
                gap={3}
                alignItems={"start"}
                w={"full"}
              >
                <VStack gap={1} w={"full"}>
                  <HStack align={"center"} minH={"40px"} w={"full"}>
                    <P fontSize={"xs"} fontWeight={"medium"} color={"fg.muted"}>
                      {draftMatchMode === "range"
                        ? t["formula_builder.lookup_range_col_label"]()
                        : t["formula_builder.lookup_key_col_label"]()}
                    </P>
                  </HStack>

                  <Input
                    w={"full"}
                    floatingLabel={false}
                    fontFamily={"mono"}
                    fontSize={"sm"}
                    value={draftKeyColKey}
                    borderColor={keyColError ? "border.error" : undefined}
                    aria-invalid={Boolean(keyColError) || undefined}
                    onChange={(e) => setDraftKeyColKey(e.target.value)}
                  />

                  <Input
                    w={"full"}
                    floatingLabel={false}
                    fontSize={"sm"}
                    placeholder={t[
                      "formula_builder.key_column_label_placeholder"
                    ]()}
                    value={draftKeyColLabel}
                    onChange={(e) => setDraftKeyColLabel(e.target.value)}
                  />

                  {keyColError && (
                    <P fontSize={"xs"} color={"fg.error"}>
                      {keyColError}
                    </P>
                  )}
                </VStack>

                {draftCols.map((col) => {
                  const colError = colErrorsById[col.id];
                  const isColLocked = Boolean(
                    col.originalKey && lockedColSet.has(col.originalKey),
                  );
                  const deleteDisabled = draftCols.length <= 1 || isColLocked;

                  return (
                    <VStack key={col.id} gap={1} w={"full"}>
                      <HStack
                        justify={"space-between"}
                        align={"center"}
                        minH={"40px"}
                        w={"full"}
                      >
                        <P
                          fontSize={"xs"}
                          fontWeight={"medium"}
                          color={"fg.muted"}
                        >
                          {t["formula_builder.value_col_key_label"]()}
                        </P>

                        <IconButton
                          variant={"ghost"}
                          colorPalette={isColLocked ? "neutral" : "red"}
                          disabled={deleteDisabled}
                          aria-label={
                            isColLocked
                              ? t["formula_builder.locked_by_formula"]()
                              : t["formula_builder.remove_column"]()
                          }
                          tooltip={
                            isColLocked
                              ? t["formula_builder.locked_by_formula"]()
                              : t["formula_builder.remove_column"]()
                          }
                          onClick={() => handleRemoveColumn(col)}
                        >
                          <AppIcon icon={isColLocked ? LockIcon : TrashIcon} />
                        </IconButton>
                      </HStack>

                      <Input
                        w={"full"}
                        floatingLabel={false}
                        fontFamily={"mono"}
                        fontSize={"sm"}
                        value={col.key}
                        borderColor={colError ? "border.error" : undefined}
                        aria-invalid={Boolean(colError) || undefined}
                        onChange={(e) =>
                          handleColumnPatch(col.id, { key: e.target.value })
                        }
                      />

                      <Input
                        w={"full"}
                        floatingLabel={false}
                        fontSize={"sm"}
                        placeholder={t[
                          "formula_builder.column_label_placeholder"
                        ]()}
                        value={col.label}
                        onChange={(e) =>
                          handleColumnPatch(col.id, { label: e.target.value })
                        }
                      />

                      {colError && (
                        <P fontSize={"xs"} color={"fg.error"}>
                          {colError}
                        </P>
                      )}
                    </VStack>
                  );
                })}

                <P fontSize={"sm"} color={"transparent"}>
                  {"x"}
                </P>
              </Grid>

              {/* Editable Rows */}
              <VStack gap={2}>
                {draftRows.map((row, rowIndex) => {
                  const isDupKey = duplicateRowKeySet.has(
                    String(row.key).trim(),
                  );
                  const rangeSuffix = rangeSuffixes[rowIndex];

                  return (
                    <Grid
                      key={`draft-row-${rowIndex}`}
                      templateColumns={gridTemplate}
                      gap={3}
                      alignItems={"start"}
                      w={"full"}
                    >
                      <VStack gap={1} w={"full"}>
                        {showNumericKeyInput && (
                          <Box pos={"relative"} w={"full"}>
                            <NumberInput
                              w={"full"}
                              floatingLabel={false}
                              stepper={false}
                              formatOptions={{ maximumFractionDigits: 4 }}
                              css={{
                                "& input": {
                                  fontVariantNumeric: "tabular-nums",
                                },
                              }}
                              value={String(row.key)}
                              invalid={isDupKey || undefined}
                              onValueChange={(details) =>
                                handleRowKeyChange(
                                  rowIndex,
                                  Number.isFinite(details.value)
                                    ? details.value
                                    : "",
                                )
                              }
                            />

                            {draftMatchMode === "range" &&
                              !isDupKey &&
                              rangeSuffix &&
                              String(row.key).trim() !== "" && (
                                <HStack
                                  pos={"absolute"}
                                  insetY={0}
                                  left={"12px"}
                                  right={"12px"}
                                  align={"center"}
                                  gap={2}
                                  overflow={"hidden"}
                                  pointerEvents={"none"}
                                  zIndex={2}
                                >
                                  <P
                                    as={"span"}
                                    visibility={"hidden"}
                                    fontSize={"md"}
                                    fontVariantNumeric={"tabular-nums"}
                                    whiteSpace={"pre"}
                                    flexShrink={0}
                                  >
                                    {Number.isFinite(Number(row.key))
                                      ? formatNumber(Number(row.key), {
                                          locale: numberFormat,
                                          maximumFractionDigits: 4,
                                        })
                                      : String(row.key)}
                                  </P>

                                  <P
                                    fontSize={"xs"}
                                    color={"fg.subtle"}
                                    whiteSpace={"nowrap"}
                                    fontVariantNumeric={"tabular-nums"}
                                    flexShrink={0}
                                  >
                                    {rangeSuffix}
                                  </P>
                                </HStack>
                              )}
                          </Box>
                        )}

                        {!showNumericKeyInput && (
                          <Input
                            w={"full"}
                            floatingLabel={false}
                            value={String(row.key)}
                            borderColor={isDupKey ? "border.error" : undefined}
                            aria-invalid={isDupKey || undefined}
                            onChange={(e) =>
                              handleRowKeyChange(rowIndex, e.target.value)
                            }
                          />
                        )}

                        {isDupKey && (
                          <P fontSize={"xs"} color={"fg.error"}>
                            {t["formula_builder.err_duplicate_row_key"]()}
                          </P>
                        )}
                      </VStack>

                      {draftCols.map((col) => {
                        const cellVal = row.values[col.id] ?? 0;
                        return (
                          <NumberInput
                            key={col.id}
                            w={"full"}
                            floatingLabel={false}
                            formatOptions={{ maximumFractionDigits: 6 }}
                            endElement={col.suffix}
                            value={String(cellVal)}
                            onValueChange={(details) =>
                              handleRowCellChange(
                                rowIndex,
                                col.id,
                                details.value,
                              )
                            }
                          />
                        );
                      })}

                      <IconButton
                        aria-label={t["formula_builder.remove_row"]()}
                        variant={"ghost"}
                        colorPalette={"red"}
                        onClick={() => handleRemoveRow(rowIndex)}
                      >
                        <AppIcon icon={TrashIcon} />
                      </IconButton>
                    </Grid>
                  );
                })}
              </VStack>
            </VStack>
          </Box>

          {/* Add Row / Add Column */}
          <HStack
            gap={3}
            pt={2}
            flexWrap={"wrap"}
            align={"start"}
            justify={"space-between"}
          >
            <Button
              variant={"subtle"}
              colorPalette={"neutral"}
              w={"fit"}
              onClick={handleAddRow}
            >
              <AppIcon icon={PlusIcon} />
              {t["formula_builder.add_row"]()}
            </Button>

            <VStack gap={1} align={"end"}>
              <HStack gap={2} flexWrap={"wrap"} align={"center"}>
                <Input
                  w={"180px"}
                  floatingLabel={false}
                  placeholder={t["formula_builder.column_key_placeholder"]()}
                  value={newColKey}
                  borderColor={newColKeyError ? "border.error" : undefined}
                  aria-invalid={Boolean(newColKeyError) || undefined}
                  onChange={(e) => setNewColKey(e.target.value)}
                />

                <Input
                  w={"180px"}
                  floatingLabel={false}
                  placeholder={t["formula_builder.column_label_placeholder"]()}
                  value={newColLabel}
                  onChange={(e) => setNewColLabel(e.target.value)}
                />

                <Button
                  variant={"subtle"}
                  colorPalette={"neutral"}
                  disabled={!canAddColumn}
                  onClick={handleAddColumn}
                >
                  <AppIcon icon={PlusIcon} />
                  {t["formula_builder.add_column"]()}
                </Button>
              </HStack>

              {newColKeyError && (
                <P fontSize={"xs"} color={"fg.error"}>
                  {newColKeyError}
                </P>
              )}
            </VStack>
          </HStack>

          <Separator />

          {/* Explicit Save / Discard Action Bar */}
          <HStack
            justify={"space-between"}
            align={"center"}
            gap={3}
            w={"full"}
            flexWrap={"wrap"}
          >
            <HStack gap={2} align={"center"}>
              {onDelete && (
                <Button
                  variant={"ghost"}
                  colorPalette={canDelete ? "red" : "neutral"}
                  disabled={!canDelete}
                  onClick={onDelete}
                >
                  <AppIcon icon={canDelete ? TrashIcon : LockIcon} />
                  {t["action.delete"]?.() ?? "Delete"}
                </Button>
              )}

              {isDirty && (
                <Badge variant={"subtle"} colorPalette={"orange"}>
                  {t["formula_builder.unsaved_changes"]()}
                </Badge>
              )}
            </HStack>

            <HStack gap={2} align={"center"}>
              <Button
                variant={"ghost"}
                colorPalette={"neutral"}
                disabled={!isDirty}
                onClick={handleReset}
              >
                {t["formula_builder.reset_table"]()}
              </Button>

              <Button
                primary={true}
                disabled={
                  !isDirty || hasValidationErrors || hasDuplicateRowKeys
                }
                onClick={handleSave}
              >
                <AppIcon icon={FloppyDiskIcon} />
                {t["formula_builder.save_table"]()}
              </Button>
            </HStack>
          </HStack>
        </VStack>
      )}
    </VStack>
  );
};

const ReadOnlyLookupTable = (props: { table: FormulaLookupTable }) => {
  // Props
  const { table } = props;

  // Stores
  const numberFormat = useAppConfigStore((s) => s.numberFormat);

  // Derived Values (1 useMemo implicit return per DataViewTable pattern)
  const matchMode = inferMatchMode(table);
  const isRangeMode = matchMode === "range";

  const dataList = useMemo(() => {
    const isNumericKeys =
      !isEmptyArray(table.rows) &&
      table.rows.every((row) => typeof row.key === "number");
    const keyAlign = isRangeMode ? "start" : isNumericKeys ? "end" : "start";
    const rangeSuffixes = isRangeMode
      ? getRangeSuffixByRow(table.rows, numberFormat)
      : [];
    const columns = table.valueColumns;
    const headers: FormattedTableHeader[] = [
      {
        th: (
          <HStack
            align={"center"}
            gap={2}
            justify={keyAlign === "end" ? "end" : "start"}
            minW={0}
          >
            <VStack align={keyAlign} minW={0} gap={0.5}>
              <P
                fontSize={"sm"}
                fontWeight={"medium"}
                color={"fg"}
                lineClamp={1}
              >
                {table.keyColumn.label || table.keyColumn.key}
              </P>

              {table.keyColumn.label &&
                table.keyColumn.label !== table.keyColumn.key && (
                  <P
                    fontSize={"xs"}
                    fontFamily={"mono"}
                    fontWeight={"normal"}
                    color={"fg.subtle"}
                    lineClamp={1}
                  >
                    {table.keyColumn.key}
                  </P>
                )}
            </VStack>

            <ClipboardButton
              value={table.keyColumn.key}
              size={"sm"}
              aria-label={table.keyColumn.key}
              flexShrink={0}
            />
          </HStack>
        ),
        align: keyAlign,
      },
      ...columns.map((col) => ({
        th: (
          <HStack align={"center"} gap={2} justify={"end"} minW={0}>
            <VStack align={"end"} minW={0} gap={0.5}>
              <P
                fontSize={"sm"}
                fontWeight={"medium"}
                color={"fg"}
                lineClamp={1}
              >
                {col.label || col.key}
              </P>

              {col.label && col.label !== col.key && (
                <P
                  fontSize={"xs"}
                  fontFamily={"mono"}
                  fontWeight={"normal"}
                  color={"fg.subtle"}
                  lineClamp={1}
                >
                  {col.key}
                </P>
              )}
            </VStack>

            <ClipboardButton
              value={col.key}
              size={"sm"}
              aria-label={col.key}
              flexShrink={0}
            />
          </HStack>
        ),
        align: "end" as const,
      })),
    ];

    const items: FormattedListItem<FormulaLookupRow>[] = table.rows.map(
      (row, idx) => {
        const rangeSuffix = rangeSuffixes[idx];
        return {
          id: `${table.id}-row-${idx}`,
          data: row,
          columns: [
            {
              key: "key",
              value: typeof row.key === "number" ? row.key : String(row.key),
              align: keyAlign,
              dataType: isNumericKeys ? "number" : undefined,
              td:
                typeof row.key === "number" ? (
                  <HStack
                    align={"baseline"}
                    gap={2}
                    justify={keyAlign === "end" ? "end" : "start"}
                  >
                    <P
                      fontFamily={"number"}
                      fontVariantNumeric={"tabular-nums"}
                    >
                      {formatNumber(row.key, {
                        locale: numberFormat,
                        maximumFractionDigits: 4,
                      })}
                    </P>

                    {isRangeMode && rangeSuffix && (
                      <P
                        fontSize={"xs"}
                        color={"fg.subtle"}
                        whiteSpace={"nowrap"}
                        fontVariantNumeric={"tabular-nums"}
                      >
                        {rangeSuffix}
                      </P>
                    )}
                  </HStack>
                ) : (
                  <P fontFamily={"mono"} fontWeight={"medium"}>
                    {String(row.key)}
                  </P>
                ),
            },
            ...columns.map((col) => {
              const cellVal = row.values[col.key] ?? 0;
              return {
                key: col.key,
                value: cellVal,
                align: "end" as const,
                dataType: "number" as const,
                td: (
                  <P
                    fontFamily={"number"}
                    fontVariantNumeric={"tabular-nums"}
                    fontWeight={"medium"}
                  >
                    {`${formatNumber(cellVal, {
                      locale: numberFormat,
                      maximumFractionDigits: 6,
                    })}${col.suffix ? ` ${col.suffix}` : ""}`}
                  </P>
                ),
              };
            }),
          ],
        };
      },
    );

    return { headers, items };
  }, [isRangeMode, numberFormat, table]);

  return (
    <VStack gap={3} w={"full"} minW={0}>
      <VStack gap={2} px={4} w={"full"}>
        <HStack
          justify={"space-between"}
          align={"start"}
          gap={3}
          w={"full"}
          flexWrap={"wrap"}
        >
          <VStack gap={0.5} minW={0} flex={1}>
            <P fontWeight={"semibold"}>{table.label}</P>

            {table.description && (
              <P fontSize={"sm"} color={"fg.subtle"}>
                {table.description}
              </P>
            )}
          </VStack>

          <HStack align={"center"} gap={2} flexWrap={"wrap"} flexShrink={0}>
            <Badge variant={"subtle"} colorPalette={"neutral"}>
              {isRangeMode
                ? t["formula_builder.match_mode_range"]()
                : t["formula_builder.match_mode_exact"]()}
            </Badge>

            {table.effectiveFrom && (
              <Badge variant={"subtle"} colorPalette={"neutral"}>
                {t["formula_builder.effective_date"]({
                  date: table.effectiveFrom,
                })}
              </Badge>
            )}
          </HStack>
        </HStack>

        <HStack align={"center"} gap={2} flexWrap={"wrap"}>
          <P fontSize={"xs"} color={"fg.subtle"}>
            {t["formula_builder.table_id_label"]()}
          </P>

          <HStack align={"center"} gap={1}>
            <P fontSize={"sm"} fontFamily={"mono"} fontWeight={"medium"}>
              {table.id}
            </P>

            <ClipboardButton
              value={table.id}
              size={"sm"}
              aria-label={table.id}
              flexShrink={0}
            />
          </HStack>
        </HStack>
      </VStack>

      <DataViewTable.Root
        headers={dataList.headers}
        items={dataList.items}
        w={"full"}
      >
        <DataViewTable.Header />
        <DataViewTable.Body />
      </DataViewTable.Root>
    </VStack>
  );
};
