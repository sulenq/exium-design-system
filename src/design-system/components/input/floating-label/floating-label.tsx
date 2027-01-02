// src/design-system/components/input/floating-label/floating-label.tsx

import type { FloatingLabelProps } from "@/design-system/components/input/floating-label/floating-label.type";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { t } from "@/shared/libs/i18n";
import { Field as ChakraField } from "@chakra-ui/react";

function resolveCssColorToken(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const trimmed = value.trim();
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("rgb") ||
    trimmed.startsWith("hsl") ||
    trimmed.startsWith("var(") ||
    trimmed.startsWith("{") ||
    trimmed === "transparent"
  ) {
    return trimmed;
  }
  return `var(--chakra-colors-${trimmed.replace(/\./g, "-")}, ${trimmed})`;
}

export const FloatingLabel = (props: FloatingLabelProps) => {
  // Props
  const {
    label,
    optional,
    left = "12px",
    right = "12px",
    labelProps,
    bg,
    background,
    backgroundColor,
    css,
    ...restProps
  } = props;

  // Derived Values
  const {
    bg: labelBg,
    background: labelBackground,
    backgroundColor: labelBackgroundColor,
    ...restLabelProps
  } = labelProps ?? {};
  const resolvedBg = resolveCssColorToken(
    bg ??
      background ??
      backgroundColor ??
      labelBg ??
      labelBackground ??
      labelBackgroundColor,
  );

  return (
    <Box
      data-part={"floating-label"}
      pos={"absolute"}
      left={left}
      right={right}
      zIndex={2}
      pointerEvents={"none"}
      css={resolvedBg ? [css, { "--floating-label-bg": resolvedBg }] : css}
      {...restProps}
    >
      <HStack
        data-part={"floating-label-content"}
        display={"inline-flex"}
        align={"center"}
        gap={2}
        maxW={"full"}
        px={"4px"}
        ml={"-4px"}
        rounded={"xs"}
      >
        {/* A real <label> linked to the field's input, so the input has an accessible name */}
        <ChakraField.Label
          data-part={"floating-label-text"}
          display={"block"}
          m={0}
          minW={0}
          overflow={"hidden"}
          textOverflow={"ellipsis"}
          whiteSpace={"nowrap"}
          color={"fg.subtle"}
          {...restLabelProps}
        >
          {label}
        </ChakraField.Label>

        {optional && (
          <Badge
            size={"xs"}
            fontSize={"2xs"}
            colorPalette={"neutral"}
            color={"fg.subtle"}
          >
            {t["common.optional"]()}
          </Badge>
        )}
      </HStack>
    </Box>
  );
};
