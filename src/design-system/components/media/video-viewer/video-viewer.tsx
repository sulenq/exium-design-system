// src/design-system/components/media/video-viewer/video-viewer.tsx

"use client";

import { CloseButton } from "@/design-system/components/button/close-button/close-button";
import { VideoPlayer } from "@/design-system/components/media/video-player/video-player";
import type { VideoViewerProps } from "@/design-system/components/media/video-viewer/video-viewer.type";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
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
    <Modal.Root
      modalKey={modalKey}
      opened={isOpen}
      open={onOpen}
      close={onClose}
      size={"lg"}
    >
      {children && <Modal.Trigger asChild>{children}</Modal.Trigger>}

      <Modal.Content
        bg={"black"}
        p={0}
        rounded={0}
        w={"fit-content"}
        maxW={"90vw"}
        overflow={"hidden"}
        pos={"relative"}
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

        {title && (
          <Modal.Header color={"white"}>
            <Modal.Title>{title}</Modal.Title>
          </Modal.Header>
        )}

        <Modal.Body p={0}>
          {src && (
            <VideoPlayer src={src} autoPlay={autoPlay} {...playerProps} />
          )}
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};
