// src/design-system/components/overlay/nav-modal/nav-modal.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import type { NavModalProps } from "@/design-system/components/overlay/nav-modal/nav-modal.type";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useState } from "react";

export const NavModal = (props: NavModalProps) => {
  // Props
  const {
    modalKey,
    title = "Menu",
    navGroups,
    navs,
    defaultActiveKey = null,
    activeKey: controlledActiveKey,
    onActiveKeyChange,
    emptyTitle = "Pilih Menu",
    emptyDescription = "Menu yang dipilih akan ditampilkan di sini.",
    renderPage,
    children,
  } = props;

  // Hooks
  const { isOpen, open, close } = usePopDisclosure({ modalKey });
  const isSmallViewport = useIsSmallViewport();

  // States
  const [internalActiveKey, setInternalActiveKey] = useState<string | null>(
    defaultActiveKey,
  );
  const isControlled = controlledActiveKey !== undefined;
  const resolvedActiveKey = isControlled
    ? controlledActiveKey
    : internalActiveKey;

  // Derived Values
  const shouldRenderMenu = !isSmallViewport || !resolvedActiveKey;
  const shouldRenderActivePage = !isSmallViewport || Boolean(resolvedActiveKey);
  const activeEntry = resolvedActiveKey ? navs[resolvedActiveKey] : undefined;

  // Handlers
  const handleSelectKey = (nextKey: string | null) => {
    if (!isControlled) {
      setInternalActiveKey(nextKey);
    }
    onActiveKeyChange?.(nextKey);
  };

  return (
    <Modal.Root
      modalKey={modalKey}
      opened={isOpen}
      open={open}
      close={close}
      size={isSmallViewport ? "full" : "5xl"}
      dialogClickOriginAnimation
      drawerPlacement={"end"}
      drawerSwipeToDismiss={false}
    >
      <Modal.Trigger>{children}</Modal.Trigger>

      <Modal.Content
        display={"flex"}
        flexDir={"column"}
        overflow={"hidden"}
        h={!isSmallViewport ? "600px" : "full"}
      >
        <Modal.Body
          display={"flex"}
          flexDir={"column"}
          overflow={"hidden"}
          p={0}
        >
          <HStack flex={1} h={"full"} overflow={"hidden"}>
            {shouldRenderMenu && (
              <VStack
                w={isSmallViewport ? "full" : "260px"}
                h={"full"}
                borderRightWidth={isSmallViewport ? 0 : "1px"}
                borderColor={"border.subtle"}
                bg={"bg.subtle"}
                flexShrink={0}
              >
                <HStack
                  px={4}
                  h={"headerH"}
                  align={"center"}
                  justify={"space-between"}
                  borderBottomWidth={"1px"}
                  borderColor={"border.subtle"}
                >
                  <Heading size={"sm"} fontWeight={"bold"}>
                    {title}
                  </Heading>
                  {isSmallViewport && <Modal.CloseButton />}
                </HStack>

                <VScrollContainer flex={1} p={2}>
                  <VStack gap={3} w={"full"}>
                    {navGroups.map((group, groupIdx) => (
                      <VStack key={group.key ?? groupIdx} gap={1} w={"full"}>
                        {group.title && (
                          <P
                            px={2}
                            py={1}
                            fontSize={"xs"}
                            fontWeight={"semibold"}
                            color={"fg.muted"}
                          >
                            {group.title}
                          </P>
                        )}
                        {group.children?.map((item) => {
                          const entry = navs[item.key];
                          const isActive = resolvedActiveKey === item.key;
                          return (
                            <Button
                              key={item.key}
                              w={"full"}
                              justifyContent={"flex-start"}
                              variant={isActive ? "subtle" : "ghost"}
                              onClick={() => handleSelectKey(item.key)}
                            >
                              {entry?.icon && <AppIcon icon={entry.icon} />}
                              <P lineClamp={1}>{entry?.title ?? item.key}</P>
                            </Button>
                          );
                        })}
                      </VStack>
                    ))}
                  </VStack>
                </VScrollContainer>
              </VStack>
            )}

            {shouldRenderActivePage && (
              <VStack flex={1} h={"full"} overflow={"hidden"}>
                <HStack
                  px={4}
                  h={"headerH"}
                  align={"center"}
                  justify={"space-between"}
                  borderBottomWidth={"1px"}
                  borderColor={"border.subtle"}
                >
                  <HStack gap={2} align={"center"}>
                    {isSmallViewport && resolvedActiveKey && (
                      <IconButton
                        size={"xs"}
                        variant={"ghost"}
                        aria-label={"Kembali"}
                        onClick={() => handleSelectKey(null)}
                      >
                        <AppIcon icon={ArrowLeftIcon} />
                      </IconButton>
                    )}
                    <Heading size={"sm"} fontWeight={"semibold"}>
                      {activeEntry?.title ?? emptyTitle}
                    </Heading>
                  </HStack>
                  <Modal.CloseButton />
                </HStack>

                <VScrollContainer flex={1} p={6}>
                  {resolvedActiveKey && renderPage ? (
                    renderPage(resolvedActiveKey)
                  ) : (
                    <VStack
                      h={"full"}
                      minH={"320px"}
                      align={"center"}
                      justify={"center"}
                      textAlign={"center"}
                      gap={2}
                    >
                      <Heading size={"md"} fontWeight={"semibold"}>
                        {activeEntry?.title ?? emptyTitle}
                      </Heading>
                      <P fontSize={"sm"} color={"fg.muted"} maxW={"360px"}>
                        {resolvedActiveKey
                          ? `Konten untuk "${activeEntry?.title ?? resolvedActiveKey}" akan ditampilkan di sini.`
                          : emptyDescription}
                      </P>
                    </VStack>
                  )}
                </VScrollContainer>
              </VStack>
            )}
          </HStack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};
