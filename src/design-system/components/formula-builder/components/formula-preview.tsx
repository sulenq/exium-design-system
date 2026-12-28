// src/design-system/components/formula-builder/components/formula-preview.tsx

"use client";

import { Input } from "@/design-system/components/input/input/input";
import { Switch } from "@/design-system/components/input/switch/switch";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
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
      {/* Result card */}
      <VStack
        p={4}
        gap={2}
        rounded={radii.component}
        borderWidth={"1px"}
        borderColor={result.ok ? "border.muted" : "border.error"}
        bg={"bg.subtle"}
      >
        <HStack justify={"space-between"} align={"center"}>
          <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.muted"}>
            {"Live Result"}
          </P>
          <Badge
            variant={"subtle"}
            colorPalette={result.ok ? "green" : "red"}
          >
            {result.ok ? "Valid" : "Needs attention"}
          </Badge>
        </HStack>

        <P fontSize={"2xl"} fontWeight={"bold"} fontFamily={"mono"}>
          {formattedResult}
        </P>

        {delta !== null && (
          <HStack align={"center"} gap={2}>
            <P fontSize={"xs"} color={"fg.subtle"}>
              {"vs baseline:"}
            </P>
            <Badge
              variant={"subtle"}
              colorPalette={delta === 0 ? "neutral" : delta > 0 ? "green" : "red"}
            >
              {`${delta > 0 ? "+" : ""}${formatNumber(delta)}`}
            </Badge>
          </HStack>
        )}
      </VStack>

      {/* Diagnostics */}
      {!isEmptyArray(result.diagnostics) && (
        <VStack
          p={3}
          gap={2}
          rounded={radii.component}
          borderWidth={"1px"}
          borderColor={"border.error"}
          bg={"bg.body"}
        >
          <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.error"}>
            {`Diagnostics (${result.diagnostics.length})`}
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
                bg={"bg.subtle"}
                cursor={"pointer"}
                _hover={{ bg: "bg.muted" }}
                onClick={() => onSelectDiagnostic(diag)}
              >
                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <P fontSize={"xs"} color={"fg.error"}>
                    {diag.message}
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

      {/* Sample inputs for referenced variables */}
      {!isEmptyArray(activeVariables) && (
        <VStack
          p={3}
          gap={3}
          rounded={radii.component}
          borderWidth={"1px"}
          borderColor={"border.muted"}
          bg={"bg.body"}
        >
          <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.muted"}>
            {"Sample Inputs"}
          </P>

          <VStack gap={2}>
            {activeVariables.map((variable) => {
              const current = sampleValues[variable.key];

              if (variable.type === "boolean") {
                return (
                  <Switch.Root
                    key={variable.key}
                    w={"full"}
                    justifyContent={"space-between"}
                    checked={Boolean(current)}
                    onCheckedChange={(e) =>
                      onSampleValueChange(variable.key, e.checked)
                    }
                  >
                    <VStack>
                      <P fontSize={"xs"} fontWeight={"medium"}>
                        {variable.label}
                      </P>
                      <P fontSize={"xs"} fontFamily={"mono"} color={"fg.subtle"}>
                        {variable.key}
                      </P>
                    </VStack>
                    <Switch.Control />
                  </Switch.Root>
                );
              }

              return (
                <HStack
                  key={variable.key}
                  justify={"space-between"}
                  align={"center"}
                  gap={3}
                >
                  <VStack flex={1} minW={0}>
                    <P fontSize={"xs"} fontWeight={"medium"} lineClamp={1}>
                      {variable.label}
                    </P>
                    <P fontSize={"xs"} fontFamily={"mono"} color={"fg.subtle"}>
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
              );
            })}
          </VStack>
        </VStack>
      )}

      {/* Trace breakdown */}
      {!isEmptyArray(result.trace) && (
        <VStack
          p={3}
          gap={2}
          rounded={radii.component}
          borderWidth={"1px"}
          borderColor={"border.muted"}
          bg={"bg.body"}
        >
          <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.muted"}>
            {"Evaluation Breakdown"}
          </P>
          <VStack gap={1} maxH={"200px"} overflowY={"auto"}>
            {result.trace.map((step, idx) => (
              <VStack
                key={`${step.kind}-${step.expression}-${idx}`}
                px={3}
                py={2}
                gap={1}
                rounded={radii.component}
                bg={"bg.subtle"}
              >
                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <P
                    fontSize={"xs"}
                    fontFamily={"mono"}
                    color={"fg.muted"}
                    lineClamp={1}
                  >
                    {step.expression}
                  </P>
                  <P fontSize={"xs"} fontFamily={"mono"} fontWeight={"semibold"}>
                    {typeof step.value === "number"
                      ? formatNumber(step.value)
                      : String(step.value)}
                  </P>
                </HStack>
                {step.detail && (
                  <P fontSize={"xs"} color={"fg.subtle"}>
                    {step.detail}
                  </P>
                )}
              </VStack>
            ))}
          </VStack>
        </VStack>
      )}
    </VStack>
  );
};

