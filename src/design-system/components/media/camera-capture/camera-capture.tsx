// src/design-system/components/media/camera-capture/camera-capture.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { CloseButton } from "@/design-system/components/button/close-button/close-button";
import { Loader } from "@/design-system/components/feedback/loader/loader";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box, Circle } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { SimpleGrid } from "@/design-system/components/layout/grid/grid";
import { CameraFrameOverlay } from "@/design-system/components/media/camera-capture/camera-capture.frame";
import type {
  CameraCaptureProps,
  CameraCaptureSessionProps,
  CapturedMedia,
  CapturedMediaLocation,
} from "@/design-system/components/media/camera-capture/camera-capture.type";
import {
  CAMERA_FRAME_VARIANTS,
  capturePhoto,
  createCapturedMedia,
  DEFAULT_COMPRESS,
  formatDuration,
  getLocationOnce,
  isVideoRecordingSupported,
  pickVideoMimeType,
  revokePreview,
  videoFileFromChunks,
} from "@/design-system/components/media/camera-capture/camera-capture.utils";
import type { CameraFacingMode } from "@/design-system/components/media/camera/camera.type";
import { useCameraStream } from "@/design-system/components/media/camera/use-camera-stream";
import { ImageViewer } from "@/design-system/components/media/image-viewer/image-viewer";
import { VideoViewer } from "@/design-system/components/media/video-viewer/video-viewer";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { useFieldContext } from "@chakra-ui/react";
import {
  CameraIcon,
  CameraSlashIcon as CameraOffIcon,
  CheckIcon,
  PlayIcon,
  ArrowsClockwiseIcon as RefreshCwIcon,
  CameraRotateIcon as SwitchCameraIcon,
  LightningIcon as FlashOnIcon,
  LightningSlashIcon as FlashOffIcon,
  VideoCameraIcon as VideoIcon,
  XIcon,
} from "@phosphor-icons/react";
import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
} from "react";

/**
 * Camera-only file input: no gallery picker. Opens a fullscreen camera with an optional
 * guide (`frameVariant`), captures photos and short videos, lets the user retake or
 * delete each item, and returns them on "Selesai".
 *
 * Works with Field (label, helper and error text, invalid) and with react-hook-form
 * through `Controller` (value + onChange).
 */
export const CameraCapture = (props: CameraCaptureProps) => {
  // Props
  const {
    modalKey = "camera-capture",
    value: valueProp,
    onChange,
    accept = "image",
    multiple = false,
    maxFiles = 10,
    maxVideoDurationSec = 15,
    facingMode,
    allowSwitchCamera = true,
    frameVariant = "none",
    compress = DEFAULT_COMPRESS,
    withLocation = false,
    withHash = false,
    watermark = false,
    label,
    disabled: disabledProp,
    invalid: invalidProp,
    children,
  } = props;

  // Contexts
  const fieldContext = useFieldContext();

  // Hooks
  const disclosure = usePopDisclosure({ modalKey });

  // States
  const [internalItems, setInternalItems] = useState<CapturedMedia[]>([]);

  // Derived Values
  const items = valueProp ?? internalItems;
  const maxItems = multiple ? Math.max(1, maxFiles) : 1;
  const disabled = disabledProp ?? fieldContext?.disabled ?? false;
  const invalid = invalidProp ?? fieldContext?.invalid ?? false;
  const initialFacing =
    facingMode ?? CAMERA_FRAME_VARIANTS[frameVariant].defaultFacing;
  const buttonLabel =
    label ??
    (accept === "video"
      ? t["camera_capture.record_video"]()
      : accept === "both"
        ? t["camera_capture.take_photo_or_video"]()
        : t["camera_capture.take_photo"]());

  const triggerDisabled = disabled || (multiple && items.length >= maxItems);

  const renderTrigger = () => {
    if (typeof children === "function") {
      return children({
        open: () => disclosure.open(),
        disabled: triggerDisabled,
        invalid,
      });
    }

    if (isValidElement(children)) {
      const child = children as ReactElement<{
        onClick?: (e: MouseEvent<HTMLElement>) => void;
        disabled?: boolean;
        "aria-invalid"?: boolean;
      }>;
      return cloneElement(child, {
        disabled: child.props.disabled ?? triggerDisabled,
        "aria-invalid": child.props["aria-invalid"] ?? (invalid || undefined),
        onClick: (e: MouseEvent<HTMLElement>) => {
          child.props.onClick?.(e);
          if (!triggerDisabled) disclosure.open();
        },
      });
    }

    if (children) {
      return children;
    }

    return (
      <Button
        variant={"outline"}
        borderColor={invalid ? "border.error" : undefined}
        disabled={triggerDisabled}
        aria-invalid={invalid || undefined}
        onClick={() => disclosure.open()}
        alignSelf={"start"}
      >
        <AppIcon icon={accept === "video" ? VideoIcon : CameraIcon} />
        {buttonLabel}
      </Button>
    );
  };
  function commit(next: CapturedMedia[]) {
    // Previews of items that left the list are no longer needed
    items.filter((item) => !next.includes(item)).forEach(revokePreview);
    if (valueProp === undefined) setInternalItems(next);
    onChange?.(next);
  }

  return (
    <VStack w={"full"} gap={4} align={"stretch"}>
      {items.length > 0 && (
        <HStack as={"ul"} gap={2} wrap={"wrap"} listStyleType={"none"}>
          {items.map((item, index) => {
            const thumb = (
              <Box w={"full"} h={"full"} cursor={"pointer"}>
                <CapturedThumbnail item={item} index={index} />
              </Box>
            );

            return (
              <Box
                as={"li"}
                key={item.id}
                pos={"relative"}
                w={"88px"}
                h={"88px"}
                rounded={"md"}
                overflow={"hidden"}
                bg={"bg.subtle"}
              >
                {item.type === "video" ? (
                  <VideoViewer
                    modalKey={`${modalKey}-video-${item.id}`}
                    src={item.previewUrl}
                  >
                    {thumb}
                  </VideoViewer>
                ) : (
                  <ImageViewer
                    modalKey={`${modalKey}-image-${item.id}`}
                    src={item.previewUrl}
                    alt={item.file.name}
                  >
                    {thumb}
                  </ImageViewer>
                )}

                <IconButton
                  size={"2xs"}
                  rounded={"full"}
                  variant={"glass"}
                  pos={"absolute"}
                  top={1}
                  right={1}
                  disabled={disabled}
                  aria-label={t["camera_capture.remove_item"]({
                    index: String(index + 1),
                  })}
                  onClick={(e) => {
                    e.stopPropagation();
                    commit(items.filter((other) => other.id !== item.id));
                  }}
                >
                  <AppIcon icon={XIcon} size={"sm"} />
                </IconButton>
              </Box>
            );
          })}
        </HStack>
      )}

      {renderTrigger()}

      <Modal.Root
        modalKey={disclosure.modalKey}
        opened={disclosure.isOpen}
        open={disclosure.open}
        close={disclosure.close}
        closeOnEscape={false}
        size={"full"}
      >
        <Modal.Content p={0} h={"full"} overflow={"hidden"} bg={"black"}>
          <CameraCaptureView
            modalKey={disclosure.modalKey}
            accept={accept}
            maxVideoDurationSec={maxVideoDurationSec}
            allowSwitchCamera={allowSwitchCamera}
            frameVariant={frameVariant}
            compress={compress}
            withLocation={withLocation}
            withHash={withHash}
            watermark={watermark}
            initialItems={items}
            maxItems={maxItems}
            initialFacing={initialFacing}
            onDone={(next) => {
              commit(next);
              disclosure.close();
            }}
            onCancel={disclosure.close}
          />
        </Modal.Content>
      </Modal.Root>
    </VStack>
  );
};

export const CameraCaptureView = (props: CameraCaptureSessionProps) => {
  // Props
  const {
    modalKey = "camera-capture-view",
    accept,
    maxVideoDurationSec,
    allowSwitchCamera,
    frameVariant,
    compress,
    withLocation,
    withHash,
    watermark = false,
    initialItems,
    maxItems,
    initialFacing,
    onDone,
    onCancel,
  } = props;

  // States
  const [items, setItems] = useState<CapturedMedia[]>(initialItems);
  const [mode, setMode] = useState<"image" | "video">(
    accept === "video" ? "video" : "image",
  );
  const [facing, setFacing] = useState<CameraFacingMode>(initialFacing);
  const [retakeId, setRetakeId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number | null>(null);
  const [isShutterBlinking, setIsShutterBlinking] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [location, setLocation] = useState<CapturedMediaLocation | undefined>(
    undefined,
  );

  // Hooks
  const discardDisclosure = usePopDisclosure({
    modalKey: `${modalKey}.confirm-discard`,
  });
  const galleryDisclosure = usePopDisclosure({
    modalKey: `${modalKey}.gallery`,
  });
  const { videoRef, stream, status, restart } = useCameraStream({
    enabled: true,
    facingMode: facing,
    audio: mode === "video",
  });

  // Refs
  const recorderRef = useRef<MediaRecorder | null>(null);
  const shutterRef = useRef<HTMLButtonElement>(null);

  // Derived Values
  const config = CAMERA_FRAME_VARIANTS[frameVariant];
  const newItems = items.filter((item) => !initialItems.includes(item));
  const isFull = items.length >= maxItems && retakeId === null && maxItems > 1;
  const isRecording = recordingSeconds !== null;
  const canRecord = isVideoRecordingSupported();
  const activeFacingMode = stream
    ?.getVideoTracks()[0]
    ?.getSettings().facingMode;
  const isMirrored = activeFacingMode ? activeFacingMode === "user" : true;
  const supportsTorch = Boolean(
    (
      stream?.getVideoTracks()[0]?.getCapabilities?.() as
        (MediaTrackCapabilities & { torch?: boolean }) | undefined
    )?.torch,
  );

  // Effects
  useEffect(() => {
    if (!withLocation) return;
    let cancelled = false;
    void getLocationOnce().then((fix) => {
      if (!cancelled) setLocation(fix);
    });
    return () => {
      cancelled = true;
    };
  }, [withLocation]);

  useEffect(() => {
    if (status === "active") shutterRef.current?.focus();
  }, [status]);

  // Stop a running recording if the session closes
  useEffect(
    () => () => {
      if (recorderRef.current?.state === "recording")
        recorderRef.current.stop();
    },
    [],
  );

  function addItem(item: CapturedMedia) {
    setItems((current) => {
      const target =
        retakeId ??
        (maxItems === 1 && current.length > 0 ? current[0].id : null);
      if (target) {
        const replaced = current.find((other) => other.id === target);
        if (replaced && !initialItems.includes(replaced))
          revokePreview(replaced);
        return current.map((other) => (other.id === target ? item : other));
      }
      return current.length < maxItems ? [...current, item] : current;
    });
    setRetakeId(null);
  }

  async function handlePhoto() {
    const video = videoRef.current;
    if (!video || isBusy || isFull) return;
    setIsBusy(true);
    try {
      const file = await capturePhoto(
        video,
        compress,
        watermark ? { config: watermark, location } : undefined,
      );
      addItem(await createCapturedMedia(file, "image", { location, withHash }));
    } finally {
      setIsBusy(false);
    }
  }

  function handleStartRecording() {
    if (!stream || isFull || !canRecord) return;
    const mimeType = pickVideoMimeType();
    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined,
    );
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    let thumbnailUrl: string | undefined;
    if (videoRef.current && videoRef.current.videoWidth > 0) {
      const thumbCanvas = document.createElement("canvas");
      thumbCanvas.width = videoRef.current.videoWidth;
      thumbCanvas.height = videoRef.current.videoHeight;
      const ctx = thumbCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        thumbnailUrl = thumbCanvas.toDataURL("image/jpeg", 0.7);
      }
    }
    const timer = setInterval(() => {
      const seconds = (Date.now() - startedAt) / 1000;
      setRecordingSeconds(seconds);
      if (seconds >= maxVideoDurationSec && recorder.state === "recording")
        recorder.stop();
    }, 250);

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      clearInterval(timer);
      setRecordingSeconds(null);
      recorderRef.current = null;
      if (chunks.length === 0) return;
      const file = videoFileFromChunks(
        chunks,
        recorder.mimeType || mimeType || "video/webm",
      );
      void createCapturedMedia(file, "video", { location, withHash }).then(
        (media) => addItem({ ...media, thumbnailUrl }),
      );
    };

    recorderRef.current = recorder;
    recorder.start(250);
    setRecordingSeconds(0);
  }

  function handleStopRecording() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  function handleDelete(item: CapturedMedia) {
    if (!initialItems.includes(item)) revokePreview(item);
    setItems((current) => current.filter((other) => other.id !== item.id));
    if (retakeId === item.id) setRetakeId(null);
  }

  function handleClose() {
    if (isRecording) return;
    if (newItems.length > 0) {
      discardDisclosure.open();
      return;
    }
    onCancel();
  }

  function handleDiscard() {
    newItems.forEach(revokePreview);
    onCancel();
  }

  function handleShutter() {
    if (mode === "image") {
      setIsShutterBlinking(true);
      setTimeout(() => setIsShutterBlinking(false), 120);
      void handlePhoto();
    } else if (isRecording) handleStopRecording();
    else handleStartRecording();
  }

  // Derived Values
  const hint = config.hintKey ? t[config.hintKey]() : null;
  const shutterLabel = (() => {
    if (mode === "video") {
      return isRecording
        ? t["camera_capture.stop_recording"]()
        : t["camera_capture.start_recording"]();
    }
    return retakeId
      ? t["camera_capture.retake_photo"]()
      : t["camera_capture.take_photo"]();
  })();
  const isBlocked =
    status === "permission-denied" ||
    status === "unsupported" ||
    status === "error";

  return (
    <Box
      pos={"relative"}
      w={"full"}
      h={"full"}
      minH={"320px"}
      bg={"black"}
      overflow={"hidden"}
      role={"dialog"}
      aria-modal={"true"}
      aria-label={t["camera_capture.dialog_label"]()}
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          !galleryDisclosure.isOpen &&
          !discardDisclosure.isOpen
        ) {
          handleClose();
        }
      }}
    >
      <video
        ref={videoRef}
        muted
        playsInline
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          transform: isMirrored ? "scaleX(-1)" : undefined,
        }}
      />

      {/* Subtle shutter blink overlay */}
      <Box
        pos={"absolute"}
        inset={0}
        bg={"black"}
        pointerEvents={"none"}
        zIndex={3}
        opacity={isShutterBlinking ? 0.85 : 0}
        transition={"opacity 120ms ease-out"}
      />

      <VStack
        pos={"relative"}
        zIndex={1}
        w={"full"}
        h={"full"}
        gap={0}
        align={"stretch"}
      >
        {/* Top bar (Header) */}
        <HStack
          pos={"relative"}
          zIndex={2}
          flexShrink={0}
          px={3}
          pt={"calc(env(safe-area-inset-top) + 12px)"}
          pb={3}
          justify={"space-between"}
          align={"start"}
          gap={3}
          bg={"linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)"}
        >
          <IconButton
            size={"xs"}
            rounded={"full"}
            variant={"glass"}
            disabled={!supportsTorch}
            aria-pressed={flashEnabled}
            aria-label={
              flashEnabled
                ? t["camera_capture.flash_off"]()
                : t["camera_capture.flash_on"]()
            }
            onClick={() => {
              const next = !flashEnabled;
              setFlashEnabled(next);
              const track = stream?.getVideoTracks()[0];
              if (track?.applyConstraints) {
                void track
                  .applyConstraints({
                    advanced: [{ torch: next } as MediaTrackConstraintSet],
                  })
                  .catch(() => {});
              }
            }}
          >
            <AppIcon icon={flashEnabled ? FlashOnIcon : FlashOffIcon} />
          </IconButton>

          {hint && (
            <P
              flex={1}
              color={"white"}
              textAlign={"center"}
              fontSize={"sm"}
              pt={2}
              aria-live={"polite"}
            >
              {hint}
            </P>
          )}

          <CloseButton
            pos={"fixed"}
            top={3}
            right={3}
            size={"xs"}
            rounded={"full"}
            zIndex={"popover"}
            variant={"glass"}
            aria-label={t["action.close"]()}
            onClick={handleClose}
          />
        </HStack>

        {status === "requesting" && (
          <VStack
            pos={"absolute"}
            inset={0}
            justify={"center"}
            align={"center"}
          >
            <Loader size={"lg"} color={"white"} />
          </VStack>
        )}

        {isBlocked && (
          <VStack
            pos={"absolute"}
            inset={0}
            p={6}
            gap={3}
            justify={"center"}
            align={"center"}
            textAlign={"center"}
          >
            <AppIcon icon={CameraOffIcon} boxSize={8} />
            <P fontWeight={"semibold"}>
              {status === "permission-denied"
                ? t["qr_scanner.permission_denied_title"]()
                : status === "unsupported"
                  ? t["qr_scanner.unsupported_title"]()
                  : t["qr_scanner.error_title"]()}
            </P>

            <P fontSize={"sm"} color={"whiteAlpha.800"} maxW={"300px"}>
              {status === "permission-denied"
                ? t["qr_scanner.permission_denied_description"]()
                : status === "unsupported"
                  ? t["camera_capture.unsupported_description"]()
                  : t["qr_scanner.error_description"]()}
            </P>

            {status !== "unsupported" && (
              <Button onClick={restart}>{t["action.retry"]()}</Button>
            )}
          </VStack>
        )}

        {/* Body (Frame + Recording timer) */}
        <Box
          flex={1}
          minH={0}
          pos={"relative"}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          pointerEvents={"none"}
        >
          {status === "active" && <CameraFrameOverlay variant={frameVariant} />}

          {isRecording && (
            <Box
              pos={"absolute"}
              bottom={"-52px"}
              left={"50%"}
              transform={"translateX(-50%)"}
            >
              <P
                role={"timer"}
                aria-live={"off"}
                fontFamily={"number"}
                fontWeight={"semibold"}
                color={"red.300"}
              >
                {`${formatDuration(recordingSeconds ?? 0)} / ${formatDuration(maxVideoDurationSec)}`}
              </P>
            </Box>
          )}
        </Box>

        {/* Bottom: mode, shutter, done + stacked items */}
        <VStack
          pos={"relative"}
          flexShrink={0}
          px={4}
          pt={6}
          pb={"calc(env(safe-area-inset-bottom) + 16px)"}
          gap={4}
          bg={"linear-gradient(to top, rgba(0,0,0,0.75), transparent)"}
        >
          {isFull && (
            <P
              fontSize={"xs"}
              color={"whiteAlpha.800"}
              textAlign={"center"}
              mb={1}
            >
              {t["camera_capture.max_reached"]({ max: String(maxItems) })}
            </P>
          )}

          {items.length > 0 && (
            <Button
              variant={"plain"}
              p={0}
              minW={0}
              overflow={"visible"}
              pos={"absolute"}
              left={4}
              bottom={"calc(env(safe-area-inset-bottom) + 24px)"}
              w={"56px"}
              h={"56px"}
              aria-label={t["camera_capture.open_gallery"]({
                count: String(items.length),
              })}
              visibility={isRecording ? "hidden" : "visible"}
              pointerEvents={isRecording ? "none" : "auto"}
              onClick={() => galleryDisclosure.open()}
            >
              {items.slice(-3).map((item, idx, arr) => {
                const offset = (arr.length - 1 - idx) * 4;
                return (
                  <Box
                    key={item.id}
                    pos={"absolute"}
                    inset={0}
                    rounded={"md"}
                    overflow={"hidden"}
                    border={"2px solid"}
                    borderColor={"white"}
                    shadow={"md"}
                    transform={`translate(${offset}px, -${offset}px)`}
                  >
                    <CapturedThumbnail item={item} index={idx} />
                  </Box>
                );
              })}

              <Circle
                pos={"absolute"}
                top={-2}
                right={-2}
                minW={5}
                h={5}
                px={1}
                bg={"blue.500"}
                color={"white"}
                fontSize={"xs"}
                fontWeight={"semibold"}
              >
                {items.length}
              </Circle>
            </Button>
          )}

          {accept === "both" && canRecord && (
            <HStack
              alignSelf={"center"}
              rounded={"full"}
              layerStyle={"glass"}
              role={"radiogroup"}
              aria-label={t["camera_capture.mode"]()}
              visibility={isRecording ? "hidden" : "visible"}
              pointerEvents={isRecording ? "none" : "auto"}
            >
              <Button
                size={"sm"}
                rounded={"full"}
                variant={mode === "image" ? "glass" : "plain"}
                role={"radio"}
                aria-checked={mode === "image"}
                onClick={() => setMode("image")}
              >
                {t["camera_capture.mode_photo"]()}
              </Button>

              <Button
                size={"sm"}
                rounded={"full"}
                variant={mode === "video" ? "glass" : "plain"}
                role={"radio"}
                aria-checked={mode === "video"}
                onClick={() => setMode("video")}
              >
                {t["camera_capture.mode_video"]()}
              </Button>
            </HStack>
          )}

          <HStack
            pos={"relative"}
            gap={4}
            w={"fit"}
            mx={"auto"}
            minH={"72px"}
            justify={"space-between"}
            align={"center"}
          >
            {allowSwitchCamera && (
              <IconButton
                variant={"glass"}
                rounded={"full"}
                disabled={isRecording}
                aria-label={t["camera_capture.switch_camera"]()}
                onClick={() =>
                  setFacing((current) =>
                    current === "user" ? "environment" : "user",
                  )
                }
              >
                <AppIcon icon={SwitchCameraIcon} />
              </IconButton>
            )}

            {/* Shutter — always centered */}
            <Box
              asChild
              w={"72px"}
              h={"72px"}
              rounded={"full"}
              border={"4px solid white"}
              bg={mode === "video" ? "red.500" : "whiteAlpha.300"}
              display={"flex"}
              alignItems={"center"}
              justifyContent={"center"}
              cursor={"pointer"}
              _disabled={{ opacity: 0.4, cursor: "not-allowed" }}
              _focusVisible={{
                outline: "3px solid",
                outlineColor: "yellow.400",
                outlineOffset: "3px",
              }}
            >
              <Button
                ref={shutterRef}
                type={"button"}
                disabled={
                  status !== "active" || isBusy || (isFull && !isRecording)
                }
                aria-label={shutterLabel}
                onClick={handleShutter}
              >
                {isRecording && (
                  <Box w={"24px"} h={"24px"} rounded={"sm"} bg={"white"} />
                )}

                {retakeId && !isRecording && (
                  <AppIcon icon={RefreshCwIcon} boxSize={7} />
                )}
              </Button>
            </Box>

            <IconButton
              primary={true}
              rounded={"full"}
              border={"none"}
              outline={"none"}
              disabled={items.length === 0 || isRecording}
              aria-label={t["camera_capture.done"]({
                count: String(items.length),
              })}
              onClick={() => onDone(items)}
            >
              <AppIcon icon={CheckIcon} />
            </IconButton>
          </HStack>
        </VStack>
      </VStack>

      <Modal.Root
        modalKey={galleryDisclosure.modalKey}
        opened={galleryDisclosure.isOpen}
        open={galleryDisclosure.open}
        close={galleryDisclosure.close}
        size={"md"}
      >
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>
              {maxItems > 1
                ? `Hasil Tangkapan (${items.length}/${maxItems})`
                : `Hasil Tangkapan (${items.length})`}
            </Modal.Title>

            <Modal.CloseButton />
          </Modal.Header>

          <Modal.Body>
            <SimpleGrid columns={{ base: 3, sm: 4 }} gap={3}>
              {items.map((item, idx) => (
                <Box
                  key={item.id}
                  pos={"relative"}
                  aspectRatio={1}
                  rounded={"md"}
                  overflow={"hidden"}
                  bg={"bg.subtle"}
                >
                  {item.type === "video" ? (
                    <VideoViewer
                      modalKey={`${galleryDisclosure.modalKey}.vid-${item.id}`}
                      src={item.previewUrl}
                    >
                      <Box w={"full"} h={"full"} cursor={"pointer"}>
                        <CapturedThumbnail item={item} index={idx} />
                      </Box>
                    </VideoViewer>
                  ) : (
                    <ImageViewer
                      modalKey={`${galleryDisclosure.modalKey}.img-${item.id}`}
                      src={item.previewUrl}
                      alt={item.file.name}
                    >
                      <Box w={"full"} h={"full"} cursor={"pointer"}>
                        <CapturedThumbnail item={item} index={idx} />
                      </Box>
                    </ImageViewer>
                  )}

                  <IconButton
                    size={"2xs"}
                    variant={"glass"}
                    rounded={"full"}
                    pos={"absolute"}
                    top={1}
                    right={1}
                    aria-label={t["camera_capture.remove_item"]({
                      index: String(idx + 1),
                    })}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item);
                    }}
                  >
                    <AppIcon icon={XIcon} />
                  </IconButton>
                </Box>
              ))}
            </SimpleGrid>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>

      <Modal.Root
        modalKey={discardDisclosure.modalKey}
        opened={discardDisclosure.isOpen}
        open={discardDisclosure.open}
        close={discardDisclosure.close}
        size={"xs"}
      >
        <Modal.Content>
          <Modal.Body pt={5}>
            <P fontSize={"sm"} fontWeight={"medium"}>
              {t["camera_capture.discard_title"]({
                count: String(newItems.length),
              })}
            </P>
          </Modal.Body>

          <Modal.Footer>
            <HStack gap={2} justify={"end"} w={"full"}>
              <Button
                size={"sm"}
                variant={"ghost"}
                onClick={() => {
                  discardDisclosure.close();
                  setTimeout(() => handleDiscard(), 50);
                }}
              >
                {t["camera_capture.discard"]()}
              </Button>

              <Button
                size={"sm"}
                onClick={() => {
                  discardDisclosure.close();
                  setTimeout(() => onDone(items), 50);
                }}
              >
                {t["camera_capture.keep"]()}
              </Button>
            </HStack>
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>
    </Box>
  );
};

const CapturedThumbnail = (props: { item: CapturedMedia; index: number }) => {
  // Props
  const { item, index } = props;

  if (item.type === "video") {
    if (item.thumbnailUrl) {
      return (
        <Center pos={"relative"} w={"full"} h={"full"}>
          <img
            src={item.thumbnailUrl}
            alt={t["camera_capture.video_n"]({ index: String(index + 1) })}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />

          <Center
            pos={"absolute"}
            inset={0}
            pointerEvents={"none"}
            bg={"blackAlpha.300"}
          >
            <AppIcon
              icon={PlayIcon}
              weight={"fill"}
              boxSize={5}
              color={"white"}
            />
          </Center>
        </Center>
      );
    }
    return (
      <Center pos={"relative"} w={"full"} h={"full"}>
        <AppIcon icon={VideoIcon} boxSize={5} color={"fg.muted"} />

        <video
          src={item.previewUrl}
          autoPlay
          muted
          playsInline
          preload={"auto"}
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime > 0) {
              e.currentTarget.pause();
            }
          }}
          aria-label={t["camera_capture.video_n"]({ index: String(index + 1) })}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      </Center>
    );
  }

  return (
    <img
      src={item.previewUrl}
      alt={t["camera_capture.photo_n"]({ index: String(index + 1) })}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
};
