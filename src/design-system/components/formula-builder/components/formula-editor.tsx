// src/design-system/components/formula-builder/components/formula-editor.tsx

"use client";

import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type { FormulaEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { chakra } from "@chakra-ui/react";
import { useState } from "react";

const SUGGESTION_COLOR_MAP = {
  variable: "blue",
  function: "orange",
  table: "green",
} as const;

export const FormulaEditor = (props: FormulaEditorProps) => {
  // Props
  const {
    value,
    onChange,
    diagnostics,
    suggestions,
    placeholder = "IF(base > 1000, ROUND(base * 0.1, 0), 0)",
    readOnly = false,
    minH = "148px",
    textareaRef,
    onCursorChange,
    onApplySuggestion,
  } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [isFocused, setIsFocused] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(0);
  const [dismissedAtValue, setDismissedAtValue] = useState<string | null>(null);

  // Derived Values
  const hasErrors = diagnostics.some((d) => d.severity === "error");
  const showSuggestions =
    isFocused &&
    !readOnly &&
    dismissedAtValue !== value &&
    !isEmptyArray(suggestions);
  const safeActiveIdx =
    activeSuggestionIdx < suggestions.length ? activeSuggestionIdx : 0;

  // Handlers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSuggestions) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % suggestions.length);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIdx(
        (prev) => (prev - 1 + suggestions.length) % suggestions.length,
      );
      return;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      const target = suggestions[safeActiveIdx];
      if (target) {
        onApplySuggestion(target);
        setActiveSuggestionIdx(0);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setDismissedAtValue(value);
    }
  };

  return (
    <Box pos={"relative"} w={"full"}>
      <chakra.textarea
        ref={textareaRef}
        value={value}
        placeholder={placeholder}
        readOnly={readOnly}
        spellCheck={false}
        autoComplete={"off"}
        autoCapitalize={"off"}
        aria-label={"Formula expression"}
        aria-invalid={hasErrors || undefined}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
          setDismissedAtValue(null);
          setActiveSuggestionIdx(0);
          onChange(e.target.value);
          onCursorChange(e.target.selectionStart);
        }}
        onSelect={(e: React.SyntheticEvent<HTMLTextAreaElement>) => {
          onCursorChange(e.currentTarget.selectionStart);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setTimeout(() => setIsFocused(false), 120);
        }}
        onKeyDown={handleKeyDown}
        display={"block"}
        w={"full"}
        minH={minH}
        p={4}
        rounded={radii.container}
        border={"1px solid"}
        borderColor={hasErrors ? "border.error" : "border.muted"}
        bg={"transparent"}
        color={"fg"}
        fontFamily={"mono"}
        fontSize={"md"}
        lineHeight={"1.7"}
        transition={"border-color 150ms ease"}
        css={{
          resize: "vertical",
          outline: "none",
        }}
        _focus={{
          borderColor: hasErrors ? "border.error" : "border.emphasized",
        }}
      />

      {/* Autocomplete popover (styled identically to Menu) */}
      {showSuggestions && (
        <VStack
          role={"listbox"}
          aria-label={"Formula suggestions"}
          pos={"absolute"}
          left={0}
          right={0}
          top={"calc(100% + 6px)"}
          zIndex={"popover"}
          bg={"bg.body"}
          border={"1px solid"}
          borderColor={"border.subtle"}
          rounded={radii.container}
          shadow={"sm"}
          overflow={"hidden"}
          p={1}
          gap={1}
        >
          {suggestions.map((suggestion, idx) => {
            const isActive = idx === safeActiveIdx;
            return (
              <HStack
                key={`${suggestion.kind}-${suggestion.label}`}
                role={"option"}
                aria-selected={isActive}
                justify={"space-between"}
                align={"center"}
                gap={3}
                px={3}
                py={2}
                rounded={radii.component}
                cursor={"pointer"}
                bg={isActive ? "bg.subtle" : "transparent"}
                transition={"background 120ms ease"}
                _hover={{ bg: "bg.subtle" }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onApplySuggestion(suggestion);
                  setActiveSuggestionIdx(0);
                }}
              >
                <VStack flex={1} minW={0}>
                  <P fontFamily={"mono"} fontWeight={"medium"}>
                    {suggestion.label}
                  </P>
                  {suggestion.description && (
                    <P fontSize={"sm"} color={"fg.subtle"} lineClamp={1}>
                      {suggestion.description}
                    </P>
                  )}
                </VStack>

                <Badge
                  colorPalette={SUGGESTION_COLOR_MAP[suggestion.kind]}
                  variant={"subtle"}
                  flexShrink={0}
                >
                  {suggestion.meta}
                </Badge>
              </HStack>
            );
          })}
        </VStack>
      )}
    </Box>
  );
};
