// src/design-system/components/typography/p/p.tsx

import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { MiddleClampContent } from "@/design-system/components/typography/utils/middle-clamp-content";
import {
  getMiddleClampElementProps,
  splitMiddleClampText,
} from "@/design-system/components/typography/utils/middle-clamp.utils";
import { Span, Text } from "@chakra-ui/react";
import parse, { domToReact, type DOMNode } from "html-react-parser";
import { forwardRef } from "react";
import type {
  PProps,
  TNumProps,
} from "@/design-system/components/typography/p/p.type";
import { useThemeStore } from "@/design-system/stores/theme-store";

export const P = forwardRef<HTMLParagraphElement, PProps>(
  function P(props, ref) {
    // Props
    const {
      children = "",
      lineClamp,
      middleClamp,
      noTooltip = false,
      minW = 0,
      minWidth,
      ...restProps
    } = props;

    // Derived Values
    const resolvedMinW = minWidth ?? minW;
    const { isMiddleClamped, head, tail } = splitMiddleClampText(
      children,
      middleClamp,
    );
    const hasLineClamp =
      !isMiddleClamped &&
      lineClamp !== undefined &&
      lineClamp !== null &&
      lineClamp !== 0;
    const isClamped = isMiddleClamped || hasLineClamp;

    const parsedContent =
      !isMiddleClamped && typeof children === "string"
        ? parse(children, {
            replace: (domNode) => {
              if (
                domNode.type === "tag" &&
                domNode.name === "b" &&
                domNode.children.length
              ) {
                return (
                  <b style={{ fontWeight: 700 }}>
                    {domToReact(domNode.children as DOMNode[])}
                  </b>
                );
              }
            },
          })
        : children;

    const textElement = (
      <Text
        ref={ref}
        as={"p"}
        wordBreak={
          hasLineClamp
            ? Number(lineClamp) > 1
              ? "break-word"
              : "break-all"
            : isMiddleClamped
              ? undefined
              : "break-word"
        }
        fontFamily={"inherit"}
        fontWeight={"normal"}
        lineClamp={hasLineClamp ? lineClamp : undefined}
        minW={isClamped ? resolvedMinW : undefined}
        {...getMiddleClampElementProps({
          isMiddleClamped,
          asProp: restProps.as,
          textAlign: restProps.textAlign,
        })}
        {...restProps}
      >
        {!isMiddleClamped && parsedContent}
        {isMiddleClamped && <MiddleClampContent head={head} tail={tail} />}
      </Text>
    );

    if (isClamped && !noTooltip) {
      return (
        <Tooltip
          content={children}
          w={restProps.w ?? restProps.width}
          minW={resolvedMinW}
        >
          {textElement}
        </Tooltip>
      );
    }

    return textElement;
  },
);

export const PSerif = forwardRef<HTMLParagraphElement, PProps>(
  function PSerif(props, ref) {
    // Props
    const { children = "", ...restProps } = props;

    return (
      <P
        ref={ref}
        as={"p"}
        fontFamily={"'Sorts Mill Goudy', serif"}
        {...restProps}
      >
        {children}
      </P>
    );
  },
);

export const PLink = forwardRef<HTMLSpanElement, PProps>(
  function PLink(props, ref) {
    // Props
    const { children = "", ...restProps } = props;

    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);

    return (
      <Span
        ref={ref}
        color={`${colorPalette}.fg`}
        cursor={"pointer"}
        borderBottom={"1px solid"}
        borderColor={"transparent"}
        _hover={{ borderColor: `${colorPalette}.fg` }}
        {...restProps}
      >
        {children}
      </Span>
    );
  },
);

export const TNum = forwardRef<HTMLSpanElement, TNumProps>(
  function TNum(props, ref) {
    // Props
    const { children = "", numberFont = true, ...restProps } = props;

    // Constants
    const characters = String(children).split("");

    if (numberFont)
      return (
        <Span
          ref={ref}
          fontFamily={"number"}
          fontSize={"inherit"}
          fontWeight={"inherit"}
          fontVariantNumeric={"tabular-nums"}
          fontFeatureSettings={'"tnum" 1, "zero" 0'}
          {...restProps}
        >
          {children}
        </Span>
      );

    return (
      <Span
        ref={ref}
        display={"inline-flex"}
        fontSize={"inherit"}
        fontWeight={"inherit"}
        color={"inherit"}
        {...restProps}
      >
        {characters.map((char, index) => {
          const isSeparator = char === "." || char === ",";
          const isSpace = char === " ";
          const isDigit = /^[0-9]$/.test(char);
          const width = isSeparator
            ? "0.35ch"
            : isSpace
              ? "0.35ch"
              : isDigit
                ? "0.875ch"
                : "auto";

          return (
            <span
              key={index}
              style={{
                display: "inline-block",
                width,
                textAlign: "center",
                fontWeight: "inherit",
                fontSize: "inherit",
                color: "inherit",
              }}
            >
              {char}
            </span>
          );
        })}
      </Span>
    );
  },
);
