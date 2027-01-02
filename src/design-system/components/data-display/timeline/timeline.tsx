// src/design-system/components/data-display/timeline/timeline.tsx

"use client";

import { forwardRef } from "react";
import { Timeline as ChakraTimeline } from "@chakra-ui/react";
import type {
  TimelineRootProps,
  TimelineItemProps,
  TimelineConnectorProps,
  TimelineSeparatorProps,
  TimelineIndicatorProps,
  TimelineContentProps,
  TimelineTitleProps,
  TimelineDescriptionProps,
} from "@/design-system/components/data-display/timeline/timeline.type";
import { useThemeStore } from "@/design-system/stores/theme-store";

const TimelineRoot = forwardRef<HTMLDivElement, TimelineRootProps>(
  (props, ref) => {
    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);

    const { css, size, ...restProps } = props;

    return (
      <ChakraTimeline.Root
        ref={ref}
        colorPalette={colorPalette}
        size={size}
        css={[!size ? { "--timeline-indicator-size": "28px" } : undefined, css]}
        {...restProps}
      />
    );
  },
);
TimelineRoot.displayName = "TimelineRoot";

const TimelineItem = forwardRef<HTMLDivElement, TimelineItemProps>(
  (props, ref) => {
    return <ChakraTimeline.Item ref={ref} {...props} />;
  },
);
TimelineItem.displayName = "TimelineItem";

const TimelineConnector = forwardRef<HTMLDivElement, TimelineConnectorProps>(
  (props, ref) => {
    return <ChakraTimeline.Connector ref={ref} {...props} />;
  },
);
TimelineConnector.displayName = "TimelineConnector";

const TimelineSeparator = forwardRef<HTMLDivElement, TimelineSeparatorProps>(
  (props, ref) => {
    return <ChakraTimeline.Separator ref={ref} {...props} />;
  },
);
TimelineSeparator.displayName = "TimelineSeparator";

const TimelineIndicator = forwardRef<HTMLDivElement, TimelineIndicatorProps>(
  (props, ref) => {
    return <ChakraTimeline.Indicator ref={ref} outline={"none"} {...props} />;
  },
);
TimelineIndicator.displayName = "TimelineIndicator";

const TimelineContent = forwardRef<HTMLDivElement, TimelineContentProps>(
  (props, ref) => {
    return <ChakraTimeline.Content ref={ref} {...props} />;
  },
);
TimelineContent.displayName = "TimelineContent";

const TimelineTitle = forwardRef<HTMLDivElement, TimelineTitleProps>(
  (props, ref) => {
    return (
      <ChakraTimeline.Title
        ref={ref}
        textStyle={"md"}
        fontWeight={"normal"}
        {...props}
      />
    );
  },
);
TimelineTitle.displayName = "TimelineTitle";

const TimelineDescription = forwardRef<
  HTMLDivElement,
  TimelineDescriptionProps
>((props, ref) => {
  return (
    <ChakraTimeline.Description
      ref={ref}
      textStyle={"sm"}
      color={"fg.subtle"}
      {...props}
    />
  );
});
TimelineDescription.displayName = "TimelineDescription";

export const Timeline = {
  Root: TimelineRoot,
  Item: TimelineItem,
  Connector: TimelineConnector,
  Separator: TimelineSeparator,
  Indicator: TimelineIndicator,
  Content: TimelineContent,
  Title: TimelineTitle,
  Description: TimelineDescription,
};
