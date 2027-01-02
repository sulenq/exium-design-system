// src/design-system/components/formula-builder/components/formula-editor.tsx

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
import { t } from "@/shared/libs/i18n";
import type {
  FormulaDiagnostic,
  FormulaToken,
  FormulaTokenKind,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { getLocalizedFunctionDescription } from "@/design-system/components/formula-builder/utils/formula.i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { chakra } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";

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

// Strictly shared typography & box metrics between the syntax-highlight backdrop
// and the native textarea. Only `color` may vary inside token spans so the
// native caret and selection never drift by even a single pixel.
const SHARED_LAYER_CSS = {
  boxSizing: "border-box" as const,
  margin: "0",
  padding: "16px",
  borderWidth: "1px",
  borderStyle: "solid" as const,
  fontFamily: "var(--chakra-fonts-mono)",
  fontSize: "var(--chakra-font-sizes-md)",
  fontWeight: 400,
  fontStyle: "normal" as const,
  fontVariantLigatures: "none" as const,
  fontFeatureSettings: '"zero" 1',
  letterSpacing: "0px",
  wordSpacing: "0px",
  lineHeight: "1.7",
  whiteSpace: "pre-wrap" as const,
  overflowWrap: "break-word" as const,
  wordBreak: "normal" as const,
  tabSize: 2,
  overflowY: "auto" as const,
  overflowX: "hidden" as const,
  scrollbarGutter: "stable" as const,
};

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

const SUGGESTION_POPOVER_WIDTH = 340;

const MIRROR_STYLE_PROPS = [
  "boxSizing",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariantLigatures",
  "fontFeatureSettings",
  "letterSpacing",
  "wordSpacing",
  "lineHeight",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "whiteSpace",
  "overflowWrap",
  "wordBreak",
  "tabSize",
] as const;

function measureCaretCoords(ta: HTMLTextAreaElement): {
  left: number;
  top: number;
} {
  const computed = window.getComputedStyle(ta);
  const mirror = document.createElement("div");
  mirror.style.position = "fixed";
  mirror.style.visibility = "hidden";
  mirror.style.pointerEvents = "none";
  mirror.style.top = "0";
  mirror.style.left = "-9999px";
  mirror.style.width = `${ta.offsetWidth}px`;
  mirror.style.overflow = "hidden";

  for (const prop of MIRROR_STYLE_PROPS) {
    mirror.style[prop] = computed[prop];
  }

  const caretIdx = ta.selectionStart ?? ta.value.length;
  mirror.textContent = ta.value.slice(0, caretIdx);

  const marker = document.createElement("span");
  marker.textContent = "\u200b";
  mirror.appendChild(marker);

  document.body.appendChild(mirror);
  const rawLeft = marker.offsetLeft - ta.scrollLeft;
  const rawTop = marker.offsetTop + marker.offsetHeight - ta.scrollTop;
  document.body.removeChild(mirror);

  const popoverWidth = Math.min(SUGGESTION_POPOVER_WIDTH, ta.offsetWidth);
  const maxLeft = Math.max(0, ta.offsetWidth - popoverWidth);

  return {
    left: Math.min(Math.max(0, rawLeft), maxLeft),
    top: Math.max(0, rawTop + 4),
  };
}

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
    tokens,
    diagnostics,
    suggestions,
    activeFunctionHint,
    referencedVariables,
    placeholder = t["formula_builder.placeholder"](),
    readOnly = false,
    showHints = true,
    minH = "148px",
    textareaRef,
    onCursorChange,
    onApplySuggestion,
  } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  // Refs
  const backdropRef = useRef<HTMLDivElement | null>(null);

  // States
  const [isFocused, setIsFocused] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(0);
  const [caretCoords, setCaretCoords] = useState({ left: 16, top: 44 });

  // Derived Values
  const hasErrors = diagnostics.some((d) => d.severity === "error");
  const showSuggestions =
    isFocused && !readOnly && isSuggestionsOpen && !isEmptyArray(suggestions);
  const safeActiveIdx =
    activeSuggestionIdx < suggestions.length ? activeSuggestionIdx : 0;

  const parsedHint = activeFunctionHint
    ? splitFunctionSignature(activeFunctionHint.signature)
    : null;
  const showFunctionHint =
    isFocused && Boolean(activeFunctionHint && parsedHint);

  const segments: Array<{
    key: string;
    text: string;
    color?: string;
    isError?: boolean;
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
    });
    cursor = token.end;
  }
  if (cursor < value.length) {
    segments.push({
      key: `tail-${cursor}`,
      text: value.slice(cursor),
    });
  }

  // Scroll active suggestion item into view (matching FocusSearch pattern)
  useEffect(() => {
    if (!showSuggestions) return;
    const el = document.getElementById(`formula-suggestion-${safeActiveIdx}`);
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [showSuggestions, safeActiveIdx]);

  // Handlers
  const syncScroll = () => {
    const ta = textareaRef.current;
    const backdrop = backdropRef.current;
    if (!ta || !backdrop) return;
    backdrop.scrollTop = ta.scrollTop;
    backdrop.scrollLeft = ta.scrollLeft;
    if (isSuggestionsOpen) {
      setCaretCoords(measureCaretCoords(ta));
    }
  };

  const updateCaretCoords = (ta: HTMLTextAreaElement) => {
    setCaretCoords(measureCaretCoords(ta));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!readOnly && e.ctrlKey && e.code === "Space") {
      e.preventDefault();
      updateCaretCoords(e.currentTarget);
      setActiveSuggestionIdx(0);
      setIsSuggestionsOpen(true);
      return;
    }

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
        setIsSuggestionsOpen(false);
        setActiveSuggestionIdx(0);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setIsSuggestionsOpen(false);
    }
  };

  return (
    <VStack w={"full"} gap={2}>
      <VStack pos={"relative"} w={"full"} gap={2}>
        <Box pos={"relative"} w={"full"}>
          {/* Zero-drift color-only backdrop */}
          <Box
            ref={backdropRef}
            aria-hidden={"true"}
            pointerEvents={"none"}
            pos={"absolute"}
            inset={0}
            w={"full"}
            h={"full"}
            rounded={radii.container}
            borderColor={"transparent"}
            bg={"transparent"}
            css={SHARED_LAYER_CSS}
          >
            {!value && (
              <chakra.span color={"fg.subtle"} fontWeight={"normal"}>
                {placeholder}
              </chakra.span>
            )}

            {value &&
              segments.map((seg) => (
                <chakra.span
                  key={seg.key}
                  color={seg.color}
                  fontFamily={"inherit"}
                  fontSize={"inherit"}
                  fontWeight={"inherit"}
                  lineHeight={"inherit"}
                  letterSpacing={"inherit"}
                  boxShadow={
                    seg.isError
                      ? "inset 0 -2px 0 var(--chakra-colors-fg-error)"
                      : undefined
                  }
                >
                  {seg.text}
                </chakra.span>
              ))}
            {value.endsWith("\n") && "\n"}
          </Box>

          {/* Native outlined textarea with transparent text and exact matching metrics */}
          <chakra.textarea
            ref={textareaRef}
            value={value}
            readOnly={readOnly}
            spellCheck={false}
            autoComplete={"off"}
            autoCapitalize={"off"}
            aria-label={"Formula expression"}
            aria-invalid={hasErrors || undefined}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
              setIsSuggestionsOpen(true);
              setActiveSuggestionIdx(0);
              onChange(e.target.value);
              onCursorChange(e.target.selectionStart);
              updateCaretCoords(e.currentTarget);
            }}
            onMouseDown={() => setIsSuggestionsOpen(false)}
            onSelect={(e: React.SyntheticEvent<HTMLTextAreaElement>) => {
              onCursorChange(e.currentTarget.selectionStart);
              updateCaretCoords(e.currentTarget);
            }}
            onFocus={(e: React.FocusEvent<HTMLTextAreaElement>) => {
              setIsFocused(true);
              updateCaretCoords(e.currentTarget);
            }}
            onBlur={() => {
              setTimeout(() => {
                setIsFocused(false);
                setIsSuggestionsOpen(false);
              }, 120);
            }}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            pos={"relative"}
            zIndex={1}
            display={"block"}
            w={"full"}
            minH={minH}
            rounded={radii.container}
            borderColor={hasErrors ? "border.error" : "border.muted"}
            bg={"transparent"}
            color={"transparent"}
            transition={"border-color 150ms ease"}
            css={{
              ...SHARED_LAYER_CSS,
              caretColor: "var(--chakra-colors-fg)",
              resize: "vertical",
              outline: "none",
              "&::selection": {
                backgroundColor: "var(--chakra-colors-bg-emphasized, #e4e4e7)",
                color: "var(--chakra-colors-fg, inherit)",
              },
            }}
            _focus={{
              borderColor: hasErrors ? "border.error" : "border.emphasized",
            }}
          />
          {/* Autocomplete popover (anchored next to the active caret) */}
          {showSuggestions && (
            <VStack
              role={"listbox"}
              aria-label={"Formula suggestions"}
              pos={"absolute"}
              left={`${caretCoords.left}px`}
              top={`${caretCoords.top}px`}
              w={`${SUGGESTION_POPOVER_WIDTH}px`}
              maxW={"100%"}
              zIndex={"popover"}
              maxH={"220px"}
              overflowY={"auto"}
              bg={"bg.body"}
              _dark={{ bg: "neutral.900" }}
              border={"1px solid"}
              borderColor={"border.emphasized"}
              rounded={radii.container}
              shadow={"lg"}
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
                      setIsSuggestionsOpen(false);
                      setActiveSuggestionIdx(0);
                    }}
                  >
                    <VStack flex={1} minW={0}>
                      <P
                        fontFamily={"mono"}
                        fontWeight={"medium"}
                        lineClamp={1}
                      >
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

        {/* Unified hint bar (same container/dimensions so focus/blur never jumps) */}
        {showHints &&
          (showFunctionHint || !isEmptyArray(referencedVariables)) && (
            <HStack
              justify={"space-between"}
              align={"center"}
              gap={3}
              px={3}
              py={1.5}
              minH={"36px"}
              w={"full"}
              rounded={radii.component}
              bg={"bg.subtle"}
              flexWrap={"wrap"}
            >
              {showFunctionHint && activeFunctionHint && parsedHint && (
                <>
                  <P fontSize={"sm"} fontFamily={"mono"}>
                    <chakra.span fontWeight={"semibold"} color={"orange.fg"}>
                      {`${parsedHint.name}(`}
                    </chakra.span>

                    {parsedHint.params.map((param, idx) => {
                      const isCurrent =
                        idx === activeFunctionHint.activeArgIndex ||
                        (param === "..." &&
                          activeFunctionHint.activeArgIndex >= idx);
                      return (
                        <chakra.span key={`${param}-${idx}`}>
                          {idx > 0 && ", "}
                          <chakra.span
                            fontWeight={isCurrent ? "semibold" : "normal"}
                            color={
                              isCurrent ? `${colorPalette}.fg` : "fg.muted"
                            }
                            textDecoration={isCurrent ? "underline" : undefined}
                          >
                            {param}
                          </chakra.span>
                        </chakra.span>
                      );
                    })}
                    <chakra.span fontWeight={"semibold"} color={"orange.fg"}>
                      {")"}
                    </chakra.span>
                  </P>

                  <P fontSize={"sm"} color={"fg.subtle"} lineClamp={1}>
                    {getLocalizedFunctionDescription(
                      activeFunctionHint.name,
                      activeFunctionHint.description,
                    )}
                  </P>
                </>
              )}

              {!showFunctionHint && !isEmptyArray(referencedVariables) && (
                <HStack gap={3} flexWrap={"wrap"} align={"center"}>
                  {referencedVariables.map((variable) => (
                    <HStack key={variable.key} gap={1} align={"center"}>
                      <P fontSize={"sm"} fontFamily={"mono"} color={"fg.muted"}>
                        {variable.key}
                      </P>

                      <P fontSize={"sm"} color={"fg.subtle"}>
                        {`= ${variable.label}`}
                      </P>
                    </HStack>
                  ))}
                </HStack>
              )}
            </HStack>
          )}
      </VStack>
    </VStack>
  );
};
