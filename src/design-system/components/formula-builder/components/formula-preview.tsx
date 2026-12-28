// src/design-system/components/formula-builder/components/formula-preview.tsx

"use client";

import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { Switch } from "@/design-system/components/input/switch/switch";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import type { FormulaPreviewProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { getLocalizedDiagnosticMessage } from "@/design-system/components/formula-builder/utils/formula.i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatNumber as formatIntlNumber } from "@/shared/utils/formatter/number.formatter";

function defaultFormatNumber(value: number): string {
  return formatIntlNumber(value, {
    locale: "id-ID",
    maximumFractionDigits: 4,
  });
}

export const FormulaPreview = (props: FormulaPreviewProps) => {
  // Props
  const {
    result,
    variables,
    sampleValues,
    baselineValue = null,
    formatNumber = defaultFormatNumber,
    onSampleValueChange,
    onSelectDiagnostic,
  } = props;

  // Stores
  const radii = useThemeRadii();

  // Derived Values
  const formattedResult =
    result.value === null
      ? "—"
      : typeof result.value === "number"
        ? formatNumber(result.value)
        : String(result.value);

  const delta =
    typeof result.value === "number" &&
    baselineValue !== null &&
    Number.isFinite(baselineValue)
      ? result.value - baselineValue
      : null;

  const activeVariables = variables.filter((v) =>
    result.referencedVariables.includes(v.key),
  );

  const hasSamples = !isEmptyArray(activeVariables);
  const hasTrace = !isEmptyArray(result.trace);

  return (
    <VStack gap={2} w={"full"} flex={1} minH={0}>
      {/* Live Result bar */}
      <HStack
        justify={"space-between"}
        align={"center"}
        flexWrap={"wrap"}
        gap={4}
        p={4}
        flexShrink={0}
        rounded={radii.container}
        bg={result.ok ? "bg.subtle" : "red.subtle"}
      >
        <VStack gap={1}>
          <HStack align={"center"} gap={2}>
            <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
              {t["formula_builder.live_result"]()}
            </P>

            <Badge
              variant={"subtle"}
              colorPalette={result.ok ? "green" : "red"}
            >
              {result.ok
                ? t["formula_builder.status_valid"]()
                : t["formula_builder.status_invalid"]()}
            </Badge>
          </HStack>

          <P
            fontSize={"3xl"}
            fontWeight={"bold"}
            fontFamily={"number"}
            fontVariantNumeric={"tabular-nums"}
          >
            {formattedResult}
          </P>
        </VStack>

        {delta !== null && (
          <VStack align={"end"} gap={1}>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["formula_builder.vs_baseline"]()}
            </P>

            <Badge
              variant={"subtle"}
              colorPalette={
                delta === 0 ? "neutral" : delta > 0 ? "green" : "red"
              }
            >
              {`${delta > 0 ? "+" : ""}${formatNumber(delta)}`}
            </Badge>
          </VStack>
        )}
      </HStack>

      {/* Diagnostics */}
      {!isEmptyArray(result.diagnostics) && (
        <VStack
          p={3}
          gap={2}
          flexShrink={0}
          rounded={radii.container}
          bg={"red.subtle"}
        >
          <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.error"} px={1}>
            {t["formula_builder.errors_title"]({
              count: result.diagnostics.length,
            })}
          </P>

          <VStack gap={1}>
            {result.diagnostics.map((diag, idx) => (
              <Box
                key={`${diag.code}-${diag.start}-${idx}`}
                as={"button"}
                textAlign={"left"}
                w={"full"}
                px={3}
                py={2}
                rounded={radii.component}
                cursor={"pointer"}
                _hover={{ bg: "bg.body/60" }}
                onClick={() => onSelectDiagnostic(diag)}
              >
                <HStack justify={"space-between"} align={"center"} gap={3}>
                  <P color={"fg.error"} flex={1} minW={0}>
                    {getLocalizedDiagnosticMessage(diag)}
                  </P>

                  <Badge variant={"subtle"} colorPalette={"red"} flexShrink={0}>
                    {`pos ${diag.start}`}
                  </Badge>
                </HStack>
              </Box>
            ))}
          </VStack>
        </VStack>
      )}

      {/* Full-height stretched Sample Inputs & Breakdown columns */}
      {(hasSamples || hasTrace) && (
        <Grid
          flex={1}
          minH={0}
          w={"full"}
          templateColumns={{
            base: "1fr",
            lg: hasSamples && hasTrace ? "repeat(2, minmax(0, 1fr))" : "1fr",
          }}
          gap={2}
          alignItems={"stretch"}
        >
          {hasSamples && (
            <VStack
              h={"full"}
              minH={0}
              rounded={radii.container}
              bg={"bg.subtle"}
              overflow={"hidden"}
            >
              <P
                fontSize={"sm"}
                fontWeight={"semibold"}
                color={"fg.muted"}
                px={4}
                pt={3}
                pb={2}
                flexShrink={0}
              >
                {t["formula_builder.sample_inputs"]()}
              </P>

              <VScrollContainer flex={1} minH={0} p={4}>
                <VStack gap={3}>
                  {activeVariables.map((variable, idx) => {
                    const current = sampleValues[variable.key];

                    return (
                      <VStack key={variable.key} gap={2}>
                        {idx > 0 && <Separator borderColor={"border.subtle"} />}
                        {variable.type === "boolean" && (
                          <Switch.Root
                            w={"full"}
                            justifyContent={"space-between"}
                            checked={Boolean(current)}
                            onCheckedChange={(e) =>
                              onSampleValueChange(variable.key, e.checked)
                            }
                          >
                            <VStack flex={1} minW={0} align={"start"}>
                              <P
                                fontWeight={"medium"}
                                lineClamp={1}
                                w={"fit"}
                                maxW={"full"}
                              >
                                {variable.label}
                              </P>

                              <P
                                fontSize={"sm"}
                                fontFamily={"mono"}
                                color={"fg.subtle"}
                                lineClamp={1}
                                w={"fit"}
                                maxW={"full"}
                              >
                                {variable.key}
                              </P>
                            </VStack>

                            <Switch.Control />
                          </Switch.Root>
                        )}

                        {variable.type === "number" && (
                          <Grid
                            templateColumns={"minmax(0, 1fr) 168px"}
                            gap={3}
                            alignItems={"center"}
                            w={"full"}
                          >
                            <VStack minW={0} align={"start"}>
                              <P
                                fontWeight={"medium"}
                                lineClamp={1}
                                w={"fit"}
                                maxW={"full"}
                              >
                                {variable.label}
                              </P>

                              <P
                                fontSize={"sm"}
                                fontFamily={"mono"}
                                color={"fg.subtle"}
                                lineClamp={1}
                                w={"fit"}
                                maxW={"full"}
                              >
                                {variable.key}
                              </P>
                            </VStack>

                            <NumberInput
                              w={"full"}
                              floatingLabel={false}
                              locale={"id-ID"}
                              formatOptions={{ maximumFractionDigits: 4 }}
                              value={
                                current === undefined ? "" : String(current)
                              }
                              onValueChange={(details) => {
                                onSampleValueChange(
                                  variable.key,
                                  Number.isFinite(details.value)
                                    ? details.value
                                    : 0,
                                );
                              }}
                            />
                          </Grid>
                        )}

                        {variable.type === "string" && (
                          <Grid
                            templateColumns={"minmax(0, 1fr) 168px"}
                            gap={3}
                            alignItems={"center"}
                            w={"full"}
                          >
                            <VStack minW={0} align={"start"}>
                              <P
                                fontWeight={"medium"}
                                lineClamp={1}
                                w={"fit"}
                                maxW={"full"}
                              >
                                {variable.label}
                              </P>

                              <P
                                fontSize={"sm"}
                                fontFamily={"mono"}
                                color={"fg.subtle"}
                                lineClamp={1}
                                w={"fit"}
                                maxW={"full"}
                              >
                                {variable.key}
                              </P>
                            </VStack>

                            <Input
                              w={"full"}
                              floatingLabel={false}
                              value={
                                current === undefined ? "" : String(current)
                              }
                              onChange={(e) =>
                                onSampleValueChange(
                                  variable.key,
                                  e.target.value,
                                )
                              }
                            />
                          </Grid>
                        )}
                      </VStack>
                    );
                  })}
                </VStack>
              </VScrollContainer>
            </VStack>
          )}

          {hasTrace && (
            <VStack
              h={"full"}
              minH={0}
              rounded={radii.container}
              bg={"bg.subtle"}
              overflow={"hidden"}
            >
              <P
                fontSize={"sm"}
                fontWeight={"semibold"}
                color={"fg.muted"}
                px={4}
                pt={3}
                pb={2}
                flexShrink={0}
              >
                {t["formula_builder.breakdown"]()}
              </P>

              <VScrollContainer flex={1} minH={0} p={4}>
                <VStack gap={2}>
                  {result.trace.map((step, idx) => (
                    <VStack
                      key={`${step.kind}-${step.expression}-${idx}`}
                      gap={1}
                    >
                      {idx > 0 && <Separator borderColor={"border.subtle"} />}
                      <Grid
                        templateColumns={"minmax(0, 1fr) 140px"}
                        gap={3}
                        alignItems={"center"}
                        w={"full"}
                        pt={idx > 0 ? 1 : 0}
                      >
                        <P
                          fontSize={"sm"}
                          fontFamily={"mono"}
                          color={"fg.muted"}
                          lineClamp={1}
                          minW={0}
                        >
                          {step.expression}
                        </P>

                        <P
                          fontWeight={"semibold"}
                          fontFamily={"number"}
                          fontVariantNumeric={"tabular-nums"}
                          textAlign={"right"}
                          lineClamp={1}
                          minW={0}
                        >
                          {typeof step.value === "number"
                            ? formatNumber(step.value)
                            : String(step.value)}
                        </P>
                      </Grid>

                      {step.detail && (
                        <P fontSize={"sm"} color={"fg.subtle"} lineClamp={2}>
                          {step.detail}
                        </P>
                      )}
                    </VStack>
                  ))}
                </VStack>
              </VScrollContainer>
            </VStack>
          )}
        </Grid>
      )}
    </VStack>
  );
};
