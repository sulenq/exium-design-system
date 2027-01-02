// src/design-system/components/feedback/confirmation-trigger/confirmation-trigger.tsx

import { useConfirmationAlerterStore } from "@/design-system/components/feedback/confirmation-trigger/confirmation-alerter.store";
import type {
  ConfirmationTriggerProps,
  ConfirmOptions,
  SlideToConfirmProps,
} from "@/design-system/components/feedback/confirmation-trigger/confirmation-trigger.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { AbsoluteCenter } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { updateClickOrigin } from "@/design-system/components/overlay/stores/dialog-animation-store";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { useBounceDrag } from "@/design-system/hooks/use-bounce-drag";
import { useMergedRefs } from "@/design-system/hooks/use-merge-refs";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { tintLight } from "@/shared/utils/style/color";
import {
  ArrowRightIcon,
  // WarningIcon,
} from "@phosphor-icons/react";
import {
  // isValidElement,
  useEffect,
  useRef,
  useState,
  // type ComponentType,
  type PointerEvent,
} from "react";

export const ConfirmationTrigger = (props: ConfirmationTriggerProps) => {
  // Props
  const {
    children,
    title,
    desc,
    description,
    confirmLabel,
    colorPalette,
    // icon,
    modalKey,
    onConfirm,
    onCancel,
  } = props;

  // Stores
  const themeColorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Hooks (Modal)
  const popModal = usePopDisclosure({
    modalKey,
  });

  // Resolved Values
  const resolvedColorPalette = colorPalette ?? themeColorPalette;
  const resolvedTitle = title ?? t["action.confirm"]();
  const resolvedDesc =
    description ?? desc ?? t["confirmation.default_description"]();

  // Handlers
  const handleCancel = () => {
    popModal.close();
    void Promise.resolve(onCancel?.()).catch(console.error);
  };

  const handleConfirm = () => {
    setTimeout(() => {
      popModal.close();
      void Promise.resolve(onConfirm?.()).catch(console.error);
    }, 220);
  };

  return (
    <>
      <Modal.Root
        modalKey={popModal.modalKey}
        opened={popModal.isOpen}
        open={popModal.open}
        close={handleCancel}
      >
        <Modal.Trigger>{children}</Modal.Trigger>

        <Modal.Content pos={"relative"}>
          <Box
            pos={"absolute"}
            top={0}
            insetX={0}
            h={"120px"}
            pointerEvents={"none"}
            zIndex={0}
            backgroundImage={`radial-gradient(ellipse 75% 75% at 50% 0%, color-mix(in srgb, var(--chakra-colors-${resolvedColorPalette}-solid) 8%, transparent) 0%, transparent 100%)`}
            _dark={{
              backgroundImage: `radial-gradient(ellipse 75% 75% at 50% 0%, color-mix(in srgb, var(--chakra-colors-${resolvedColorPalette}-solid) 4%, transparent) 0%, transparent 100%)`,
            }}
          />

          <Modal.CloseButton zIndex={2} />

          <Modal.Body p={6} pos={"relative"} zIndex={1}>
            <VStack align={"start"} gap={4}>
              {/* <Box color={`${resolvedColorPalette}.fg`} my={2}>
                {icon ? (
                  isValidElement(icon) ? (
                    icon
                  ) : (
                    <AppIcon icon={icon as ComponentType} size={"xl"} />
                  )
                ) : (
                  <AppIcon icon={WarningIcon} size={"xl"} />
                )}
              </Box> */}

              <Heading
                size={"md"}
                fontWeight={"semibold"}
                color={`${resolvedColorPalette}.fg`}
              >
                {resolvedTitle}
              </Heading>

              <P fontSize={"sm"} color={"fg.muted"} maxW={"260px"}>
                {resolvedDesc}
              </P>
            </VStack>
          </Modal.Body>

          <Modal.Footer>
            <SlideToConfirm
              label={
                confirmLabel
                  ? t["confirmation.slide_to_action"]({
                      action: confirmLabel,
                    })
                  : t["confirmation.slide_to_confirm"]()
              }
              colorPalette={resolvedColorPalette}
              onConfirm={handleConfirm}
            />
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>
    </>
  );
};

export const SlideToConfirm = (props: SlideToConfirmProps) => {
  // Props
  const { label, colorPalette, disabled = false, resetKey, onConfirm } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const {
    ref: bounceRef,
    isHolding,
    handlePointerDown: handleBouncePointerDown,
    handlePointerUp: handleBouncePointerUp,
  } = useBounceDrag<HTMLDivElement>({
    directions: {
      left: true,
      right: true,
      up: false,
      down: false,
    },
    maxOffset: 4,
    damping: 0.04,
  });

  // Refs
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mergedTrackRef = useMergedRefs<HTMLDivElement>({
    refs: [trackRef, bounceRef],
  });
  const startXRef = useRef<number>(0);
  const maxOffsetRef = useRef<number>(0);

  // States
  const [offsetX, setOffsetX] = useState<number>(0);
  const [trackWidth, setTrackWidth] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isThresholdReached, setIsThresholdReached] = useState<boolean>(false);
  const [prevResetKey, setPrevResetKey] = useState<string | number | undefined>(
    resetKey,
  );

  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setOffsetX(0);
    setIsDragging(false);
    setIsThresholdReached(false);
  }

  // Effects
  useEffect(() => {
    if (trackRef.current) {
      setTrackWidth(trackRef.current.clientWidth);
    }
  }, []);

  // Handlers
  const resetSlider = () => {
    setOffsetX(0);
    setIsThresholdReached(false);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    handleBouncePointerDown(e);
    const track = trackRef.current;
    if (!track) return;
    setTrackWidth(track.clientWidth);
    const thumbSize = 36;
    const padding = 4;
    maxOffsetRef.current = Math.max(
      0,
      track.clientWidth - thumbSize - padding * 2,
    );
    startXRef.current = e.clientX - offsetX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    const next = Math.min(
      Math.max(0, e.clientX - startXRef.current),
      maxOffsetRef.current,
    );
    setOffsetX(next);
    setIsThresholdReached(
      maxOffsetRef.current > 0 && next >= maxOffsetRef.current * 0.85,
    );
  };

  const handlePointerEnd = () => {
    handleBouncePointerUp();
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = maxOffsetRef.current * 0.85;
    if (maxOffsetRef.current > 0 && offsetX >= threshold) {
      setOffsetX(maxOffsetRef.current);
      setIsThresholdReached(true);
      void Promise.resolve(onConfirm())
        .then((result) => {
          if (result === false) {
            resetSlider();
          }
        })
        .catch(() => {
          resetSlider();
        });
      return;
    }
    resetSlider();
  };

  return (
    <HStack
      ref={mergedTrackRef}
      pos={"relative"}
      w={"full"}
      h={"fit"}
      p={2}
      rounded={radii.container}
      bg={"bg.subtle"}
      overflow={"hidden"}
      userSelect={"none"}
      touchAction={"none"}
      opacity={disabled ? 0.5 : 1}
      pointerEvents={disabled ? "none" : undefined}
      transform={
        "translate(var(--bounce-x, 0px), var(--bounce-y, 0px)) scaleX(var(--bounce-scale-x, 1)) scaleY(var(--bounce-scale-y, 1))"
      }
      transition={
        isHolding
          ? "transform 80ms ease-out"
          : "transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1)"
      }
      onPointerDown={handleBouncePointerDown}
      onPointerUp={handleBouncePointerUp}
      onPointerCancel={handleBouncePointerUp}
    >
      <AbsoluteCenter w={"full"} px={12} zIndex={0} pointerEvents={"none"}>
        <P
          fontSize={"sm"}
          fontWeight={"medium"}
          color={"fg.muted"}
          lineClamp={1}
        >
          {label}
        </P>
      </AbsoluteCenter>

      <Box
        pos={"relative"}
        zIndex={1}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"flex-end"}
        w={`${offsetX + 40}px`}
        h={"40px"}
        // p={1}
        rounded={radii.component}
        // bg={`linear-gradient(to right, {colors.${colorPalette}.solid}, ${tintLight(`${colorPalette}.solid`, 15)})`}
        bg={`radial-gradient(ellipse at 50% 100%, ${tintLight(`{colors.${colorPalette}.solid}`, 20)}, {colors.${colorPalette}.solid} 75%)`}
        transition={
          isDragging ? "none" : "width 220ms cubic-bezier(0.22, 1, 0.36, 1)"
        }
      >
        <AbsoluteCenter
          left={trackWidth > 0 ? `${trackWidth / 2 - 4}px` : "50%"}
          w={trackWidth > 0 ? `${trackWidth}px` : "full"}
          px={12}
          zIndex={1}
          pointerEvents={"none"}
        >
          <P
            fontSize={"sm"}
            fontWeight={"semibold"}
            color={`${colorPalette}.contrast`}
            opacity={isThresholdReached ? 1 : 0}
            transform={
              isThresholdReached ? "translateX(0)" : "translateX(-12px)"
            }
            transition={
              "opacity 200ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)"
            }
            lineClamp={1}
          >
            {t["action.confirm"]()}
          </P>
        </AbsoluteCenter>

        <Box
          pos={"relative"}
          zIndex={2}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          aspectRatio={1}
          w={"42px"}
          h={"42px"}
          rounded={radii.component}
          bg={"bg.body"}
          color={`${colorPalette}.fg`}
          cursor={isDragging ? "grabbing" : "grab"}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <AppIcon icon={ArrowRightIcon} />
        </Box>
      </Box>
    </HStack>
  );
};

let confirmCounter = 0;

export function confirm(
  options: ConfirmOptions,
  originTarget?: EventTarget | HTMLElement | { x: number; y: number } | null,
) {
  confirmCounter += 1;
  const modalKey =
    options.modalKey ?? `confirm-${Date.now()}-${confirmCounter}`;

  updateClickOrigin(modalKey, originTarget);
  useConfirmationAlerterStore.getState().open(modalKey, options);

  const url = new URL(window.location.href);
  url.searchParams.set("overlay", modalKey);
  url.searchParams.delete("activeModalKey");
  window.history.pushState(null, "", url.pathname + url.search + url.hash);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

confirm.close = () => {
  window.history.back();
};
