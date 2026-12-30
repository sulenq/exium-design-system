// src/design-system/components/layout/page-container/page-container.tsx

import { ConstrainedContainer } from "@/design-system/components/layout/constrained-container/constrained-container";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { PageContainerProps } from "@/design-system/components/layout/page-container/page-container.type";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";

export const PageContainer = (props: PageContainerProps) => {
  return (
    <VStack minH={"100dvh"} overflowY={"auto"} pos={"relative"} {...props} />
  );
};

export const AppPageContainer = (props: PageContainerProps) => {
  return <VStack h={"100dvh"} overflowY={"auto"} pos={"relative"} {...props} />;
};

export const AppContentContainer = (props: StackProps) => {
  const { children, ...restProps } = props;

  return (
    <VStack
      flex={1}
      pos={"relative"}
      w={"full"}
      minH={"full"}
      px={{ base: 4, md: 6 }}
      py={4}
      {...restProps}
    >
      <ConstrainedContainer
        display={"flex"}
        flexDir={"column"}
        flex={1}
        minH={"full"}
        gap={2}
      >
        {children}
      </ConstrainedContainer>
    </VStack>
  );
};
