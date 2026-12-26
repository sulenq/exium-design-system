// src/design-system/components/button/button/button.tsx

"use client";

import type {
  ButtonProps,
  IconButtonProps,
} from "@/design-system/components/button/button/button.type";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { useBounceDrag } from "@/design-system/hooks/use-bounce-drag";
import { useMergedRefs } from "@/design-system/hooks/use-merge-refs";
import { useThemeStore } from "@/design-system/stores/theme-store";
import {
  CLICKY_STYLE_PROPS,
  applyClickyScale,
} from "@/shared/constants/styles";
import { isTextTruncated } from "@/shared/utils/dom/text-truncation.utils";
import { tintLight } from "@/shared/utils/style/color";
import type { ButtonProps as ChakraButtonProps } from "@chakra-ui/react";
import {
  Button as ChakraButton,
  IconButton as ChakraIconButton,
  Span,
} from "@chakra-ui/react";
import { Children, forwardRef, useId, useMemo, useRef, useState } from "react";

const DEFAULT_BUTTON_FONT_WEIGHT = "medium";

const DISABLED_TOOLTIP_GROUP_CSS = {
  ".chakra-group > & > button[data-first]": {
    borderEndRadius: "0!",
  },
  ".chakra-group > & > button[data-between]": {
    borderRadius: "0!",
  },
  ".chakra-group > & > button[data-last]": {
    borderStartRadius: "0!",
  },
};

function getGroupDataProps(restProps: Record<string, unknown>) {
  return {
    "data-group-item": restProps["data-group-item"],
    "data-first": restProps["data-first"],
    "data-between": restProps["data-between"],
    "data-last": restProps["data-last"],
  };
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(props, ref) {
    // Props
    const {
      primary,
      variant,
      clicky = true,
      bouncy = false,
      colorPalette,
      lineClamp,
      children,
      minW = 0,
      maxW = "full",
      tooltip,
      tooltipProps,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      ...restProps
    } = props;

    // States
    const [isTruncated, setIsTruncated] = useState(false);

    // Refs
    const textSpanRef = useRef<HTMLSpanElement>(null);

    // Hooks
    const autoTriggerId = useId();
    const resolvedTriggerId = restProps.id ?? autoTriggerId;
    const {
      ref: bounceRef,
      isHolding,
      handlePointerDown: onBouncePointerDown,
      handlePointerUp: onBouncePointerUp,
    } = useBounceDrag<HTMLButtonElement>({
      maxOffset: 5,
      damping: 0.05,
      stretch: true,
    });

    const mergedRef = useMergedRefs({
      refs: [ref, bounceRef],
    });

    // Stores
    const themeColorPalette = useThemeStore((s) => s.theme.colorPalette);
    const radii = useThemeStore((s) => s.theme.radii);

    // Derived Values — Combine contiguous text nodes into a single clamped Span
    const resolvedVariant = variant || (primary ? "solid" : "ghost");
    const isSolid = resolvedVariant === "solid";

    const { formattedChildren, clampedText } = useMemo(() => {
      const childArray = Children.toArray(children);
      const result: React.ReactNode[] = [];
      let currentTextGroup: (string | number)[] = [];
      let firstClampedText = "";

      const flushTextGroup = () => {
        if (currentTextGroup.length > 0) {
          const combinedText = currentTextGroup.join("");
          const hasLineClamp =
            lineClamp !== undefined && lineClamp !== null && lineClamp !== 0;
          const clampVal = hasLineClamp ? Number(lineClamp) : undefined;

          if (
            hasLineClamp &&
            !tooltip &&
            !firstClampedText &&
            combinedText.trim()
          ) {
            firstClampedText = combinedText;
          }

          result.push(
            <Span
              key={`button-text-group-${result.length}`}
              ref={hasLineClamp && !tooltip ? textSpanRef : undefined}
              minW={0}
              maxW={"full"}
              overflow={hasLineClamp ? "hidden" : undefined}
              py={"1px"}
              display={"inline-block"}
              fontSize={restProps?.fontSize}
              fontWeight={restProps?.fontWeight ?? DEFAULT_BUTTON_FONT_WEIGHT}
              lineHeight={"normal"}
              lineClamp={
                clampVal !== undefined && clampVal > 0 ? clampVal : undefined
              }
              wordBreak={
                hasLineClamp
                  ? clampVal && clampVal > 1
                    ? "break-word"
                    : "break-all"
                  : undefined
              }
            >
              {combinedText}
            </Span>,
          );

          currentTextGroup = [];
        }
      };

      childArray.forEach((child) => {
        if (typeof child === "string" || typeof child === "number") {
          currentTextGroup.push(child);
        } else {
          flushTextGroup();
          result.push(child);
        }
      });

      flushTextGroup();

      return { formattedChildren: result, clampedText: firstClampedText };
    }, [
      children,
      lineClamp,
      restProps?.fontSize,
      restProps?.fontWeight,
      tooltip,
    ]);

    const buttonNode = (
      <ChakraButton
        ref={mergedRef}
        variant={resolvedVariant as ChakraButtonProps["variant"]}
        colorPalette={colorPalette ?? (primary ? themeColorPalette : "neutral")}
        gap={2}
        rounded={radii.component}
        fontSize={"md"}
        fontWeight={restProps?.fontWeight ?? DEFAULT_BUTTON_FONT_WEIGHT}
        userSelect={"none"}
        minW={minW}
        maxW={maxW}
        bg={
          isSolid
            ? `radial-gradient(ellipse at 50% 100%, ${tintLight("{colors.colorPalette.solid}", 15)}, {colors.colorPalette.solid} 75%)`
            : undefined
        }
        borderColor={isSolid ? "bg.body" : ""}
        overflow={"hidden"}
        touchAction={bouncy ? "none" : undefined}
        transform={
          bouncy
            ? "translate(var(--bounce-x, 0px), var(--bounce-y, 0px)) scaleX(var(--bounce-scale-x, 1)) scaleY(var(--bounce-scale-y, 1))"
            : undefined
        }
        transition={
          bouncy
            ? isHolding
              ? "transform 80ms ease-out, scale 120ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1), scale 120ms cubic-bezier(0.22, 1, 0.36, 1)"
            : clicky
              ? CLICKY_STYLE_PROPS.transition
              : undefined
        }
        _active={clicky ? CLICKY_STYLE_PROPS._active : undefined}
        onPointerEnter={() => {
          if (
            lineClamp !== undefined &&
            lineClamp !== null &&
            lineClamp !== 0 &&
            !tooltip
          ) {
            setIsTruncated(isTextTruncated(textSpanRef.current));
          }
        }}
        onPointerDown={(e) => {
          applyClickyScale(e.currentTarget, clicky);
          if (bouncy) onBouncePointerDown(e);
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          if (bouncy) onBouncePointerUp();
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          if (bouncy) onBouncePointerUp();
          onPointerCancel?.(e);
        }}
        {...restProps}
        id={resolvedTriggerId}
      >
        {formattedChildren}
      </ChakraButton>
    );

    const resolvedTooltip =
      tooltip ?? (isTruncated && clampedText ? clampedText : undefined);

    if (resolvedTooltip) {
      return (
        <Tooltip
          ids={{ trigger: resolvedTriggerId }}
          content={resolvedTooltip}
          w={maxW}
          {...tooltipProps}
        >
          {restProps.disabled ? (
            <Span
              display={"inline-block"}
              w={maxW}
              cursor={"not-allowed"}
              {...getGroupDataProps(restProps as Record<string, unknown>)}
              css={DISABLED_TOOLTIP_GROUP_CSS}
            >
              {buttonNode}
            </Span>
          ) : (
            buttonNode
          )}
        </Tooltip>
      );
    }

    return buttonNode;
  },
);

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function Iconbutton(props, ref) {
    // Props
    const {
      primary,
      variant,
      clicky = true,
      bouncy = false,
      colorPalette,
      tooltip,
      tooltipProps,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      ...restProps
    } = props;

    // Hooks
    const autoIconTriggerId = useId();
    const iconTriggerId = restProps.id ?? autoIconTriggerId;
    const {
      ref: bounceRef,
      isHolding,
      handlePointerDown: onBouncePointerDown,
      handlePointerUp: onBouncePointerUp,
    } = useBounceDrag<HTMLButtonElement>({
      maxOffset: 5,
      damping: 0.05,
      stretch: true,
    });

    const mergedRef = useMergedRefs({
      refs: [ref, bounceRef],
    });

    // Stores
    const themeColorPalette = useThemeStore((s) => s.theme.colorPalette);
    const radii = useThemeStore((s) => s.theme.radii);

    // Derived Values
    const resolvedVariant = variant || (primary ? "solid" : "ghost");
    const isSolid = resolvedVariant === "solid";

    const buttonNode = (
      <ChakraIconButton
        ref={mergedRef}
        variant={resolvedVariant as ChakraButtonProps["variant"]}
        colorPalette={colorPalette ?? (primary ? themeColorPalette : "neutral")}
        overflow={"hidden"}
        bg={
          isSolid
            ? `radial-gradient(ellipse at 50% 100%, ${tintLight("{colors.colorPalette.solid}", 15)}, {colors.colorPalette.solid} 75%)`
            : undefined
        }
        rounded={radii.component}
        userSelect={"none"}
        touchAction={bouncy ? "none" : undefined}
        transform={
          bouncy
            ? "translate(var(--bounce-x, 0px), var(--bounce-y, 0px)) scaleX(var(--bounce-scale-x, 1)) scaleY(var(--bounce-scale-y, 1))"
            : undefined
        }
        transition={
          bouncy
            ? isHolding
              ? "transform 80ms ease-out, scale 120ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1), scale 120ms cubic-bezier(0.22, 1, 0.36, 1)"
            : clicky
              ? CLICKY_STYLE_PROPS.transition
              : undefined
        }
        _active={clicky ? CLICKY_STYLE_PROPS._active : undefined}
        onPointerDown={(e) => {
          applyClickyScale(e.currentTarget, clicky);
          if (bouncy) onBouncePointerDown(e);
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          if (bouncy) onBouncePointerUp();
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          if (bouncy) onBouncePointerUp();
          onPointerCancel?.(e);
        }}
        {...restProps}
        id={iconTriggerId}
      />
    );

    if (tooltip) {
      return (
        <Tooltip
          ids={{ trigger: iconTriggerId }}
          content={tooltip}
          {...tooltipProps}
        >
          {restProps.disabled ? (
            <Span
              display={"inline-block"}
              cursor={"not-allowed"}
              {...getGroupDataProps(restProps as Record<string, unknown>)}
              css={DISABLED_TOOLTIP_GROUP_CSS}
            >
              {buttonNode}
            </Span>
          ) : (
            buttonNode
          )}
        </Tooltip>
      );
    }

    return buttonNode;
  },
);
