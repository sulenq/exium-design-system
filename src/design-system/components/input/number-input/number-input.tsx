// src/design-system/components/input/number-input/number-input.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { useFieldContextValue } from "@/design-system/components/input/context/field.context";
import {
  floatingLabelWrapperCss,
  getFloatingPlaceholder,
} from "@/design-system/styles/floating-label.css";
import { FloatingLabel } from "@/design-system/components/input/floating-label/floating-label";
import { getInputPaddingConfig } from "@/design-system/components/input/utils/input-padding.utils";
import type {
  NumberInputPendingDecimal,
  NumberInputProps,
  SteppedNumberInputProps,
} from "@/design-system/components/input/number-input/number-input.type";
import { Box } from "@/design-system/components/layout/box/box";
import { Group } from "@/design-system/components/layout/group/group";
import { VISUALLY_HIDDEN_INPUT_STYLE } from "@/design-system/constants/css-preset";
import { useAppConfigStore } from "@/design-system/stores/app-config-store";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { dispatchNativeInputEvent } from "@/shared/utils/dom/dispatch-native-input-event";
import { mergeRefs } from "@/shared/utils/react/merge-refs";
import { NumberInput as ChakraNumberInput } from "@chakra-ui/react";
import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useCallback, useRef, useState } from "react";
import { t } from "@/shared/libs/i18n";

// `valueAsNumber` is NaN while the input is empty (Number("") === NaN).
function toSyncValue(valueAsNumber: number): string {
  return Number.isNaN(valueAsNumber) ? "" : String(valueAsNumber);
}

const DEFAULT_FORMAT_OPTIONS: Intl.NumberFormatOptions = {
  useGrouping: true,
  maximumFractionDigits: 6,
};

function getDecimalSeparator(locale: string): string {
  return (
    new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value ?? "."
  );
}

function hasPendingDecimal(raw: string, decimalSep: string): boolean {
  return (
    raw.endsWith(decimalSep) || (raw.includes(decimalSep) && raw.endsWith("0"))
  );
}

function parseRawNumericValue(val: unknown): number | null {
  if (typeof val === "number") {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

// Convert NaN, "NaN", null, or undefined to "" so that Chakra/Ark does not render "NaN" when empty.
// When formatting is enabled, JS numeric values (e.g. "0.02", 5400001) are formatted for the active locale
// so Zag's NumberParser does not misread JS decimal dots as thousand separators under id-ID.
function normalizeNumberInputValue(
  val: unknown,
  locale: string,
  formatOptions?: Intl.NumberFormatOptions,
): string | undefined {
  if (val === undefined) return undefined;
  if (
    val === null ||
    val === "" ||
    val === "NaN" ||
    (typeof val === "number" && Number.isNaN(val))
  ) {
    return "";
  }
  if (!formatOptions) return String(val);

  const numeric = parseRawNumericValue(val);
  if (numeric === null) return String(val);

  return new Intl.NumberFormat(locale, formatOptions).format(numeric);
}

export const NumberInput = (props: NumberInputProps) => {
  // Props
  const {
    placeholder,
    inputProps,
    startElement,
    endElement,
    endElementPlacement = "before-stepper",
    stepper = true,
    value,
    defaultValue,
    floatingLabel: floatingLabelProp = true,
    format = true,
    formatOptions,
    locale,
    ...restProps
  } = props;

  // Contexts
  const fieldContext = useFieldContextValue();
  const isFloatingVariant =
    floatingLabelProp && fieldContext?.variant === "floating";
  const floatingLabel = isFloatingVariant ? fieldContext?.label : undefined;
  const isOptional = fieldContext?.optional;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // States
  const [isFocused, setIsFocused] = useState(false);
  const [hasInternalValue, setHasInternalValue] = useState(
    Boolean(defaultValue ?? value),
  );
  const [pendingDecimal, setPendingDecimal] =
    useState<NumberInputPendingDecimal | null>(null);
  const hasValue = value !== undefined ? Boolean(value) : hasInternalValue;

  const size = restProps.size ?? "md";

  // Adaptive stepper sizing based on input size
  const stepperConfig = {
    "2xs": { width: 18, inset: 2, iconSize: 10, peExtra: 26 },
    xs: { width: 20, inset: 2, iconSize: 11, peExtra: 28 },
    sm: { width: 24, inset: 3, iconSize: 12, peExtra: 34 },
    md: { width: 28, inset: 4, iconSize: 14, peExtra: 40 },
    lg: { width: 32, inset: 4, iconSize: 16, peExtra: 46 },
    xl: { width: 36, inset: 5, iconSize: 18, peExtra: 52 },
    "2xl": { width: 40, inset: 6, iconSize: 20, peExtra: 58 },
  }[size as "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl"] ?? {
    width: 28,
    inset: 4,

    iconSize: 14,
    peExtra: 40,
  };

  // Refs
  // Dedicated node for RHF — decoupled from the visible input, so whatever
  // Ark renders there (raw digits or a formatOptions-formatted string like
  // "€45.00") never touches what register()/getValues() reads. Must be
  // type="text" (visually hidden), NOT type="hidden" — React doesn't wire up
  // its synthetic event/value-tracking system the same way for type="hidden".
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const visibleInputRef = useRef<HTMLInputElement>(null);

  // States
  const [startElementWidth, setStartElementWidth] = useState<number>(0);
  const [endElementWidth, setEndElementWidth] = useState<number>(0);

  const startElementRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      setStartElementWidth(node.offsetWidth);
    } else {
      setStartElementWidth(0);
    }
  }, []);

  const endElementRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      setEndElementWidth(node.offsetWidth);
    } else {
      setEndElementWidth(0);
    }
  }, []);

  const numberFormat = useAppConfigStore((s) => s.numberFormat);
  const activeLocale = locale ?? numberFormat;
  const effectiveFormatOptions = format
    ? (formatOptions ?? DEFAULT_FORMAT_OPTIONS)
    : undefined;
  const decimalSeparator = getDecimalSeparator(activeLocale);

  const normalizedNumeric = parseRawNumericValue(value);
  const formattedValueProp = normalizeNumberInputValue(
    value,
    activeLocale,
    effectiveFormatOptions,
  );
  const normalizedValue =
    isFocused &&
    pendingDecimal &&
    normalizedNumeric !== null &&
    pendingDecimal.numeric === normalizedNumeric
      ? pendingDecimal.raw
      : formattedValueProp;
  const normalizedDefaultValue = normalizeNumberInputValue(
    defaultValue,
    activeLocale,
    effectiveFormatOptions,
  );

  const numberInputCore = (
    <ChakraNumberInput.Root
      locale={activeLocale}
      formatOptions={effectiveFormatOptions}
      {...restProps}
      {...(normalizedValue !== undefined && { value: normalizedValue })}
      {...(normalizedDefaultValue !== undefined && {
        defaultValue: normalizedDefaultValue,
      })}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={() => {
        setIsFocused(false);
        setPendingDecimal(null);
      }}
      onValueChange={(details) => {
        if (
          format &&
          Number.isFinite(details.valueAsNumber) &&
          hasPendingDecimal(details.value, decimalSeparator)
        ) {
          setPendingDecimal({
            raw: details.value,
            numeric: details.valueAsNumber,
          });
        } else if (pendingDecimal !== null) {
          setPendingDecimal(null);
        }

        restProps.onValueChange?.({
          value: details.valueAsNumber,
          formattedValue: details.value,
        });
        if (hiddenInputRef.current) {
          dispatchNativeInputEvent(
            hiddenInputRef.current,
            toSyncValue(details.valueAsNumber),
          );
        }
      }}
    >
      <input
        type={"text"}
        style={VISUALLY_HIDDEN_INPUT_STYLE}
        tabIndex={-1}
        aria-hidden
        defaultValue={
          inputProps?.defaultValue ??
          (normalizedDefaultValue !== undefined
            ? normalizedDefaultValue
            : undefined)
        }
        {...inputProps}
        ref={mergeRefs(hiddenInputRef, inputProps?.ref)}
      />

      <Box pos={"relative"} w={"full"}>
        {startElement && (
          <Box
            ref={startElementRef}
            pos={"absolute"}
            left={"12px"}
            top={"50%"}
            transform={"translateY(-50%)"}
            zIndex={2}
            display={"inline-flex"}
            alignItems={"center"}
            pointerEvents={"none"}
          >
            {startElement}
          </Box>
        )}

        <ChakraNumberInput.Input
          ref={visibleInputRef}
          placeholder={
            isFloatingVariant && floatingLabel
              ? getFloatingPlaceholder(placeholder)
              : placeholder
          }
          fontSize={"md"}
          rounded={radii.component}
          {...(startElement && {
            ps: `${(startElementWidth || 20) + 20}px`,
          })}
          {...(endElement
            ? {
                pe: `${(endElementWidth || 0) + (stepper ? stepperConfig.peExtra : 12)}px`,
              }
            : stepper
              ? { pe: `${stepperConfig.peExtra}px` }
              : {})}
        />

        {endElement && (
          <Box
            ref={endElementRef}
            pos={"absolute"}
            right={
              endElementPlacement === "after-stepper"
                ? "0px"
                : stepper
                  ? `${stepperConfig.width + stepperConfig.inset + 1}px`
                  : "1px"
            }
            top={"50%"}
            transform={"translateY(-50%)"}
            h={"full"}
            zIndex={2}
            display={"inline-flex"}
            alignItems={"center"}
            pointerEvents={"auto"}
          >
            {endElement}
          </Box>
        )}
      </Box>

      {stepper && (
        <ChakraNumberInput.Control
          outline={"none !important"}
          border={"none !important"}
          borderStartWidth={"0 !important"}
          divideY={"0 !important"}
          pos={"absolute"}
          top={`${stepperConfig.inset}px`}
          bottom={`${stepperConfig.inset}px`}
          insetEnd={
            endElementPlacement === "after-stepper" && endElementWidth
              ? `${endElementWidth + stepperConfig.inset}px`
              : `${stepperConfig.inset}px`
          }
          width={`${stepperConfig.width}px`}
          height={`calc(100% - ${stepperConfig.inset * 2}px)`}
          margin={"0 !important"}
          zIndex={1}
          pr={1}
        >
          <ChakraNumberInput.IncrementTrigger
            aria-label={t["common.increase"]()}
            tabIndex={-1}
            border={"none !important"}
            borderBottomWidth={"0 !important"}
            outline={"none !important"}
            boxShadow={"none !important"}
            bg={"transparent"}
            color={"fg.muted"}
            rounded={`calc(${radii.component} - 2px)`}
            // _hover={{ bg: "bg.muted" }}
            // _active={{ bg: "bg.emphasized" }}
            _disabled={{ opacity: "0.5", bg: "transparent" }}
          ></ChakraNumberInput.IncrementTrigger>

          <ChakraNumberInput.DecrementTrigger
            aria-label={t["common.decrease"]()}
            tabIndex={-1}
            border={"none !important"}
            borderTopWidth={"0 !important"}
            outline={"none !important"}
            boxShadow={"none !important"}
            bg={"transparent"}
            color={"fg.muted"}
            rounded={`calc(${radii.component} - 2px)`}
            // _hover={{ bg: "bg.muted" }}
            // _active={{ bg: "bg.emphasized" }}
            _disabled={{ opacity: "0.5", bg: "transparent" }}
          ></ChakraNumberInput.DecrementTrigger>
        </ChakraNumberInput.Control>
      )}
    </ChakraNumberInput.Root>
  );

  if (isFloatingVariant && floatingLabel) {
    const padConfig = getInputPaddingConfig(
      typeof size === "string" ? size : undefined,
    );
    const labelLeft = startElement
      ? `${(startElementWidth || 20) + 20}px`
      : padConfig.px;
    const labelRight = endElement
      ? `${(endElementWidth || 0) + (stepper ? stepperConfig.peExtra : padConfig.padX)}px`
      : stepper
        ? `${stepperConfig.peExtra}px`
        : padConfig.px;

    return (
      <Box
        pos={"relative"}
        w={restProps.w || "full"}
        css={floatingLabelWrapperCss}
        data-manual-float={"true"}
        data-floated={hasValue || isFocused ? "true" : undefined}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={() => setIsFocused(false)}
        onInput={(e) => {
          const target = e.target as HTMLInputElement;
          setHasInternalValue(Boolean(target.value));
        }}
      >
        <FloatingLabel
          label={floatingLabel}
          optional={isOptional}
          left={labelLeft}
          right={labelRight}
          labelProps={fieldContext?.labelProps}
        />

        {numberInputCore}
      </Box>
    );
  }

  return numberInputCore;
};

export const SteppedNumberInput = (props: SteppedNumberInputProps) => {
  // Props
  const {
    placeholder,
    size,
    hiddenInputProps,
    buttonVariant = "outline",
    value,
    defaultValue,
    ...restProps
  } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Refs
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const numberFormat = useAppConfigStore((s) => s.numberFormat);
  const activeLocale = restProps.locale ?? numberFormat;

  const normalizedValue = normalizeNumberInputValue(
    value,
    activeLocale,
    restProps.formatOptions,
  );
  const normalizedDefaultValue = normalizeNumberInputValue(
    defaultValue,
    activeLocale,
    restProps.formatOptions,
  );

  return (
    <ChakraNumberInput.Root
      locale={activeLocale}
      size={size}
      w={"min"}
      {...restProps}
      {...(normalizedValue !== undefined && { value: normalizedValue })}
      {...(normalizedDefaultValue !== undefined && {
        defaultValue: normalizedDefaultValue,
      })}
      onValueChange={(details) => {
        restProps.onValueChange?.({
          value: details.valueAsNumber,
          formattedValue: details.value,
        });
        if (hiddenInputRef.current) {
          dispatchNativeInputEvent(
            hiddenInputRef.current,
            toSyncValue(details.valueAsNumber),
          );
        }
      }}
    >
      <input
        type={"text"}
        style={VISUALLY_HIDDEN_INPUT_STYLE}
        tabIndex={-1}
        aria-hidden
        {...hiddenInputProps}
        ref={mergeRefs(hiddenInputRef, hiddenInputProps?.ref)}
      />

      <Group attached align={"center"}>
        <ChakraNumberInput.DecrementTrigger asChild>
          <IconButton flex={0} variant={buttonVariant} size={size}>
            <AppIcon icon={MinusIcon} />
          </IconButton>
        </ChakraNumberInput.DecrementTrigger>

        <ChakraNumberInput.Input
          placeholder={placeholder}
          flex={1}
          minW={"calc(24px + 3ch)"}
          rounded={radii.component}
          textAlign={"center"}
          fontSize={"md"}
        />

        <ChakraNumberInput.IncrementTrigger asChild>
          <IconButton flex={0} variant={buttonVariant} size={size}>
            <AppIcon icon={PlusIcon} />
          </IconButton>
        </ChakraNumberInput.IncrementTrigger>
      </Group>
    </ChakraNumberInput.Root>
  );
};
