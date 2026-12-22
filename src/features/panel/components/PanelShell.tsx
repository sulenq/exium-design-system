// src/features/panel/components/PanelShell.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Heading } from "@/design-system/components/typography/heading/heading";
import type { PanelShellProps } from "@/features/panel/types/panel.type";
import { t } from "@/shared/libs/i18n";
import { IconX } from "@tabler/icons-react";

export const PanelShell = (props: PanelShellProps) => {
  // Props
  const { title, onClose, children, footer } = props;

  return (
    <VStack w={"full"} h={"full"} minH={0} overflow={"hidden"}>
      <HStack
        position={"sticky"}
        top={0}
        zIndex={1}
        align={"center"}
        justify={"space-between"}
        gap={3}
        px={4}
        py={3}
        minH={"56px"}
        bg={"bg.body"}
        borderBottom={"1px solid"}
        borderColor={"border.subtle"}
        flexShrink={0}
      >
        <Heading fontSize={"md"} fontWeight={"semibold"} lineClamp={1}>
          {title}
        </Heading>

        <IconButton
          variant={"ghost"}
          rounded={"full"}
          minW={"40px"}
          minH={"40px"}
          aria-label={t["panel.close_label"]()}
          onClick={onClose}
        >
          <AppIcon icon={IconX} />
        </IconButton>
      </HStack>

      <VScrollContainer flex={1} minH={0} p={4}>
        {children}
      </VScrollContainer>

      {footer && (
        <Box
          position={"sticky"}
          bottom={0}
          zIndex={1}
          p={4}
          bg={"bg.body"}
          borderTop={"1px solid"}
          borderColor={"border.subtle"}
          flexShrink={0}
        >
          {footer}
        </Box>
      )}
    </VStack>
  );
};

