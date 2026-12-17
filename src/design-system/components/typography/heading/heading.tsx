// src/design-system/components/typography/heading/heading.tsx

import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import type { HeadingProps } from "@/design-system/components/typography/heading/heading.type";
import { MiddleClampContent } from "@/design-system/components/typography/utils/middle-clamp-content";
import {
  getMiddleClampElementProps,
  splitMiddleClampText,
} from "@/design-system/components/typography/utils/middle-clamp.utils";
import { Heading as ChakraHeading } from "@chakra-ui/react";
import { forwardRef } from "react";

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (props, ref) => {
    // Props
    const {
      children,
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

    const headingElement = (
      <ChakraHeading
        ref={ref}
        fontSize={"lg"}
        fontWeight={"semibold"}
        lineHeight={1.2}
        lineClamp={hasLineClamp ? lineClamp : undefined}
        wordBreak={
          hasLineClamp
            ? Number(lineClamp) > 1
              ? "break-word"
              : "break-all"
            : undefined
        }
        minW={isClamped ? resolvedMinW : undefined}
        {...getMiddleClampElementProps({
          isMiddleClamped,
          asProp: restProps.as,
          textAlign: restProps.textAlign,
        })}
        {...restProps}
      >
        {!isMiddleClamped && children}
        {isMiddleClamped && <MiddleClampContent head={head} tail={tail} />}
      </ChakraHeading>
    );

    if (isClamped && !noTooltip) {
      return (
        <Tooltip
          content={children}
          w={restProps.w ?? restProps.width}
          minW={resolvedMinW}
        >
          {headingElement}
        </Tooltip>
      );
    }

    return headingElement;
  },
);
