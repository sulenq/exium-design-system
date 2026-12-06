// src/design-system/components/media/image-viewer/image-viewer.tsx

"use client";

import { CloseButton } from "@/design-system/components/button/close-button/close-button";
import type { ImageViewerProps } from "@/design-system/components/media/image-viewer/image-viewer.type";
import { useEffect, useRef, useState } from "react";

const PinchZoomImage = ({ src, alt }: { src: string; alt?: string }) => {
  const [scale, setScale] = useState(1);
  const [origin, setOrigin] = useState("center center");
  const imgRef = useRef<HTMLImageElement>(null);
  const initialDistRef = useRef<number | null>(null);
  const wheelResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();

      const rect = el.getBoundingClientRect();
      const ox = ((e.clientX - rect.left) / rect.width) * 100;
      const oy = ((e.clientY - rect.top) / rect.height) * 100;
      setOrigin(`${ox}% ${oy}%`);

      setScale((prev) => Math.min(4, Math.max(1, prev - e.deltaY * 0.01)));

      if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = setTimeout(() => {
        setScale(1);
      }, 250);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current);
    };
  }, []);

  const getDistance = (touches: React.TouchList) =>
    Math.hypot(
      touches[0].clientX - touches[1].clientX,
      touches[0].clientY - touches[1].clientY,
    );

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      onClick={(e) => e.stopPropagation()}
      onTouchStart={(e) => {
        if (e.touches.length === 2) {
          initialDistRef.current = getDistance(e.touches);
          const rect = e.currentTarget.getBoundingClientRect();
          const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
          const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          const ox = ((midX - rect.left) / rect.width) * 100;
          const oy = ((midY - rect.top) / rect.height) * 100;
          setOrigin(`${ox}% ${oy}%`);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches.length === 2 && initialDistRef.current) {
          const dist = getDistance(e.touches);
          setScale(Math.min(4, Math.max(1, dist / initialDistRef.current)));
        }
      }}
      onTouchEnd={(e) => {
        if (e.touches.length < 2) {
          initialDistRef.current = null;
          setScale(1);
        }
      }}
      onTouchCancel={() => {
        initialDistRef.current = null;
        setScale(1);
      }}
      style={{
        width: "100%",
        maxHeight: "80dvh",
        objectFit: "contain",
        display: "block",
        touchAction: "none",
        transformOrigin: origin,
        transform: `scale(${scale})`,
        transition: scale === 1 ? "transform 200ms ease-out" : "none",
      }}
    />
  );
};
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { t } from "@/shared/libs/i18n";

export const ImageViewer = (props: ImageViewerProps) => {
  // Props
  const {
    modalKey,
    src,
    alt = "",
    title,
    opened: controlledOpened,
    open: controlledOpen,
    close: controlledClose,
    children,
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
      size={"full"}
    >
      {children && <Modal.Trigger asChild>{children}</Modal.Trigger>}

      <Modal.Content
        bg={"transparent"}
        shadow={"none"}
        p={0}
        rounded={0}
        h={"full"}
        overflow={"hidden"}
        pos={"relative"}
        onClick={onClose}
      >
        <CloseButton
          pos={"fixed"}
          top={3}
          right={3}
          size={"xs"}
          rounded={"full"}
          zIndex={"popover"}
          // colorPalette={"light"}
          variant={"glass"}
          aria-label={t["common.close"]()}
          onClick={onClose}
        />

        {title && (
          <Modal.Header color={"white"}>
            <Modal.Title>{title}</Modal.Title>
          </Modal.Header>
        )}

        <Modal.Body
          p={0}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          overflow={"hidden"}
          h={"full"}
        >
          {src && <PinchZoomImage src={src} alt={alt} />}
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};
