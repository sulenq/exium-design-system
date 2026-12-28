// src/design-system/components/formula-builder/components/formula-lookup-table.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { DataViewTable } from "@/design-system/components/data-display/data-view/data-view-table";
import type {
  FormattedListItem,
  FormattedTableHeader,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import type {
  FormulaLookupRow,
  FormulaLookupTable,
  FormulaLookupValueColumn,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaLookupTableEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatNumber } from "@/shared/utils/formatter/number.formatter";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

export const FormulaLookupTableEditor = (
  props: FormulaLookupTableEditorProps,
) => {
  // Props
  const { tables, onChange, readOnly = false } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [newTableId, setNewTableId] = useState("");
  const [newTableLabel, setNewTableLabel] = useState("");
  const [newColKeyByTable, setNewColKeyByTable] = useState<
    Record<string, string>
  >({});
  const [newColLabelByTable, setNewColLabelByTable] = useState<
    Record<string, string>
  >({});

  // Handlers
  const updateTable = (tableId: string, patch: Partial<FormulaLookupTable>) => {
    if (!onChange) return;
    onChange(
      tables.map((tbl: FormulaLookupTable) =>
        tbl.id === tableId ? { ...tbl, ...patch } : tbl,
      ),
    );
  };

  const handleAddTable = () => {
    if (!onChange) return;
    const cleanId = newTableId
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
    if (!cleanId || tables.some((tbl) => tbl.id === cleanId)) return;

    onChange([
      ...tables,
      {
        id: cleanId,
        label: newTableLabel.trim() || cleanId,
        effectiveFrom: new Date().toISOString().slice(0, 10),
        valueColumns: [
          { key: "value", label: t["formula_builder.value_rate_label"]() },
        ],
        rows: [{ min: 0, max: null, values: { value: 0 } }],
      },
    ]);
    setNewTableId("");
    setNewTableLabel("");
  };

  const handleRemoveTable = (tableId: string) => {
    if (!onChange) return;
    onChange(tables.filter((tbl) => tbl.id !== tableId));
  };

  const handleRowKeyChange = (
    table: FormulaLookupTable,
    rowIndex: number,
    nextKey: string,
  ) => {
    const nextRows = table.rows.map((row, idx) =>
      idx === rowIndex ? { ...row, key: nextKey } : row,
    );
    updateTable(table.id, { rows: nextRows });
  };

  const handleRowRangeChange = (
    table: FormulaLookupTable,
    rowIndex: number,
    patch: Pick<FormulaLookupRow, "min"> | Pick<FormulaLookupRow, "max">,
  ) => {
    const nextRows = table.rows.map((row, idx) =>
      idx === rowIndex ? { ...row, ...patch } : row,
    );
    updateTable(table.id, { rows: nextRows });
  };

  const handleRowCellChange = (
    table: FormulaLookupTable,
    rowIndex: number,
    colKey: string,
    nextNumber: number,
  ) => {
    const safeNumber = Number.isFinite(nextNumber) ? nextNumber : 0;
    const nextRows = table.rows.map((row, idx) => {
      if (idx !== rowIndex) return row;
      if (colKey === "__default__") {
        return { ...row, value: safeNumber };
      }
      return {
        ...row,
        values: {
          ...(row.values ?? {}),
          [colKey]: safeNumber,
        },
      };
    });
    updateTable(table.id, { rows: nextRows });
  };

  const handleAddRow = (table: FormulaLookupTable) => {
    const lastRow = table.rows[table.rows.length - 1];
    const nextMin =
      lastRow?.max !== null && lastRow?.max !== undefined ? lastRow.max : 0;
    const hasMultiCols =
      Boolean(table.valueColumns) && !isEmptyArray(table.valueColumns ?? []);

    const isExact = table.mode === "exact";
    const newRow: FormulaLookupRow = isExact
      ? hasMultiCols
        ? {
            key: "",
            values: Object.fromEntries(
              (table.valueColumns ?? []).map((col) => [col.key, 0]),
            ),
          }
        : { key: "", value: 0 }
      : hasMultiCols
        ? {
            min: nextMin,
            max: null,
            values: Object.fromEntries(
              (table.valueColumns ?? []).map((col) => [col.key, 0]),
            ),
          }
        : { min: nextMin, max: null, value: 0 };

    updateTable(table.id, { rows: [...table.rows, newRow] });
  };

  const handleRemoveRow = (table: FormulaLookupTable, rowIndex: number) => {
    updateTable(table.id, {
      rows: table.rows.filter((_, idx) => idx !== rowIndex),
    });
  };

  const handleAddColumn = (table: FormulaLookupTable) => {
    const rawKey = newColKeyByTable[table.id] ?? "";
    const cleanKey = rawKey
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
    if (!cleanKey) return;

    const existingCols =
      table.valueColumns && !isEmptyArray(table.valueColumns)
        ? table.valueColumns
        : [
            {
              key: "value",
              label:
                table.valueLabel ?? t["formula_builder.value_rate_label"](),
              suffix: table.valueSuffix,
            },
          ];

    if (existingCols.some((col) => col.key === cleanKey)) return;

    const colLabel = newColLabelByTable[table.id]?.trim() || cleanKey;
    const nextCols = [...existingCols, { key: cleanKey, label: colLabel }];
    const nextRows = table.rows.map((row) => ({
      ...row,
      values: {
        ...(row.values ?? { value: row.value ?? 0 }),
        [cleanKey]: 0,
      },
    }));

    updateTable(table.id, { valueColumns: nextCols, rows: nextRows });
    setNewColKeyByTable((prev) => ({ ...prev, [table.id]: "" }));
    setNewColLabelByTable((prev) => ({ ...prev, [table.id]: "" }));
  };

  const handleRemoveColumn = (table: FormulaLookupTable, colKey: string) => {
    const cols = table.valueColumns ?? [];
    if (cols.length <= 1) return;

    const nextCols = cols.filter((col) => col.key !== colKey);
    const nextRows = table.rows.map((row) => {
      const nextValues = { ...(row.values ?? {}) };
      delete nextValues[colKey];
      return { ...row, values: nextValues };
    });
    updateTable(table.id, { valueColumns: nextCols, rows: nextRows });
  };

  return (
    <VStack gap={10} w={"full"}>
      {!readOnly && onChange && (
        <HStack
          gap={2}
          p={3}
          rounded={radii.container}
          border={"1px solid"}
          borderColor={"border.subtle"}
          align={"center"}
          flexWrap={"wrap"}
        >
          <Input
            flex={1}
            minW={"160px"}
            floatingLabel={false}
            placeholder={t["formula_builder.table_id_placeholder"]()}
            value={newTableId}
            onChange={(e) => setNewTableId(e.target.value)}
          />

          <Input
            flex={1}
            minW={"180px"}
            floatingLabel={false}
            placeholder={t["formula_builder.table_label_placeholder"]()}
            value={newTableLabel}
            onChange={(e) => setNewTableLabel(e.target.value)}
          />

          <Button
            variant={"subtle"}
            disabled={!newTableId.trim()}
            onClick={handleAddTable}
          >
            <AppIcon icon={PlusIcon} />
            {t["formula_builder.add_table"]()}
          </Button>
        </HStack>
      )}

      {isEmptyArray(tables) && (
        <P color={"fg.subtle"} py={8} textAlign={"center"}>
          {t["formula_builder.empty_tables"]()}
        </P>
      )}

      {tables.map((table) => {
        const isExact = table.mode === "exact";
        const columns = getEffectiveColumns(table);
        const totalCols = (isExact ? 1 : 2) + columns.length;
        const gridTemplate = `repeat(${totalCols}, minmax(140px, 1fr)) 40px`;

        return (
          <VStack key={table.id} gap={3} w={"full"}>
            <HStack
              justify={"space-between"}
              align={"center"}
              gap={3}
              px={readOnly ? 4 : 0}
              flexWrap={"wrap"}
            >
              <VStack gap={1} align={"start"}>
                <HStack align={"center"} gap={2}>
                  <P fontWeight={"semibold"}>{table.label}</P>
                  <Badge variant={"subtle"} colorPalette={"green"}>
                    {table.id}
                  </Badge>
                </HStack>

                {table.description && (
                  <P fontSize={"sm"} color={"fg.subtle"}>
                    {table.description}
                  </P>
                )}
              </VStack>

              <HStack align={"center"} gap={2}>
                {table.effectiveFrom && (
                  <Badge variant={"subtle"} colorPalette={"neutral"}>
                    {t["formula_builder.effective_date"]({
                      date: table.effectiveFrom,
                    })}
                  </Badge>
                )}

                {!readOnly && onChange && (
                  <IconButton
                    aria-label={`Delete table ${table.id}`}
                    variant={"ghost"}
                    colorPalette={"red"}
                    onClick={() => handleRemoveTable(table.id)}
                  >
                    <AppIcon icon={TrashIcon} />
                  </IconButton>
                )}
              </HStack>
            </HStack>

            {readOnly && (
              <>
                <Separator />

                <ReadOnlyLookupTable table={table} />
              </>
            )}

            {!readOnly && (
              <VStack gap={3} w={"full"} overflowX={"auto"}>
                <Separator />

                <Grid templateColumns={gridTemplate} gap={3} px={1} w={"full"}>
                  {isExact && (
                    <P fontSize={"sm"} fontWeight={"medium"} color={"fg.muted"}>
                      {table.keyLabel ?? t["formula_builder.key_label"]()}
                    </P>
                  )}

                  {!isExact && (
                    <>
                      <P
                        fontSize={"sm"}
                        fontWeight={"medium"}
                        color={"fg.muted"}
                      >
                        {t["formula_builder.min_label"]()}
                      </P>

                      <P
                        fontSize={"sm"}
                        fontWeight={"medium"}
                        color={"fg.muted"}
                      >
                        {t["formula_builder.max_label"]()}
                      </P>
                    </>
                  )}

                  {columns.map((col) => (
                    <HStack
                      key={col.key}
                      align={"center"}
                      justify={"space-between"}
                      gap={1}
                    >
                      <P
                        fontSize={"sm"}
                        fontWeight={"medium"}
                        color={"fg.muted"}
                        lineClamp={1}
                      >
                        {col.label}
                      </P>

                      {onChange &&
                        col.key !== "__default__" &&
                        columns.length > 1 && (
                          <IconButton
                            size={"2xs"}
                            variant={"ghost"}
                            colorPalette={"red"}
                            aria-label={t["formula_builder.remove_column"]()}
                            onClick={() => handleRemoveColumn(table, col.key)}
                          >
                            <AppIcon icon={TrashIcon} />
                          </IconButton>
                        )}
                    </HStack>
                  ))}

                  <P fontSize={"sm"} color={"transparent"}>
                    {"x"}
                  </P>
                </Grid>

                <VStack gap={2}>
                  {table.rows.map((row, rowIndex) => (
                    <Grid
                      key={`${table.id}-row-${rowIndex}`}
                      templateColumns={gridTemplate}
                      gap={3}
                      alignItems={"center"}
                      w={"full"}
                    >
                      {isExact && (
                        <Input
                          w={"full"}
                          floatingLabel={false}
                          value={String(row.key ?? "")}
                          onChange={(e) =>
                            handleRowKeyChange(table, rowIndex, e.target.value)
                          }
                        />
                      )}

                      {!isExact && (
                        <>
                          <NumberInput
                            w={"full"}
                            floatingLabel={false}
                            locale={"id-ID"}
                            formatOptions={{ maximumFractionDigits: 4 }}
                            placeholder={"-inf"}
                            value={
                              row.min === null || row.min === undefined
                                ? ""
                                : String(row.min)
                            }
                            onValueChange={(details) =>
                              handleRowRangeChange(table, rowIndex, {
                                min: parseOptionalNumber(details.value),
                              })
                            }
                          />

                          <NumberInput
                            w={"full"}
                            floatingLabel={false}
                            locale={"id-ID"}
                            formatOptions={{ maximumFractionDigits: 4 }}
                            placeholder={"+inf"}
                            value={
                              row.max === null || row.max === undefined
                                ? ""
                                : String(row.max)
                            }
                            onValueChange={(details) =>
                              handleRowRangeChange(table, rowIndex, {
                                max: parseOptionalNumber(details.value),
                              })
                            }
                          />
                        </>
                      )}

                      {columns.map((col) => {
                        const cellVal =
                          col.key === "__default__"
                            ? (row.value ?? 0)
                            : (row.values?.[col.key] ?? 0);
                        return (
                          <NumberInput
                            key={col.key}
                            w={"full"}
                            floatingLabel={false}
                            locale={"id-ID"}
                            formatOptions={{ maximumFractionDigits: 6 }}
                            endElement={col.suffix}
                            value={String(cellVal)}
                            onValueChange={(details) =>
                              handleRowCellChange(
                                table,
                                rowIndex,
                                col.key,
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
                        onClick={() => handleRemoveRow(table, rowIndex)}
                      >
                        <AppIcon icon={TrashIcon} />
                      </IconButton>
                    </Grid>
                  ))}
                </VStack>

                {onChange && (
                  <HStack
                    gap={2}
                    flexWrap={"wrap"}
                    align={"center"}
                    justify={"space-between"}
                  >
                    <Button
                      variant={"subtle"}
                      colorPalette={"neutral"}
                      w={"fit"}
                      onClick={() => handleAddRow(table)}
                    >
                      <AppIcon icon={PlusIcon} />
                      {t["formula_builder.add_row"]()}
                    </Button>

                    <HStack gap={2} flexWrap={"wrap"} align={"center"}>
                      <Input
                        w={"180px"}
                        floatingLabel={false}
                        placeholder={t[
                          "formula_builder.column_key_placeholder"
                        ]()}
                        value={newColKeyByTable[table.id] ?? ""}
                        onChange={(e) =>
                          setNewColKeyByTable((prev) => ({
                            ...prev,
                            [table.id]: e.target.value,
                          }))
                        }
                      />

                      <Input
                        w={"180px"}
                        floatingLabel={false}
                        placeholder={t[
                          "formula_builder.column_label_placeholder"
                        ]()}
                        value={newColLabelByTable[table.id] ?? ""}
                        onChange={(e) =>
                          setNewColLabelByTable((prev) => ({
                            ...prev,
                            [table.id]: e.target.value,
                          }))
                        }
                      />

                      <Button
                        variant={"subtle"}
                        colorPalette={"neutral"}
                        disabled={!(newColKeyByTable[table.id] ?? "").trim()}
                        onClick={() => handleAddColumn(table)}
                      >
                        <AppIcon icon={PlusIcon} />
                        {t["formula_builder.add_column"]()}
                      </Button>
                    </HStack>
                  </HStack>
                )}
              </VStack>
            )}
          </VStack>
        );
      })}
    </VStack>
  );
};

const ReadOnlyLookupTable = (props: { table: FormulaLookupTable }) => {
  // Props
  const { table } = props;

  // Derived Values (1 useMemo implicit return per DataViewTable pattern)
  const dataList = useMemo(() => {
    const isExact = table.mode === "exact";
    const columns = getEffectiveColumns(table);
    const headers: FormattedTableHeader[] = [
      ...(isExact
        ? [
            {
              th: table.keyLabel ?? t["formula_builder.key_label"](),
              align: "start" as const,
            },
          ]
        : [
            { th: t["formula_builder.min_label"](), align: "end" as const },
            { th: t["formula_builder.max_label"](), align: "end" as const },
          ]),
      ...columns.map((col) => ({
        th: col.label,
        align: "end" as const,
      })),
    ];

    const items: FormattedListItem<FormulaLookupRow>[] = table.rows.map(
      (row, idx) => ({
        id: `${table.id}-row-${idx}`,
        data: row,
        columns: [
          ...(isExact
            ? [
                {
                  key: "key",
                  value: String(row.key ?? ""),
                  align: "start" as const,
                  td: (
                    <P fontFamily={"mono"} fontWeight={"medium"}>
                      {String(row.key ?? "")}
                    </P>
                  ),
                },
              ]
            : [
                {
                  key: "min",
                  value: row.min ?? -Infinity,
                  align: "end" as const,
                  dataType: "number" as const,
                  td: (
                    <P
                      fontFamily={"number"}
                      fontVariantNumeric={"tabular-nums"}
                    >
                      {formatReadOnlyBound(row.min ?? null, "-∞")}
                    </P>
                  ),
                },
                {
                  key: "max",
                  value: row.max ?? Infinity,
                  align: "end" as const,
                  dataType: "number" as const,
                  td: (
                    <P
                      fontFamily={"number"}
                      fontVariantNumeric={"tabular-nums"}
                    >
                      {formatReadOnlyBound(row.max ?? null, "+∞")}
                    </P>
                  ),
                },
              ]),
          ...columns.map((col) => {
            const cellVal =
              col.key === "__default__"
                ? (row.value ?? 0)
                : (row.values?.[col.key] ?? 0);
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
                    locale: "id-ID",
                    maximumFractionDigits: 6,
                  })}${col.suffix ? ` ${col.suffix}` : ""}`}
                </P>
              ),
            };
          }),
        ],
      }),
    );

    return { headers, items };
  }, [table]);

  return (
    <DataViewTable.Root
      headers={dataList.headers}
      items={dataList.items}
      w={"full"}
    >
      <DataViewTable.Header />
      <DataViewTable.Body />
    </DataViewTable.Root>
  );
};

function parseOptionalNumber(value: number): number | null {
  return Number.isFinite(value) ? value : null;
}

function formatReadOnlyBound(value: number | null, fallback: string): string {
  if (value === null) return fallback;
  return formatNumber(value, { locale: "id-ID", maximumFractionDigits: 4 });
}

function getEffectiveColumns(
  table: FormulaLookupTable,
): FormulaLookupValueColumn[] {
  if (table.valueColumns && !isEmptyArray(table.valueColumns)) {
    return table.valueColumns;
  }
  return [
    {
      key: "__default__",
      label:
        table.valueLabel ??
        (table.valueSuffix
          ? `Value (${table.valueSuffix})`
          : t["formula_builder.value_rate_label"]()),
      suffix: table.valueSuffix,
    },
  ];
}
