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
import type {
  FormulaLookupRow,
  FormulaLookupTable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaLookupTableEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { DateInput } from "@/design-system/components/input/date-input/date-input";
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
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatNumber } from "@/shared/utils/formatter/number.formatter";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

const IDENTIFIER_KEY_REGEX = /^[a-z][a-z0-9_]*$/;

function getColumnKeyError(
  rawKey: string,
  existingKeys: string[],
): string | null {
  if (!rawKey) return null;
  if (!IDENTIFIER_KEY_REGEX.test(rawKey)) {
    return t["formula_builder.err_invalid_key"]();
  }
  if (existingKeys.includes(rawKey)) {
    return t["formula_builder.err_duplicate_column_key"]();
  }
  return null;
}

export const FormulaLookupTableEditor = (
  props: FormulaLookupTableEditorProps,
) => {
  // Props
  const { tables, onChange, readOnly = false } = props;

  // States
  const [newColKeyByTable, setNewColKeyByTable] = useState<
    Record<string, string>
  >({});
  const [newColLabelByTable, setNewColLabelByTable] = useState<
    Record<string, string>
  >({});

  // Derived Values
  const canEdit = !readOnly && Boolean(onChange);

  // Handlers
  const updateTable = (tableId: string, patch: Partial<FormulaLookupTable>) => {
    if (!onChange) return;
    onChange(
      tables.map((tbl: FormulaLookupTable) =>
        tbl.id === tableId ? { ...tbl, ...patch } : tbl,
      ),
    );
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

  const handleRowCellChange = (
    table: FormulaLookupTable,
    rowIndex: number,
    colKey: string,
    nextNumber: number,
  ) => {
    const safeNumber = Number.isFinite(nextNumber) ? nextNumber : 0;
    const nextRows = table.rows.map((row, idx) =>
      idx === rowIndex
        ? {
            ...row,
            values: {
              ...row.values,
              [colKey]: safeNumber,
            },
          }
        : row,
    );
    updateTable(table.id, { rows: nextRows });
  };

  const handleAddRow = (table: FormulaLookupTable) => {
    const newRow: FormulaLookupRow = {
      key: "",
      values: Object.fromEntries(table.valueColumns.map((col) => [col.key, 0])),
    };

    updateTable(table.id, { rows: [...table.rows, newRow] });
  };

  const handleRemoveRow = (table: FormulaLookupTable, rowIndex: number) => {
    updateTable(table.id, {
      rows: table.rows.filter((_, idx) => idx !== rowIndex),
    });
  };

  const handleAddColumn = (table: FormulaLookupTable) => {
    const rawKey = newColKeyByTable[table.id] ?? "";
    const existingKeys = [
      table.keyColumn.key,
      ...table.valueColumns.map((col) => col.key),
    ];
    if (!rawKey || getColumnKeyError(rawKey, existingKeys)) return;

    const colLabel = newColLabelByTable[table.id]?.trim() || rawKey;
    const nextCols = [...table.valueColumns, { key: rawKey, label: colLabel }];
    const nextRows = table.rows.map((row) => ({
      ...row,
      values: {
        ...row.values,
        [rawKey]: 0,
      },
    }));

    updateTable(table.id, { valueColumns: nextCols, rows: nextRows });
    setNewColKeyByTable((prev) => ({ ...prev, [table.id]: "" }));
    setNewColLabelByTable((prev) => ({ ...prev, [table.id]: "" }));
  };

  const handleRemoveColumn = (table: FormulaLookupTable, colKey: string) => {
    if (table.valueColumns.length <= 1) return;

    const nextCols = table.valueColumns.filter((col) => col.key !== colKey);
    const nextRows = table.rows.map((row) => {
      const nextValues = { ...row.values };
      delete nextValues[colKey];
      return { ...row, values: nextValues };
    });
    updateTable(table.id, { valueColumns: nextCols, rows: nextRows });
  };

  if (isEmptyArray(tables)) {
    return (
      <P color={"fg.subtle"} py={8} textAlign={"center"}>
        {t["formula_builder.empty_tables"]()}
      </P>
    );
  }

  return (
    <VStack gap={8} w={"full"}>
      {tables.map((table) => {
        const columns = table.valueColumns;
        const totalCols = 1 + columns.length;
        const gridTemplate = `repeat(${totalCols}, minmax(140px, 1fr)) 40px`;
        const rawColKey = newColKeyByTable[table.id] ?? "";
        const existingKeys = [
          table.keyColumn.key,
          ...columns.map((c) => c.key),
        ];
        const colKeyError = getColumnKeyError(rawColKey, existingKeys);
        const canAddColumn = Boolean(rawColKey) && !colKeyError;

        return (
          <VStack key={table.id} gap={4} w={"full"}>
            {/* Table Title & Effective Date (flat, no extra wrapper container) */}
            <HStack
              justify={"space-between"}
              align={"center"}
              gap={3}
              flexWrap={"wrap"}
            >
              <VStack gap={1} align={"start"} flex={1} minW={"220px"}>
                <HStack align={"center"} gap={2} w={"full"} flexWrap={"wrap"}>
                  <Badge variant={"subtle"} colorPalette={"green"}>
                    {table.id}
                  </Badge>

                  {!canEdit && <P fontWeight={"semibold"}>{table.label}</P>}

                  {canEdit && (
                    <Input
                      flex={1}
                      minW={"180px"}
                      floatingLabel={false}
                      placeholder={t[
                        "formula_builder.table_label_placeholder"
                      ]()}
                      value={table.label}
                      onChange={(e) =>
                        updateTable(table.id, { label: e.target.value })
                      }
                    />
                  )}
                </HStack>

                {table.description && (
                  <P fontSize={"sm"} color={"fg.subtle"}>
                    {table.description}
                  </P>
                )}
              </VStack>

              <HStack align={"center"} gap={2}>
                {!canEdit && table.effectiveFrom && (
                  <Badge variant={"subtle"} colorPalette={"neutral"}>
                    {t["formula_builder.effective_date"]({
                      date: table.effectiveFrom,
                    })}
                  </Badge>
                )}

                {canEdit && (
                  <DateInput
                    w={"180px"}
                    floatingLabel={false}
                    modalKey={`lookup-table-effective-${table.id}`}
                    value={table.effectiveFrom ?? null}
                    onValueChange={(nextDate) =>
                      updateTable(table.id, {
                        effectiveFrom: nextDate ?? undefined,
                      })
                    }
                  />
                )}

                {canEdit && (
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

            <Separator />

            {/* Read-only table */}
            {!canEdit && <ReadOnlyLookupTable table={table} />}

            {/* Editable columns & rows */}
            {canEdit && (
              <VStack gap={3} w={"full"} overflowX={"auto"}>
                <Grid templateColumns={gridTemplate} gap={3} px={1} w={"full"}>
                  <VStack align={"start"} minW={0}>
                    <P
                      fontSize={"sm"}
                      fontFamily={"mono"}
                      fontWeight={"medium"}
                      color={"fg.muted"}
                      lineClamp={1}
                    >
                      {table.keyColumn.key}
                    </P>

                    {table.keyColumn.label &&
                      table.keyColumn.label !== table.keyColumn.key && (
                        <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
                          {table.keyColumn.label}
                        </P>
                      )}
                  </VStack>

                  {columns.map((col) => (
                    <HStack
                      key={col.key}
                      align={"center"}
                      justify={"space-between"}
                      gap={1}
                    >
                      <VStack align={"start"} minW={0}>
                        <P
                          fontSize={"sm"}
                          fontFamily={"mono"}
                          fontWeight={"medium"}
                          color={"fg.muted"}
                          lineClamp={1}
                        >
                          {col.key}
                        </P>

                        {col.label && col.label !== col.key && (
                          <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
                            {col.label}
                          </P>
                        )}
                      </VStack>

                      {columns.length > 1 && (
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
                      <Input
                        w={"full"}
                        floatingLabel={false}
                        value={String(row.key)}
                        onChange={(e) =>
                          handleRowKeyChange(table, rowIndex, e.target.value)
                        }
                      />

                      {columns.map((col) => {
                        const cellVal = row.values[col.key] ?? 0;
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
                    onClick={() => handleAddRow(table)}
                  >
                    <AppIcon icon={PlusIcon} />
                    {t["formula_builder.add_row"]()}
                  </Button>

                  <VStack gap={1} align={"end"}>
                    <HStack gap={2} flexWrap={"wrap"} align={"center"}>
                      <Input
                        w={"180px"}
                        floatingLabel={false}
                        placeholder={t[
                          "formula_builder.column_key_placeholder"
                        ]()}
                        value={rawColKey}
                        borderColor={colKeyError ? "border.error" : undefined}
                        aria-invalid={Boolean(colKeyError) || undefined}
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
                        disabled={!canAddColumn}
                        onClick={() => handleAddColumn(table)}
                      >
                        <AppIcon icon={PlusIcon} />
                        {t["formula_builder.add_column"]()}
                      </Button>
                    </HStack>

                    {colKeyError && (
                      <P fontSize={"xs"} color={"fg.error"}>
                        {colKeyError}
                      </P>
                    )}
                  </VStack>
                </HStack>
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
    const isNumericKeys =
      !isEmptyArray(table.rows) &&
      table.rows.every((row) => typeof row.key === "number");
    const columns = table.valueColumns;
    const headers: FormattedTableHeader[] = [
      {
        th: (
          <VStack align={isNumericKeys ? "end" : "start"} minW={0}>
            <P
              fontSize={"sm"}
              fontFamily={"mono"}
              fontWeight={"medium"}
              color={"fg.muted"}
              lineClamp={1}
            >
              {table.keyColumn.key}
            </P>

            {table.keyColumn.label &&
              table.keyColumn.label !== table.keyColumn.key && (
                <P
                  fontSize={"xs"}
                  fontWeight={"normal"}
                  color={"fg.subtle"}
                  lineClamp={1}
                >
                  {table.keyColumn.label}
                </P>
              )}
          </VStack>
        ),
        align: isNumericKeys ? "end" : "start",
      },
      ...columns.map((col) => ({
        th: (
          <VStack align={"end"} minW={0}>
            <P
              fontSize={"sm"}
              fontFamily={"mono"}
              fontWeight={"medium"}
              color={"fg.muted"}
              lineClamp={1}
            >
              {col.key}
            </P>

            {col.label && col.label !== col.key && (
              <P
                fontSize={"xs"}
                fontWeight={"normal"}
                color={"fg.subtle"}
                lineClamp={1}
              >
                {col.label}
              </P>
            )}
          </VStack>
        ),
        align: "end" as const,
      })),
    ];

    const items: FormattedListItem<FormulaLookupRow>[] = table.rows.map(
      (row, idx) => ({
        id: `${table.id}-row-${idx}`,
        data: row,
        columns: [
          {
            key: "key",
            value: typeof row.key === "number" ? row.key : String(row.key),
            align: isNumericKeys ? "end" : "start",
            dataType: isNumericKeys ? "number" : undefined,
            td:
              typeof row.key === "number" ? (
                <P fontFamily={"number"} fontVariantNumeric={"tabular-nums"}>
                  {formatNumber(row.key, {
                    locale: "id-ID",
                    maximumFractionDigits: 4,
                  })}
                </P>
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
