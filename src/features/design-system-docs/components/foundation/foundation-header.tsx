// src/features/design-system-docs/components/foundation/foundation-header.tsx

import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import type { FoundationHeaderProps } from "@/features/design-system-docs/types/foundation-header.type";

export const FoundationHeader = (props: FoundationHeaderProps) => {
  // Props
  const { title, description } = props;

  return (
    <VStack gap={2}>
      <Heading fontSize={"2xl"} fontWeight={"bold"}>
        {title}
      </Heading>

      <P color={"fg.muted"}>{description}</P>
    </VStack>
  );
};
