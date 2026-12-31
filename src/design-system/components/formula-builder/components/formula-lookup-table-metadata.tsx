// src/design-system/components/formula-builder/components/formula-lookup-table-metadata.tsx

import type { FormulaLookupMatchMode } from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaLookupTableMetadataProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { DateInput } from "@/design-system/components/input/date-input/date-input";
import { Field } from "@/design-system/components/input/field/field";
import { Input } from "@/design-system/components/input/input/input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Textarea } from "@/design-system/components/input/textarea/textarea";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";

export const FormulaLookupTableMetadata = (
  props: FormulaLookupTableMetadataProps,
) => {
  // Props
  const {
    tableId,
    draftId,
    draftLabel,
    draftEffectiveFrom,
    draftDescription,
    draftMatchMode,
    tableIdError,
    onIdChange,
    onLabelChange,
    onEffectiveFromChange,
    onDescriptionChange,
    onMatchModeChange,
  } = props;

  return (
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
            onChange={(e) => onIdChange(e.target.value)}
          />
        </Field>

        <Field label={t["formula_builder.table_label_placeholder"]()}>
          <Input
            w={"full"}
            value={draftLabel}
            onChange={(e) => onLabelChange(e.target.value)}
          />
        </Field>

        <Field label={t["formula_builder.effective_from_label"]()}>
          <DateInput
            w={"full"}
            modalKey={`lookup-table-effective-${tableId}`}
            value={draftEffectiveFrom ?? null}
            onValueChange={(nextDate) =>
              onEffectiveFromChange(nextDate ?? undefined)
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
          onChange={(e) => onDescriptionChange(e.target.value)}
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
              onMatchModeChange(e.value as FormulaLookupMatchMode);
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
  );
};

