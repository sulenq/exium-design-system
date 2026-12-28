// src/design-system/components/formula-builder/components/formula-editor.tsx

"use client";

import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import {
  useThemeColorPalette,
  useThemeRadii,
} from "@/design-system/stores/theme-store";
import type { FormulaEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { chakra } from "@chakra-ui/react";
import { useEffect, useState } from "react";

const SUGGESTION_COLOR_MAP = {
  variable: "blue",
  function: "orange",
  table: "green",
} as const;

function splitFunctionSignature(signature: string): {
  name: string;
  params: string[];
} {
  const openIdx = signature.indexOf("(");
  const closeIdx = signature.lastIndexOf(")");
  if (openIdx === -1 || closeIdx <= openIdx) {
    return { name: signature, params: [] };
  }
  const name = signature.slice(0, openIdx);
  const rawParams = signature.slice(openIdx + 1, closeIdx);
  return {
    name,
    params: rawParams
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  };
}

export const FormulaEditor = (props: FormulaEditorProps) => {
  // Props
  const {
    value,
    onChange,
    diagnostics,
    suggestions,
    activeFunctionHint,
    referencedVariables,
    placeholder = "IF(base > 1000, ROUND(base * 0.1, 0), 0)",
    readOnly = false,
    minH = "148px",
    textareaRef,
    onCursorChange,
    onApplySuggestion,
  } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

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

  // Scroll active suggestion item into view (matching FocusSearch pattern)
  useEffect(() => {
    if (!showSuggestions) return;
    const el = document.getElementById(`formula-suggestion-${safeActiveIdx}`);
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [showSuggestions, safeActiveIdx]);

  const parsedHint = activeFunctionHint
    ? splitFunctionSignature(activeFunctionHint.signature)
    : null;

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
    <VStack w={"full"} gap={2}>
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

        {/* Autocomplete popover (Menu-styled, strictly capped height) */}
        {showSuggestions && (
          <VStack
            role={"listbox"}
            aria-label={"Formula suggestions"}
            pos={"absolute"}
            left={0}
            right={0}
            top={"calc(100% + 6px)"}
            zIndex={"popover"}
            maxH={"220px"}
            overflowY={"auto"}
            bg={"bg.body"}
            border={"1px solid"}
            borderColor={"border.subtle"}
            rounded={radii.container}
            shadow={"sm"}
            p={1}
            gap={1}
          >
            {suggestions.map((suggestion, idx) => {
              const isActive = idx === safeActiveIdx;
              return (
                <HStack
                  key={`${suggestion.kind}-${suggestion.label}`}
                  id={`formula-suggestion-${idx}`}
                  role={"option"}
                  aria-selected={isActive}
                  justify={"space-between"}
                  align={"center"}
                  gap={3}
                  px={3}
                  py={2}
                  flexShrink={0}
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
                    <P fontFamily={"mono"} fontWeight={"medium"} lineClamp={1}>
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

      {/* Excel-style active function signature hint */}
      {isFocused && activeFunctionHint && parsedHint && (
        <HStack
          justify={"space-between"}
          align={"center"}
          gap={3}
          px={3}
          py={1.5}
          rounded={radii.component}
          bg={"bg.subtle"}
          flexWrap={"wrap"}
        >
          <P fontSize={"sm"} fontFamily={"mono"}>
            <Box as={"span"} fontWeight={"semibold"} color={"orange.fg"}>
              {`${parsedHint.name}(`}
            </Box>
            {parsedHint.params.map((param, idx) => {
              const isCurrent =
                idx === activeFunctionHint.activeArgIndex ||
                (param === "..." && activeFunctionHint.activeArgIndex >= idx);
              return (
                <Box key={`${param}-${idx}`} as={"span"}>
                  {idx > 0 && ", "}
                  <Box
                    as={"span"}
                    fontWeight={isCurrent ? "bold" : "normal"}
                    color={isCurrent ? `${colorPalette}.fg` : "fg.muted"}
                    textDecoration={isCurrent ? "underline" : undefined}
                  >
                    {param}
                  </Box>
                </Box>
              );
            })}
            <Box as={"span"} fontWeight={"semibold"} color={"orange.fg"}>
              {")"}
            </Box>
          </P>

          <P fontSize={"sm"} color={"fg.subtle"} lineClamp={1}>
            {activeFunctionHint.description}
          </P>
        </HStack>
      )}

      {/* Natural-language variable label legend */}
      {!isEmptyArray(referencedVariables) && !activeFunctionHint && (
        <HStack gap={2} px={1} flexWrap={"wrap"} align={"center"}>
          {referencedVariables.map((variable) => (
            <HStack key={variable.key} gap={1} align={"center"}>
              <P fontSize={"xs"} fontFamily={"mono"} color={"fg.muted"}>
                {variable.key}
              </P>
              <P fontSize={"xs"} color={"fg.subtle"}>
                {`= ${variable.label}`}
              </P>
            </HStack>
          ))}
        </HStack>
      )}
    </VStack>
  );
};
