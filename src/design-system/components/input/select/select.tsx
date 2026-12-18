// src/design-system/components/input/select/select.tsx

import {
  CLICKY_STYLE_PROPS,
  applyClickyScale,
} from "@/shared/constants/styles";
import { t } from "@/shared/libs/i18n";

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { useFieldContextValue } from "@/design-system/components/input/context/field.context";
import { FloatingLabel } from "@/design-system/components/input/floating-label/floating-label";
import { floatingLabelWrapperCss } from "@/design-system/styles/floating-label.css";
import type {
  SelectOption,
  SelectProps,
} from "@/design-system/components/input/select/select.type";
import { Skeleton } from "@/design-system/components/feedback/skeleton/skeleton";
import { StateNoResult } from "@/design-system/components/feedback/state-no-result/state.no-result";
import { StateRetry } from "@/design-system/components/feedback/state-retry/state.retry";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { isEmptyArray } from "@/shared/utils/data/array";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";
import type { FocusSelectOption } from "@/design-system/components/input/focus-select/focus-select.type";
import {
  Select as ChakraSelect,
  createListCollection,
  Portal,
} from "@chakra-ui/react";
import { CaretDownIcon, XCircleIcon } from "@phosphor-icons/react";
import type React from "react";
import { isValidElement, useMemo, useState } from "react";

const EMPTY_OPTIONS: SelectOption[] = [];

export default function SelectInput(props: SelectProps) {
  // Hooks
  const isSmallViewport = useIsSmallViewport();

  // Props
  const {
    value: controlledValue,
    defaultValue = "",
    onValueChange,
    options: optionsProp,
    placeholder = "",
    clearable = true,
    size = "md",
    iconSize = "md",
    portalled = true,
    portalRef,
    suffixLabel,
    triggerRender: customTrigger,
    renderOption,
    contentProps,
    _hover,
    disabled = false,
    isFetching = false,
    isLoading = false,
    isError = false,
    onRetry,
    errorTitle,
    errorMessage,
    title = t["common.select_option"](),
    modalKey,
    floatingLabel: floatingLabelProp = true,
    ...restProps
  } = props;

  const options = optionsProp ?? EMPTY_OPTIONS;
  const isFetchingLoading = Boolean(isFetching || isLoading);

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);
  const fieldContext = useFieldContextValue();
  const isFloatingField =
    floatingLabelProp && fieldContext?.variant === "floating";
  const floatingLabel = isFloatingField ? fieldContext?.label : undefined;
  const isOptional = fieldContext?.optional;

  // States (Controlled & Uncontrolled support)
  const [internalValue, setInternalValue] = useState<string>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const resolvedValue = isControlled ? controlledValue : internalValue;

  // Derived Values
  const focusSelectOptions: FocusSelectOption[] = useMemo(() => {
    return options.map((opt) => ({
      label: opt.label,
      value: String(opt.value),
      description: opt.description,
      startElement: opt.startElement,
      icon: opt.icon,
    }));
  }, [options]);

  const selectedOption = useMemo(() => {
    return options.find((opt) => String(opt.value) === String(resolvedValue));
  }, [options, resolvedValue]);

  const collection = useMemo(
    () =>
      createListCollection({
        items: options,
        itemToString: (item) => item.label,
        itemToValue: (item) => String(item.value),
      }),
    [options],
  );

  // Render FocusSelectInput when on small viewport
  if (isSmallViewport) {
    return (
      <FocusSelectInput
        {...(restProps as Record<string, unknown>)}
        modalKey={modalKey}
        title={title ?? placeholder}
        placeholder={placeholder}
        options={focusSelectOptions}
        value={resolvedValue}
        defaultValue={defaultValue}
        onValueChange={(val) => {
          if (!isControlled) {
            setInternalValue(val);
          }
          const matched = options.find(
            (opt) => String(opt.value) === String(val),
          );
          onValueChange?.(val, matched);
        }}
        disabled={disabled}
        clearable={clearable}
        suffixLabel={suffixLabel}
        iconSize={iconSize}
        isFetching={isFetching}
        isLoading={isLoading}
        isError={isError}
        onRetry={onRetry}
        errorTitle={errorTitle}
        errorMessage={errorMessage}
        size={size}
        variant={restProps.variant}
        floatingLabel={floatingLabelProp}
        renderOption={
          renderOption
            ? (opt) => {
                const originalOpt =
                  options.find((o) => String(o.value) === String(opt.value)) ??
                  (opt as unknown as SelectOption);
                return renderOption(originalOpt);
              }
            : undefined
        }
      />
    );
  }

  // Handlers
  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    if (!isControlled) {
      setInternalValue("");
    }
    onValueChange?.("", undefined);
  };

  const renderStartElement = (
    element?: React.ReactNode | React.ComponentType,
    iconFallback?: React.ComponentType,
    iconSize: "xs" | "sm" | "md" | "lg" | "xl" = "sm",
  ) => {
    const target = element ?? iconFallback;
    if (!target) return null;
    if (isValidElement(target)) return target;
    if (
      typeof target === "function" ||
      (typeof target === "object" && target !== null && "render" in target)
    ) {
      const Component = target as React.ComponentType;
      return <AppIcon icon={Component} size={iconSize} />;
    }
    return <>{target}</>;
  };

  const hasValue = Boolean(resolvedValue);

  const renderTriggerContent = () => {
    if (typeof customTrigger === "function") {
      return customTrigger({
        selectedOption,
        value: resolvedValue,
        placeholder,
        disabled,
        clearable,
        handleClear,
      });
    }

    if (customTrigger) {
      return customTrigger;
    }

    return (
      <HStack w={"full"} justify={"space-between"} align={"center"} gap={2}>
        <HStack flex={1} minW={0} gap={2} align={"center"}>
          {renderStartElement(
            selectedOption?.startElement,
            selectedOption?.icon,
            "sm",
          )}

          <ChakraSelect.ValueText
            placeholder={placeholder}
            minH={"20px"}
            maxH={"20px"}
            lineHeight={"20px"}
            whiteSpace={"nowrap"}
            overflow={"hidden"}
            textOverflow={"ellipsis"}
            display={"inline-block"}
            minW={0}
            fontSize={props?.fontSize ?? "md"}
            opacity={
              isFloatingField && floatingLabel && !selectedOption ? 0 : 1
            }
          />

          {suffixLabel && (
            <Box fontSize={props?.fontSize ?? "md"}>{suffixLabel}</Box>
          )}
        </HStack>

        <HStack
          gap={3}
          position={"absolute"}
          right={3}
          top={"50%"}
          transform={"translateY(-50%)"}
          align={"center"}
          justify={"center"}
          pointerEvents={"auto"}
        >
          {clearable && hasValue && !disabled ? (
            <AppIcon
              icon={XCircleIcon}
              weight={"fill"}
              size={"md"}
              cursor={"pointer"}
              color={props?.color ?? "fg.muted"}
              mr={"-2px"}
              _hover={{ color: "fg" }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={handleClear}
            />
          ) : (
            <AppIcon
              icon={CaretDownIcon}
              size={iconSize}
              color={props?.color ?? "fg"}
              mr={"-2px"}
            />
          )}
        </HStack>
      </HStack>
    );
  };

  return (
    <ChakraSelect.Root
      collection={collection}
      size={size}
      value={resolvedValue ? [resolvedValue] : []}
      colorPalette={"neutral"}
      disabled={disabled}
      ids={{
        hiddenSelect: restProps.id
          ? `${restProps.id}-hidden-select`
          : undefined,
      }}
      onValueChange={(e) => {
        const nextVal = e.value[0] ?? "";
        if (!isControlled) {
          setInternalValue(nextVal);
        }
        const matched = options.find(
          (opt) => String(opt.value) === String(nextVal),
        );
        onValueChange?.(nextVal, matched);
      }}
      {...restProps}
    >
      <ChakraSelect.HiddenSelect />

      <Tooltip
        disabled={!hasValue && !placeholder}
        content={
          <HStack align={"center"} gap={1}>
            {renderStartElement(
              selectedOption?.startElement,
              selectedOption?.icon,
              "sm",
            )}
            <P fontSize={"sm"} whiteSpace={"nowrap"}>
              {selectedOption?.label ?? placeholder}
            </P>

            {suffixLabel}
          </HStack>
        }
      >
        <Box
          position={"relative"}
          w={"full"}
          css={
            isFloatingField && floatingLabel
              ? floatingLabelWrapperCss
              : undefined
          }
          data-manual-float={"true"}
          data-floated={resolvedValue ? "true" : undefined}
        >
          {isFloatingField && floatingLabel && (
            <FloatingLabel
              label={floatingLabel}
              optional={isOptional}
              left={
                size === "xs"
                  ? "8px"
                  : size === "sm"
                    ? "10px"
                    : size === "lg"
                      ? "16px"
                      : size === "xl"
                        ? "18px"
                        : "12px"
              }
            />
          )}
          <ChakraSelect.Control rounded={radii.component} _hover={_hover}>
            <ChakraSelect.Trigger
              rounded={radii.component}
              cursor={"pointer"}
              minW={0}
              pl={
                size === "xs"
                  ? 2
                  : size === "sm"
                    ? 2.5
                    : size === "lg"
                      ? 4
                      : size === "xl"
                        ? 4.5
                        : 3
              }
              pr={clearable && hasValue && !disabled ? "52px" : "36px"}
              {...CLICKY_STYLE_PROPS}
              {...(restProps as ChakraSelect.TriggerProps)}
              onPointerDown={(e) => applyClickyScale(e.currentTarget)}
            >
              {renderTriggerContent()}
            </ChakraSelect.Trigger>
          </ChakraSelect.Control>
        </Box>
      </Tooltip>

      <Portal container={portalRef} disabled={!portalled}>
        <ChakraSelect.Positioner>
          <ChakraSelect.Content
            gap={1}
            minW={"160px"}
            bg={"bg.body"}
            rounded={radii.container}
            border={"1px solid {colors.border.subtle}"}
            shadow={"sm"}
            {...contentProps}
            _open={{
              animation: "scale-up",
              animationDuration: "slow",
            }}
            _closed={{
              animation: "scale-down",
              animationDuration: "moderate",
            }}
          >
            {isFetchingLoading ? (
              <VStack gap={3} w={"full"} p={2}>
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton
                    key={`select-skeleton-${index + 1}`}
                    w={"full"}
                    h={"32px"}
                  />
                ))}
              </VStack>
            ) : isError ? (
              <Box p={2}>
                <StateRetry
                  onRetry={onRetry}
                  title={errorTitle}
                  description={errorMessage}
                />
              </Box>
            ) : isEmptyArray(options) ? (
              <Box p={2}>
                <StateNoResult />
              </Box>
            ) : (
              collection.items.map((item) => (
                <ChakraSelect.Item
                  key={String(item.value)}
                  item={item}
                  gap={2}
                  p={2}
                  rounded={radii.component}
                  fontSize={restProps.fontSize}
                  cursor={"pointer"}
                  transition={"200ms"}
                  _hover={{
                    bg: "bg.subtle",
                  }}
                  _selected={{
                    bg: "bg.muted",
                  }}
                >
                  {renderOption ? (
                    renderOption(item)
                  ) : (
                    <HStack gap={2} align={"center"} flex={1} minW={0}>
                      {renderStartElement(item.startElement, item.icon, "sm")}
                      {item.label}
                    </HStack>
                  )}

                  <ChakraSelect.ItemIndicator
                    color={`${colorPalette}.fg`}
                  />
                </ChakraSelect.Item>
              ))
            )}
          </ChakraSelect.Content>
        </ChakraSelect.Positioner>
      </Portal>
    </ChakraSelect.Root>
  );
}
