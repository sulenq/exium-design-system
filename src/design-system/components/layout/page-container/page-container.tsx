// src/design-system/components/layout/page-container/page-container.tsx

import { ConstrainedContainer } from "@/design-system/components/layout/constrained-container/constrained-container";
import type { ConstrainedContainerProps } from "@/design-system/components/layout/container/container.type";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import type { PageContainerProps } from "@/design-system/components/layout/page-container/page-container.type";

export const PageContainer = (props: PageContainerProps) => {
  return (
    <VStack minH={"100dvh"} overflowY={"auto"} pos={"relative"} {...props} />
  );
};

export const AppPageContainer = (props: PageContainerProps) => {
  return <VStack h={"100dvh"} overflowY={"auto"} pos={"relative"} {...props} />;
};

export const AppContentContainer = (props: ConstrainedContainerProps) => {
  const { children, ...restProps } = props;

  return (
    <ConstrainedContainer
      display={"flex"}
      flexDir={"column"}
      flex={1}
      pos={"relative"}
      minH={"full"}
      px={{ base: 4, md: 6 }}
      py={4}
      gap={2}
      {...restProps}
    >
      {children}
    </ConstrainedContainer>
  );
};
