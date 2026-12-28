// src/design-system/components/formula-builder/components/formula-preview.tsx

"use client";

import { Input } from "@/design-system/components/input/input/input";
import { Switch } from "@/design-system/components/input/switch/switch";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type { FormulaPreviewProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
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

  return (
    <VStack gap={3} w={"full"}>
      {/* Clean borderless Live Result bar */}
      <HStack
        justify={"space-between"}
        align={"center"}
        flexWrap={"wrap"}
        gap={4}
        p={4}
        rounded={radii.container}
        bg={result.ok ? "bg.subtle" : "red.subtle"}
      >
        <VStack gap={1}>
          <HStack align={"center"} gap={2}>
            <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
              {"Live Result"}
            </P>
            <Badge
              variant={"subtle"}
              colorPalette={result.ok ? "green" : "red"}
            >
              {result.ok ? "Valid" : "Invalid"}
            </Badge>
          </HStack>

          <P fontSize={"3xl"} fontWeight={"bold"} fontFamily={"mono"}>
            {formattedResult}
          </P>
        </VStack>

        {delta !== null && (
          <VStack align={"end"} gap={1}>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {"vs baseline"}
            </P>
            <Badge
              variant={"subtle"}
              colorPalette={delta === 0 ? "neutral" : delta > 0 ? "green" : "red"}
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
          rounded={radii.container}
          bg={"red.subtle"}
        >
          <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.error"} px={1}>
            {`Errors (${result.diagnostics.length})`}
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
                  <P color={"fg.error"}>{diag.message}</P>
                  <Badge variant={"subtle"} colorPalette={"red"} flexShrink={0}>
                    {`pos ${diag.start}`}
                  </Badge>
                </HStack>
              </Box>
            ))}
          </VStack>
        </VStack>
      )}

      {/* Sample inputs & evaluation breakdown side-by-side without nested boxes */}
      {(!isEmptyArray(activeVariables) || !isEmptyArray(result.trace)) && (
        <Grid
          templateColumns={{
            base: "1fr",
            lg:
              !isEmptyArray(activeVariables) && !isEmptyArray(result.trace)
                ? "repeat(2, minmax(0, 1fr))"
                : "1fr",
          }}
          gap={3}
          alignItems={"start"}
        >
          {!isEmptyArray(activeVariables) && (
            <VStack p={4} gap={3} rounded={radii.container} bg={"bg.subtle"}>
              <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
                {"Sample Inputs"}
              </P>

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
                          <VStack>
                            <P fontWeight={"medium"}>{variable.label}</P>
                            <P
                              fontSize={"sm"}
                              fontFamily={"mono"}
                              color={"fg.subtle"}
                            >
                              {variable.key}
                            </P>
                          </VStack>
                          <Switch.Control />
                        </Switch.Root>
                      )}

                      {variable.type !== "boolean" && (
                        <HStack
                          justify={"space-between"}
                          align={"center"}
                          gap={3}
                        >
                          <VStack flex={1} minW={0}>
                            <P fontWeight={"medium"} lineClamp={1}>
                              {variable.label}
                            </P>
                            <P
                              fontSize={"sm"}
                              fontFamily={"mono"}
                              color={"fg.subtle"}
                            >
                              {variable.key}
                            </P>
                          </VStack>

                          <Box w={"160px"} flexShrink={0}>
                            <Input
                              w={"full"}
                              floatingLabel={false}
                              type={variable.type === "number" ? "number" : "text"}
                              value={current === undefined ? "" : String(current)}
                              onChange={(e) => {
                                if (variable.type === "number") {
                                  const parsed = Number(e.target.value);
                                  onSampleValueChange(
                                    variable.key,
                                    Number.isFinite(parsed) ? parsed : 0,
                                  );
                                  return;
                                }
                                onSampleValueChange(variable.key, e.target.value);
                              }}
                            />
                          </Box>
                        </HStack>
                      )}
                    </VStack>
                  );
                })}
              </VStack>
            </VStack>
          )}

          {!isEmptyArray(result.trace) && (
            <VStack p={4} gap={3} rounded={radii.container} bg={"bg.subtle"}>
              <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
                {"Breakdown"}
              </P>

              <VStack gap={2} maxH={"280px"} overflowY={"auto"}>
                {result.trace.map((step, idx) => (
                  <VStack
                    key={`${step.kind}-${step.expression}-${idx}`}
                    gap={1}
                  >
                    {idx > 0 && <Separator borderColor={"border.subtle"} />}
                    <HStack
                      justify={"space-between"}
                      align={"center"}
                      gap={3}
                      pt={idx > 0 ? 1 : 0}
                    >
                      <P
                        fontSize={"sm"}
                        fontFamily={"mono"}
                        color={"fg.muted"}
                        lineClamp={1}
                      >
                        {step.expression}
                      </P>
                      <P
                        fontFamily={"mono"}
                        fontWeight={"semibold"}
                        flexShrink={0}
                      >
                        {typeof step.value === "number"
                          ? formatNumber(step.value)
                          : String(step.value)}
                      </P>
                    </HStack>
                    {step.detail && (
                      <P fontSize={"sm"} color={"fg.subtle"}>
                        {step.detail}
                      </P>
                    )}
                  </VStack>
                ))}
              </VStack>
            </VStack>
          )}
        </Grid>
      )}
    </VStack>
  );
};
