// src/design-system/components/formula-builder/components/formula-lookup-table.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { FormulaLookupTableMetadata } from "@/design-system/components/formula-builder/components/formula-lookup-table-metadata";
import { FormulaLookupTableReadOnly } from "@/design-system/components/formula-builder/components/formula-lookup-table-readonly";
import { useFormulaLookupDraft } from "@/design-system/components/formula-builder/hooks/use-formula-lookup-draft";
import type { FormulaLookupTableEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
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
import { formatNumber } from "@/shared/utils/formatter/number.formatter";
import {
  FloppyDiskIcon,
  LockIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useMemo } from "react";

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

  // Derived Values
  const canEdit = !readOnly && Boolean(onChange);

  if (!canEdit) {
    return <FormulaLookupTableReadOnly table={table} />;
  }

  return (
    <FormulaLookupTableEditable
      table={table}
      onChange={onChange}
      onDelete={onDelete}
      canDelete={canDelete}
      lockedColumnKeys={lockedColumnKeys}
    />
  );
};

const FormulaLookupTableEditable = (
  props: Omit<FormulaLookupTableEditorProps, "readOnly">,
) => {
  // Props
  const {
    table,
    onChange,
    onDelete,
    canDelete = true,
    lockedColumnKeys = [],
  } = props;

  // Stores
  const numberFormat = useAppConfigStore((s) => s.numberFormat);

  // Hooks
  const draft = useFormulaLookupDraft({
    table,
    onChange,
    numberFormat,
  });

  // Derived Values
  const lockedColSet = useMemo(
    () => new Set(lockedColumnKeys),
    [lockedColumnKeys],
  );
  const showNumericKeyInput =
    draft.draftMatchMode === "range" || draft.isNumericKeyColumn;
  const totalCols = 1 + draft.draftCols.length;
  const keyColMinWidth = draft.draftMatchMode === "range" ? 240 : 180;
  const gridTemplate = `minmax(${keyColMinWidth}px, 1.3fr) repeat(${draft.draftCols.length}, minmax(180px, 1fr)) 44px`;
  const minTableWidth =
    keyColMinWidth + draft.draftCols.length * 180 + totalCols * 12 + 44;

  return (
    <VStack gap={4} w={"full"} minW={0}>
      <FormulaLookupTableMetadata
        tableId={table.id}
        draftId={draft.draftId}
        draftLabel={draft.draftLabel}
        draftEffectiveFrom={draft.draftEffectiveFrom}
        draftDescription={draft.draftDescription}
        draftMatchMode={draft.draftMatchMode}
        tableIdError={draft.tableIdError}
        onIdChange={draft.setDraftId}
        onLabelChange={draft.setDraftLabel}
        onEffectiveFromChange={draft.setDraftEffectiveFrom}
        onDescriptionChange={draft.setDraftDescription}
        onMatchModeChange={draft.setDraftMatchMode}
      />

      <Separator />

      {/* Editable columns & rows */}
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
                    {draft.draftMatchMode === "range"
                      ? t["formula_builder.lookup_range_col_label"]()
                      : t["formula_builder.lookup_key_col_label"]()}
                  </P>
                </HStack>

                <Input
                  w={"full"}
                  floatingLabel={false}
                  fontFamily={"mono"}
                  fontSize={"sm"}
                  value={draft.draftKeyColKey}
                  borderColor={draft.keyColError ? "border.error" : undefined}
                  aria-invalid={Boolean(draft.keyColError) || undefined}
                  onChange={(e) => draft.setDraftKeyColKey(e.target.value)}
                />

                <Input
                  w={"full"}
                  floatingLabel={false}
                  fontSize={"sm"}
                  placeholder={t[
                    "formula_builder.key_column_label_placeholder"
                  ]()}
                  value={draft.draftKeyColLabel}
                  onChange={(e) => draft.setDraftKeyColLabel(e.target.value)}
                />

                {draft.keyColError && (
                  <P fontSize={"xs"} color={"fg.error"}>
                    {draft.keyColError}
                  </P>
                )}
              </VStack>

              {draft.draftCols.map((col) => {
                const colError = draft.colErrorsById[col.id];
                const isColLocked = Boolean(
                  col.originalKey && lockedColSet.has(col.originalKey),
                );
                const deleteDisabled =
                  draft.draftCols.length <= 1 || isColLocked;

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
                        onClick={() =>
                          draft.handleRemoveColumn(col, lockedColSet)
                        }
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
                        draft.handleColumnPatch(col.id, { key: e.target.value })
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
                        draft.handleColumnPatch(col.id, {
                          label: e.target.value,
                        })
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
              {draft.draftRows.map((row, rowIndex) => {
                const isDupKey = draft.duplicateRowKeySet.has(
                  String(row.key).trim(),
                );
                const rangeSuffix = draft.rangeSuffixes[rowIndex];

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
                              draft.handleRowKeyChange(
                                rowIndex,
                                Number.isFinite(details.value)
                                  ? details.value
                                  : "",
                              )
                            }
                          />

                          {draft.draftMatchMode === "range" &&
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
                            draft.handleRowKeyChange(rowIndex, e.target.value)
                          }
                        />
                      )}

                      {isDupKey && (
                        <P fontSize={"xs"} color={"fg.error"}>
                          {t["formula_builder.err_duplicate_row_key"]()}
                        </P>
                      )}
                    </VStack>

                    {draft.draftCols.map((col) => {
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
                            draft.handleRowCellChange(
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
                      onClick={() => draft.handleRemoveRow(rowIndex)}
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
            onClick={draft.handleAddRow}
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
                value={draft.newColKey}
                borderColor={draft.newColKeyError ? "border.error" : undefined}
                aria-invalid={Boolean(draft.newColKeyError) || undefined}
                onChange={(e) => draft.setNewColKey(e.target.value)}
              />

              <Input
                w={"180px"}
                floatingLabel={false}
                placeholder={t["formula_builder.column_label_placeholder"]()}
                value={draft.newColLabel}
                onChange={(e) => draft.setNewColLabel(e.target.value)}
              />

              <Button
                variant={"subtle"}
                colorPalette={"neutral"}
                disabled={!draft.canAddColumn}
                onClick={draft.handleAddColumn}
              >
                <AppIcon icon={PlusIcon} />
                {t["formula_builder.add_column"]()}
              </Button>
            </HStack>

            {draft.newColKeyError && (
              <P fontSize={"xs"} color={"fg.error"}>
                {draft.newColKeyError}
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

            {draft.isDirty && (
              <Badge variant={"subtle"} colorPalette={"orange"}>
                {t["formula_builder.unsaved_changes"]()}
              </Badge>
            )}
          </HStack>

          <HStack gap={2} align={"center"}>
            <Button
              variant={"ghost"}
              colorPalette={"neutral"}
              disabled={!draft.isDirty}
              onClick={draft.handleReset}
            >
              {t["formula_builder.reset_table"]()}
            </Button>

            <Button
              primary={true}
              disabled={
                !draft.isDirty ||
                draft.hasValidationErrors ||
                draft.hasDuplicateRowKeys
              }
              onClick={draft.handleSave}
            >
              <AppIcon icon={FloppyDiskIcon} />
              {t["formula_builder.save_table"]()}
            </Button>
          </HStack>
        </HStack>
      </VStack>
    </VStack>
  );
};
