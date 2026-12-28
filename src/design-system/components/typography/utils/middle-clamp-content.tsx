// src/design-system/components/typography/utils/middle-clamp-content.tsx

import { Span } from "@/design-system/components/typography/span/span";
import type { MiddleClampContentProps } from "@/design-system/components/typography/types/middle-clamp.type";
import { Fragment } from "react";

/**
 * Renders the head and tail segments for middle-clamped typography so CSS
 * truncates the end of `head` with ellipsis while preserving `tail`.
 */
export const MiddleClampContent = (props: MiddleClampContentProps) => {
  // Props
  const { head, tail } = props;

  return (
    <Fragment>
      {Boolean(head) && (
        <Span
          overflow={"hidden"}
          textOverflow={"ellipsis"}
          whiteSpace={"pre"}
          minW={0}
        >
          {head}
        </Span>
      )}

      <Span whiteSpace={"pre"} flexShrink={0}>
        {tail}
      </Span>
    </Fragment>
  );
};
