// src/features/shared/components/page-title.tsx

import { InfoTip } from "@/design-system/components/input/toggle-tip/toggle-tip";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Heading } from "@/design-system/components/typography/heading/heading";
import type { PageTitleProps } from "@/features/shared/types/page-title.type";

export const PageTitle = (props: PageTitleProps) => {
  // Props
  const { title, description, actions, ...restProps } = props;

  return (
    <HStack
      flexShrink={0}
      wrap={"wrap"}
      align={"center"}
      justify={"space-between"}
      gap={3}
      w={"full"}
      minH={"headerH"}
      {...restProps}
    >
      <HStack align={"center"} gap={2} minW={0} pl={2}>
        <Heading fontSize={"3xl"}>{title}</Heading>

        {description && (
          <InfoTip
            contentProps={{ maxW: "320px", px: 3, py: 2 }}
            appIconProps={{ color: "fg.muted" }}
          >
            {description}
          </InfoTip>
        )}
      </HStack>

      {actions}
    </HStack>
  );
};
