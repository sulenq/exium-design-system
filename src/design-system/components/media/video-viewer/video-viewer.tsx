// src/design-system/components/media/video-viewer/video-viewer.tsx

"use client";

import { CloseButton } from "@/design-system/components/button/close-button/close-button";
import { VideoPlayer } from "@/design-system/components/media/video-player/video-player";
import type { VideoViewerProps } from "@/design-system/components/media/video-viewer/video-viewer.type";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Dialog } from "@/design-system/components/overlay/dialog/dialog";
import { t } from "@/shared/libs/i18n";

export const VideoViewer = (props: VideoViewerProps) => {
  // Props
  const {
    modalKey,
    src,
    title,
    opened: controlledOpened,
    open: controlledOpen,
    close: controlledClose,
    children,
    autoPlay = true,
    ...playerProps
  } = props;

  // Hooks
  const disclosure = usePopDisclosure({ modalKey });
  const isOpen = controlledOpened ?? disclosure.isOpen;
  const onOpen = controlledOpen ?? disclosure.open;
  const onClose = controlledClose ?? disclosure.close;

  return (
    <Dialog.Root
      modalKey={modalKey}
      opened={isOpen}
      open={onOpen}
      close={onClose}
      size={"full"}
    >
      {children && (
        <Dialog.Trigger asChild cursor={"pointer"}>
          {children}
        </Dialog.Trigger>
      )}

      <Dialog.Content
        bg={"transparent"}
        shadow={"none"}
        p={0}
        rounded={0}
        h={"full"}
        overflow={"hidden"}
        pos={"relative"}
        // onClick={onClose}
      >
        <CloseButton
          pos={"fixed"}
          top={3}
          right={3}
          size={"xs"}
          rounded={"full"}
          zIndex={"popover"}
          variant={"glass"}
          aria-label={t["common.close"]()}
          onClick={onClose}
        />

        {title && <Dialog.Header color={"white"}>{title}</Dialog.Header>}

        <Dialog.Body
          p={0}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          overflow={"hidden"}
          h={"full"}
        >
          {src && (
            <VideoPlayer src={src} autoPlay={autoPlay} {...playerProps} />
          )}
        </Dialog.Body>
      </Dialog.Content>
    </Dialog.Root>
  );
};
