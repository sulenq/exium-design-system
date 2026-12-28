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
import { chakra } from "@chakra-ui/react";
import type {
  FormulaDiagnostic,
  FormulaToken,
  FormulaTokenKind,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useRef, useState } from "react";

const TOKEN_COLOR_MAP: Record<FormulaTokenKind, string> = {
  number: "blue.fg",
  string: "green.fg",
  boolean: "purple.fg",
  identifier: "fg",
  function: "orange.fg",
  operator: "pink.fg",
  paren: "fg.muted",
  comma: "fg.muted",
  unknown: "fg.error",
};

const SUGGESTION_COLOR_MAP = {
  variable: "blue",
  function: "orange",
  table: "green",
} as const;

function hasErrorOverlap(
  token: FormulaToken,
  diagnostics: FormulaDiagnostic[],
): boolean {
  return diagnostics.some(
    (d) =>
      d.severity === "error" &&
      Math.max(token.start, d.start) < Math.min(token.end, d.end),
  );
}

export const FormulaEditor = (props: FormulaEditorProps) => {
  // Props
  const {
    value,
    onChange,
    tokens,
    diagnostics,
    suggestions,
    placeholder = 'Write formula, e.g. IF(base > 1000, ROUND(base * 0.1, 0), 0)',
    readOnly = false,
    minH = "128px",
    textareaRef,
    onCursorChange,
    onApplySuggestion,
  } = props;

  // Stores
  const radii = useThemeRadii();

  // Refs
  const backdropRef = useRef<HTMLDivElement | null>(null);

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

  const segments: Array<{
    key: string;
    text: string;
    color?: string;
    isError?: boolean;
    isFunction?: boolean;
  }> = [];

  let cursor = 0;
  for (const token of tokens) {
    if (token.start > cursor) {
      segments.push({
        key: `ws-${cursor}`,
        text: value.slice(cursor, token.start),
      });
    }
    segments.push({
      key: `tok-${token.start}-${token.end}`,
      text: value.slice(token.start, token.end),
      color: TOKEN_COLOR_MAP[token.kind],
      isError: hasErrorOverlap(token, diagnostics),
      isFunction: token.kind === "function",
    });
    cursor = token.end;
  }
  if (cursor < value.length) {
    segments.push({
      key: `tail-${cursor}`,
      text: value.slice(cursor),
    });
  }

  // Handlers
  const syncScroll = () => {
    const ta = textareaRef.current;
    const backdrop = backdropRef.current;
    if (!ta || !backdrop) return;
    backdrop.scrollTop = ta.scrollTop;
    backdrop.scrollLeft = ta.scrollLeft;
  };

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

  const sharedTypography = {
    fontFamily: "mono",
    fontSize: "sm",
    lineHeight: "1.65",
    p: 3,
    whiteSpace: "pre-wrap" as const,
    wordBreak: "break-word" as const,
    letterSpacing: "0",
  };

  const activeBorderColor = hasErrors
    ? "border.error"
    : isFocused
      ? "border.emphasized"
      : "border.muted";

  return (
    <Box pos={"relative"} w={"full"}>
      <Box
        pos={"relative"}
        w={"full"}
        minH={minH}
        rounded={radii.component}
        borderWidth={"1px"}
        borderColor={activeBorderColor}
        bg={"bg.body"}
        overflow={"hidden"}
        transition={"border-color 150ms ease"}
      >
        {/* Synchronized syntax-highlighted backdrop */}
        <Box
          ref={backdropRef}
          aria-hidden={"true"}
          pointerEvents={"none"}
          pos={"absolute"}
          inset={0}
          overflow={"hidden"}
          {...sharedTypography}
        >
          {!value && (
            <Box as={"span"} color={"fg.subtle"}>
              {placeholder}
            </Box>
          )}
          {value &&
            segments.map((seg) => (
              <Box
                key={seg.key}
                as={"span"}
                color={seg.color}
                fontWeight={seg.isFunction ? "semibold" : undefined}
                textDecoration={seg.isError ? "underline wavy" : undefined}
                textDecorationColor={seg.isError ? "fg.error" : undefined}
              >
                {seg.text}
              </Box>
            ))}
          {value.endsWith("\n") && "\n"}
        </Box>

        {/* Native transparent textarea for native selection, copy/paste, and undo/redo */}
        <chakra.textarea
          ref={textareaRef}
          value={value}
          readOnly={readOnly}
          spellCheck={false}
          autoComplete={"off"}
          autoCapitalize={"off"}
          aria-label={"Formula expression"}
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
          onScroll={syncScroll}
          pos={"relative"}
          zIndex={1}
          display={"block"}
          w={"full"}
          minH={minH}
          bg={"transparent"}
          color={"transparent"}
          css={{
            caretColor: "var(--chakra-colors-fg)",
            resize: "vertical",
            outline: "none",
          }}
          {...sharedTypography}
        />
      </Box>

      {/* Autocomplete dropdown */}
      {showSuggestions && (
        <VStack
          role={"listbox"}
          aria-label={"Formula suggestions"}
          pos={"absolute"}
          left={0}
          right={0}
          top={"calc(100% + 4px)"}
          zIndex={20}
          bg={"bg.panel"}
          borderWidth={"1px"}
          borderColor={"border.muted"}
          rounded={radii.component}
          shadow={"md"}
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
                _hover={{ bg: "bg.subtle" }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onApplySuggestion(suggestion);
                  setActiveSuggestionIdx(0);
                }}
              >
                <VStack flex={1} minW={0}>
                  <P fontFamily={"mono"} fontSize={"xs"} fontWeight={"medium"}>
                    {suggestion.label}
                  </P>
                  {suggestion.description && (
                    <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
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

