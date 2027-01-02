// src/design-system/components/input/focus-select/focus-select.tsx

import { Button } from "@/design-system/components/button/button/button";
import { Loader } from "@/design-system/components/feedback/loader/loader";
import { Skeleton } from "@/design-system/components/feedback/skeleton/skeleton";
import { StateNoResult } from "@/design-system/components/feedback/state-no-result/state.no-result";
import { StateRetry } from "@/design-system/components/feedback/state-retry/state.retry";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import type { AppIconProps } from "@/design-system/components/icon/app-icon/app-icon.type";
import { CheckIndicator } from "@/design-system/components/input/check-indicator/check-indicator";
import { useFieldContextValue } from "@/design-system/components/input/context/field.context";
import { FloatingLabel } from "@/design-system/components/input/floating-label/floating-label";
import { getInputPaddingConfig } from "@/design-system/components/input/utils/input-padding.utils";
import type {
  FocusSelectAnyProps,
  FocusSelectOption,
} from "@/design-system/components/input/focus-select/focus-select.type";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Box } from "@/design-system/components/layout/box/box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { floatingLabelWrapperCss } from "@/design-system/styles/floating-label.css";
import {
  CLICKY_STYLE_PROPS,
  applyClickyScale,
} from "@/shared/constants/styles";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { chakra } from "@chakra-ui/react";
import {
  CaretUpDownIcon,
  CheckIcon,
  PlusIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import type React from "react";
import {
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

const SKELETON_LIST_COUNT = 5;
const EMPTY_STRING_ARRAY: string[] = [];

export const FocusSelectInput = (props: FocusSelectAnyProps) => {
  // Props
  const {
    modalKey: modalKeyProp,
    title = t["common.select_option"](),
    placeholder = "",
    options = [],
    multiple = false,
    disabled = false,
    clearable = true,
    iconSize = "md",
    isFetching = false,
    isLoading = false,
    isError = false,
    onRetry,
    errorTitle,
    errorMessage,
    customOption = false,
    autoFocusSearch = false,
    size = "md",
    variant = "outline",
    w = "full",
    suffixLabel,
    triggerRender,
    children,
    renderOption,
    floatingLabel: floatingLabelProp = true,
    value: _valueProp,
    defaultValue: _defaultValueProp,
    onValueChange: _onValueChangeProp,
    ...restProps
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);
  const isFetchingLoading = Boolean(
    isFetching || isLoading || restProps.loading,
  );
  const padConfig = getInputPaddingConfig(
    typeof size === "string" ? size : undefined,
  );

  // Derived Value Mode
  const isMultiple = multiple === true;
  const isControlled = props.value !== undefined;

  const controlledSingleValue =
    !isMultiple && typeof props.value === "string" ? props.value : "";
  const defaultSingleValue =
    !isMultiple && typeof props.defaultValue === "string"
      ? props.defaultValue
      : "";

  const controlledMultiValues = useMemo<string[]>(() => {
    if (!isMultiple || !Array.isArray(props.value)) return EMPTY_STRING_ARRAY;
    return props.value;
  }, [isMultiple, props.value]);

  const defaultMultiValues = useMemo<string[]>(() => {
    if (!isMultiple || !Array.isArray(props.defaultValue)) {
      return EMPTY_STRING_ARRAY;
    }
    return props.defaultValue;
  }, [isMultiple, props.defaultValue]);

  // States (Uncontrolled & Controlled support)
  const [internalValue, setInternalValue] =
    useState<string>(defaultSingleValue);
  const [internalValues, setInternalValues] =
    useState<string[]>(defaultMultiValues);
  const [draftValues, setDraftValues] = useState<string[]>(defaultMultiValues);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Derived Values
  const resolvedValue = isControlled ? controlledSingleValue : internalValue;
  const resolvedValues = isControlled ? controlledMultiValues : internalValues;
  const hasValue = isMultiple
    ? !isEmptyArray(resolvedValues)
    : Boolean(resolvedValue);

  const resolvedTitle = title ?? t["action.select"]();
  const autoModalId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const resolvedModalKey = modalKeyProp || `focus-select-${autoModalId}`;

  // Hooks
  const {
    modalKey: effectiveModalKey,
    isOpen,
    open,
    close,
  } = usePopDisclosure({
    modalKey: resolvedModalKey,
  });

  // Sync draft selection on modal open without useEffect setState
  const [prevIsOpen, setPrevIsOpen] = useState<boolean>(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen && isMultiple) {
      setDraftValues(resolvedValues);
    }
  }

  // Refs
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  // Effects — focus search input when modal opens only if autoFocusSearch is true
  useEffect(() => {
    if (!autoFocusSearch || !isOpen || isFetchingLoading || isError) return;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    }, 50);
    return () => clearTimeout(timer);
  }, [autoFocusSearch, isOpen, isFetchingLoading, isError]);

  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.description?.toLowerCase().includes(query),
    );
  }, [options, searchQuery]);

  const selectedOption = useMemo(() => {
    if (isMultiple) return undefined;
    const found = options.find((opt) => opt.value === resolvedValue);
    if (found) return found;
    if (resolvedValue && !isFetchingLoading) {
      return { label: resolvedValue, value: resolvedValue };
    }
    return undefined;
  }, [isMultiple, options, resolvedValue, isFetchingLoading]);

  const selectedOptions = useMemo<FocusSelectOption[]>(() => {
    if (!isMultiple) return [];
    const byValue = new Map(options.map((opt) => [opt.value, opt]));
    return resolvedValues.map(
      (val) => byValue.get(val) ?? { label: val, value: val },
    );
  }, [isMultiple, options, resolvedValues]);

  const draftSet = useMemo(() => new Set(draftValues), [draftValues]);
  const filteredValues = useMemo(
    () => filteredOptions.map((opt) => opt.value),
    [filteredOptions],
  );
  const isAllFilteredSelected =
    !isEmptyArray(filteredValues) &&
    filteredValues.every((val) => draftSet.has(val));

  const triggerDisplayLabel = isMultiple
    ? selectedOptions.map((opt) => opt.label).join(", ")
    : (selectedOption?.label ?? "");

  // Handlers
  const emitSingle = (val: string, optionDetail?: FocusSelectOption) => {
    if (!isControlled) {
      setInternalValue(val);
    }
    if (props.multiple === true) return;
    props.onValueChange?.(val, optionDetail);
  };

  const emitMultiple = (vals: string[]) => {
    if (!isControlled) {
      setInternalValues(vals);
    }
    if (props.multiple !== true) return;
    const byValue = new Map(options.map((opt) => [opt.value, opt]));
    const resolvedOpts = vals.map(
      (val) => byValue.get(val) ?? { label: val, value: val },
    );
    props.onValueChange?.(vals, resolvedOpts);
  };

  const handleOptionSelect = (
    val: string,
    optionDetail?: FocusSelectOption,
  ) => {
    if (isMultiple) {
      setDraftValues((prev) =>
        prev.includes(val)
          ? prev.filter((item) => item !== val)
          : [...prev, val],
      );
      return;
    }

    const selectedOpt = optionDetail ??
      filteredOptions.find((opt) => opt.value === val) ?? {
        label: val,
        value: val,
      };
    emitSingle(val, selectedOpt);
    close();
  };

  const handleToggleSelectAllFiltered = () => {
    if (isAllFilteredSelected) {
      const targetSet = new Set(filteredValues);
      setDraftValues((prev) => prev.filter((val) => !targetSet.has(val)));
      return;
    }
    setDraftValues((prev) => {
      const nextSet = new Set(prev);
      const next = [...prev];
      for (const val of filteredValues) {
        if (!nextSet.has(val)) {
          nextSet.add(val);
          next.push(val);
        }
      }
      return next;
    });
  };

  const handleConfirmMultiple = () => {
    emitMultiple(draftValues);
    close();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    if (isMultiple) {
      emitMultiple([]);
      return;
    }
    emitSingle("", undefined);
  };

  const handleResetSelection = () => {
    if (isMultiple) {
      setDraftValues([]);
      return;
    }
    emitSingle("", undefined);
    close();
  };

  // Contexts
  const fieldContext = useFieldContextValue();
  const isFloatingField =
    floatingLabelProp && fieldContext?.variant === "floating";
  const floatingLabel = isFloatingField ? fieldContext?.label : undefined;
  const isOptional = fieldContext?.optional;
  const isLabelFloating = hasValue;

  // Trigger Node
  const customTrigger = triggerRender ?? children;

  // Helper
  const renderStartElement = (
    element?: React.ReactNode | React.ComponentType,
    iconFallback?: React.ComponentType,
    fallbackIconSize?: AppIconProps["size"],
  ) => {
    const target = element ?? iconFallback;
    if (!target) return null;
    if (isValidElement(target)) return target;
    if (
      typeof target === "function" ||
      (typeof target === "object" && target !== null && "render" in target)
    ) {
      const Component = target as React.ComponentType;
      return <AppIcon icon={Component} size={fallbackIconSize} />;
    }
    return <>{target}</>;
  };

  const renderTrigger = () => {
    if (typeof customTrigger === "function") {
      return customTrigger({
        selectedOption,
        selectedOptions,
        value: resolvedValue,
        values: resolvedValues,
        placeholder,
        disabled,
        clearable,
        isOpen,
        open,
        close,
        handleClear,
      });
    }

    if (customTrigger) {
      return customTrigger;
    }

    return (
      <chakra.button
        type={"button"}
        pos={"relative"}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"space-between"}
        w={w}
        minW={0}
        maxW={"full"}
        h={
          isFloatingField && floatingLabel
            ? "48px"
            : size === "sm"
              ? 8
              : size === "lg"
                ? 12
                : 10
        }
        pt={isFloatingField && floatingLabel ? "20px" : undefined}
        pb={isFloatingField && floatingLabel ? "6px" : undefined}
        pl={padConfig.space}
        pr={`${padConfig.endPaddingPx}px`}
        rounded={radii.component}
        border={variant === "outline" ? "1px solid" : undefined}
        borderColor={variant === "outline" ? "border" : undefined}
        bg={"transparent"}
        _hover={variant === "ghost" ? { bg: "bg.subtle" } : undefined}
        cursor={disabled || isFetchingLoading ? "not-allowed" : "pointer"}
        opacity={disabled ? 0.5 : 1}
        textAlign={"start"}
        aria-disabled={disabled || isFetchingLoading || undefined}
        data-has-value={hasValue ? "true" : "false"}
        data-manual-float={"true"}
        data-floated={isLabelFloating ? "true" : undefined}
        css={
          isFloatingField && floatingLabel ? floatingLabelWrapperCss : undefined
        }
        {...(isFloatingField &&
          floatingLabel && {
            "data-part": "floating-trigger",
          })}
        {...CLICKY_STYLE_PROPS}
        {...restProps}
        onPointerDown={(e) => {
          if (!disabled && !isFetchingLoading) {
            applyClickyScale(e.currentTarget);
          }
        }}
      >
        {isFloatingField && floatingLabel && (
          <FloatingLabel
            label={floatingLabel}
            optional={isOptional}
            left={padConfig.px}
            right={`${padConfig.endPaddingPx}px`}
          />
        )}

        <HStack flex={1} minW={0} gap={2} align={"center"}>
          {isFetchingLoading && !hasValue ? (
            <Skeleton
              h={"16px"}
              w={"120px"}
              bg={"bg.subtle"}
              display={"inline-block"}
            />
          ) : (
            <>
              {!isMultiple &&
                renderStartElement(
                  selectedOption?.startElement,
                  selectedOption?.icon,
                  iconSize,
                )}

              <P
                minH={"20px"}
                maxH={"20px"}
                lineHeight={"20px"}
                whiteSpace={"nowrap"}
                overflow={"hidden"}
                textOverflow={"ellipsis"}
                display={"inline-block"}
                minW={0}
                fontSize={props?.fontSize ?? "md"}
                color={hasValue ? "fg" : "fg.subtle"}
                data-placeholder={!hasValue ? "true" : undefined}
                opacity={isFloatingField && floatingLabel && !hasValue ? 0 : 1}
              >
                {hasValue ? triggerDisplayLabel : placeholder}
              </P>

              {suffixLabel && (
                <P fontSize={props?.fontSize ?? "md"}>{suffixLabel}</P>
              )}
            </>
          )}
        </HStack>

        <HStack
          gap={2}
          pos={"absolute"}
          right={padConfig.space}
          top={"50%"}
          transform={"translateY(-50%)"}
          align={"center"}
          justify={"center"}
          pointerEvents={"auto"}
        >
          {isFetchingLoading ? (
            <Loader size={"xs"} />
          ) : clearable && hasValue && !disabled ? (
            <AppIcon
              icon={XCircleIcon}
              weight={"fill"}
              size={"md"}
              cursor={"pointer"}
              color={props?.color ?? "fg.muted"}
              _hover={{ color: "fg" }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={handleClear}
            />
          ) : (
            <AppIcon
              icon={CaretUpDownIcon}
              size={iconSize}
              color={props?.color ?? "fg"}
            />
          )}
        </HStack>
      </chakra.button>
    );
  };

  const triggerContent = (
    <Modal.Trigger asChild disabled={disabled || isFetchingLoading}>
      {renderTrigger()}
    </Modal.Trigger>
  );

  const isCustomValueSelected =
    !isMultiple &&
    Boolean(resolvedValue) &&
    !options.some((opt) => opt.value === resolvedValue);

  const hasSearchQuery = Boolean(searchQuery.trim());
  const selectAllLabel = hasSearchQuery
    ? t["focus_select.select_all_results_count"]({
        count: filteredOptions.length,
      })
    : t["focus_select.select_all_count"]({ count: filteredOptions.length });

  // Listbox keyboard navigation: ArrowUp/ArrowDown/Home/End move between options
  function focusOption(target: "first" | "last" | "next" | "prev") {
    const optionElements = Array.from(
      listboxRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="option"]',
      ) ?? [],
    );
    if (isEmptyArray(optionElements)) return;
    const currentIndex = optionElements.findIndex(
      (element) => element === document.activeElement,
    );
    const lastIndex = optionElements.length - 1;
    const nextIndex = {
      first: 0,
      last: lastIndex,
      next: currentIndex < 0 ? 0 : Math.min(currentIndex + 1, lastIndex),
      prev: currentIndex <= 0 ? 0 : currentIndex - 1,
    }[target];
    optionElements[nextIndex]?.focus();
  }

  function handleListboxKeyDown(event: React.KeyboardEvent) {
    const keyMap: Record<string, "first" | "last" | "next" | "prev"> = {
      ArrowDown: "next",
      ArrowUp: "prev",
      Home: "first",
      End: "last",
    };
    const target = keyMap[event.key];
    if (!target) return;
    event.preventDefault();
    if (
      target === "prev" &&
      listboxRef.current?.querySelector('[role="option"]') ===
        document.activeElement
    ) {
      searchInputRef.current?.focus();
      return;
    }
    focusOption(target);
  }

  return (
    <Modal.Root
      modalKey={effectiveModalKey}
      opened={isOpen}
      open={open}
      close={close}
      onExitComplete={() => {
        setSearchQuery("");
        if (
          typeof document !== "undefined" &&
          document.activeElement instanceof HTMLElement
        ) {
          document.activeElement.blur();
        }
      }}
    >
      {triggerContent}

      <Modal.Content>
        <Modal.Header>
          <Modal.Title fontWeight={"semibold"}>{resolvedTitle}</Modal.Title>

          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body p={0}>
          {/* Always render SearchInput when not fetching */}
          {!isFetchingLoading && !isError && (
            <VStack w={"full"} px={4} pt={"2px"} mb={3}>
              <SearchInput
                ref={searchInputRef}
                placeholder={t["action.search"]()}
                onValueChange={setSearchQuery}
                w={"full"}
                autoFocus={autoFocusSearch}
                aria-controls={listboxId}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    focusOption("first");
                  }
                }}
              />
            </VStack>
          )}

          {customOption && !isFetchingLoading && !isError && (
            <VStack w={"full"} px={4} mb={3}>
              <Button
                variant={
                  isCustomValueSelected && resolvedValue === searchQuery.trim()
                    ? "subtle"
                    : "outline"
                }
                w={"full"}
                py={3}
                px={3}
                justifyContent={"space-between"}
                alignItems={"center"}
                onClick={() => {
                  if (searchQuery.trim()) {
                    handleOptionSelect(searchQuery.trim(), {
                      label: searchQuery.trim(),
                      value: searchQuery.trim(),
                      description: t["focus_select.custom_option"](),
                    });
                  }
                }}
                disabled={!searchQuery.trim()}
              >
                <HStack gap={3} align={"center"} flex={1}>
                  <AppIcon icon={PlusIcon} size={"sm"} />

                  <P lineClamp={1}>
                    {searchQuery.trim()
                      ? searchQuery.trim()
                      : t["focus_select.custom_hint"]()}
                  </P>
                </HStack>

                <Badge>{t["focus_select.custom_option"]()}</Badge>
              </Button>
            </VStack>
          )}

          {/* Clean options list container */}
          <VScrollContainer w={"full"} maxH={"300px"} px={4} pb={4}>
            {isFetchingLoading ? (
              <VStack gap={2} w={"full"} h={"240px"}>
                {Array.from({ length: SKELETON_LIST_COUNT }).map((_, index) => (
                  <Skeleton key={`skeleton-${index + 1}`} w={"full"} flex={1} />
                ))}
              </VStack>
            ) : isError ? (
              <StateRetry
                onRetry={onRetry}
                title={errorTitle}
                description={errorMessage}
              />
            ) : isEmptyArray(filteredOptions) ? (
              <StateNoResult query={searchQuery || "..."} />
            ) : (
              <VStack
                ref={listboxRef}
                id={listboxId}
                role={"listbox"}
                aria-label={String(resolvedTitle)}
                aria-multiselectable={isMultiple}
                gap={1}
                w={"full"}
                onKeyDown={handleListboxKeyDown}
              >
                {isMultiple && (
                  <>
                    <Button
                      variant={"ghost"}
                      w={"full"}
                      minH={"40px"}
                      h={"max"}
                      px={3}
                      py={2}
                      alignItems={"center"}
                      justifyContent={"space-between"}
                      onClick={handleToggleSelectAllFiltered}
                    >
                      <P
                        fontWeight={"medium"}
                        color={
                          isAllFilteredSelected
                            ? `${colorPalette}.fg`
                            : "fg.muted"
                        }
                        textAlign={"start"}
                      >
                        {selectAllLabel}
                      </P>

                      <CheckIndicator checked={isAllFilteredSelected} />
                    </Button>

                    <Box h={"1px"} bg={"border.subtle"} mx={3} my={1} />
                  </>
                )}

                {filteredOptions.map((opt) => {
                  const isSelected = isMultiple
                    ? draftSet.has(opt.value)
                    : opt.value === resolvedValue;

                  return (
                    <Button
                      key={opt.value}
                      role={"option"}
                      aria-selected={isSelected}
                      variant={isSelected ? "subtle" : "ghost"}
                      w={"full"}
                      minH={"40px"}
                      h={"max"}
                      px={3}
                      py={2}
                      alignItems={"center"}
                      justifyContent={"start"}
                      onClick={() => handleOptionSelect(opt.value, opt)}
                    >
                      {renderOption ? (
                        renderOption(opt)
                      ) : (
                        <HStack
                          gap={3}
                          align={"center"}
                          flex={1}
                          justify={"start"}
                        >
                          {renderStartElement(opt.startElement, opt.icon, "sm")}
                          <VStack align={"start"}>
                            <P
                              lineClamp={1}
                              fontWeight={isSelected ? "semibold" : "normal"}
                              textAlign={"start"}
                            >
                              {opt.label}
                            </P>

                            {opt.description && (
                              <P
                                lineClamp={1}
                                fontSize={"xs"}
                                textAlign={"start"}
                                color={"fg.subtle"}
                              >
                                {opt.description}
                              </P>
                            )}
                          </VStack>
                        </HStack>
                      )}

                      {isMultiple && <CheckIndicator checked={isSelected} />}

                      {!isMultiple && isSelected && (
                        <AppIcon
                          icon={CheckIcon}
                          color={`${colorPalette}.fg`}
                          mr={"-2px"}
                        />
                      )}
                    </Button>
                  );
                })}
              </VStack>
            )}
          </VScrollContainer>
        </Modal.Body>

        {!isMultiple && clearable && (
          <Modal.Footer>
            <Button
              variant={"ghost"}
              bouncy={true}
              w={"full"}
              disabled={!resolvedValue}
              onClick={handleResetSelection}
            >
              {t["action.reset"]()}
            </Button>
          </Modal.Footer>
        )}

        {isMultiple && (
          <Modal.Footer>
            <VStack gap={2} w={"full"}>
              <Button primary={true} w={"full"} onClick={handleConfirmMultiple}>
                {t["action.select"]()}
                {!isEmptyArray(draftValues) && ` (${draftValues.length})`}
              </Button>

              {clearable && (
                <Button
                  variant={"ghost"}
                  bouncy={true}
                  w={"full"}
                  disabled={isEmptyArray(draftValues)}
                  onClick={handleResetSelection}
                >
                  {t["action.reset"]()}
                </Button>
              )}
            </VStack>
          </Modal.Footer>
        )}
      </Modal.Content>
    </Modal.Root>
  );
};
