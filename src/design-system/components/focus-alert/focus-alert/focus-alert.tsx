// src/design-system/components/focus-alert/focus-alert/focus-alert.tsx

import { Button } from "@/design-system/components/button/button/button";
import { Emoji } from "@/design-system/components/emoji/emoji/emoji";
import type {
  FocusAlertContentProps,
  FocusAlertItemProps,
  FocusAlertSemanticVariant,
  FocusAlertTriggerProps,
  FocusAlertVariant,
  FocusAlertViewProps,
} from "@/design-system/components/focus-alert/focus-alert/focus-alert.type";
import { useFocusAlertContext } from "@/design-system/components/focus-alert/focus-alert/focus-alert-key-context";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box, Circle } from "@/design-system/components/layout/box/box";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { IconInfoCircle } from "@tabler/icons-react";
import { isValidElement, type ComponentType } from "react";
import {
  CheckIcon,
  HeartIcon,
  SparkleIcon as SparklesIcon,
  WarningIcon as TriangleAlertIcon,
  XIcon,
  LightningIcon as ZapIcon,
} from "@phosphor-icons/react";
import {
  AbsoluteCenter,
  Center,
} from "@/design-system/components/layout/center/center";

export const FocusAlertItem = (props: FocusAlertItemProps) => {
  // Props
  const {
    modalKey: modalKeyProp,
    variant = "neutral",
    colorPalette,
    icon,
    emoji,
    title,
    description,
    doneLabel,
    cancelLabel,
    doneButtonProps,
    cancelButtonProps,
    onDone,
    onCancel,
  } = props;

  // Context
  const ctx = useFocusAlertContext();
  const modalKey = modalKeyProp ?? ctx?.modalKey ?? "";

  // Hooks
  const { isOpen, open, close } = usePopDisclosure({ modalKey });

  return (
    <Modal.Root
      modalKey={modalKey}
      opened={isOpen}
      open={open}
      close={close}
      closeOnInteractOutside={false}
      dialogClickOriginAnimation={false}
      size={"xs"}
    >
      <FocusAlertContent
        variant={variant}
        colorPalette={colorPalette}
        icon={icon}
        emoji={emoji}
        title={title}
        description={description}
        doneLabel={doneLabel}
        cancelLabel={cancelLabel}
        doneButtonProps={doneButtonProps}
        cancelButtonProps={cancelButtonProps}
        close={close}
        onDone={onDone}
        onCancel={onCancel}
      />
    </Modal.Root>
  );
};

export const FocusAlertTrigger = (props: FocusAlertTriggerProps) => {
  // Props
  const {
    children,
    modalKey: modalKeyProp,
    variant = "neutral",
    colorPalette,
    icon,
    emoji,
    title,
    description,
    doneLabel,
    cancelLabel,
    doneButtonProps,
    cancelButtonProps,
    onDone,
    onCancel,
  } = props;

  // Hooks
  const { modalKey, isOpen, open, close } = usePopDisclosure({
    modalKey: modalKeyProp,
  });

  return (
    <Modal.Root
      modalKey={modalKey}
      opened={isOpen}
      open={open}
      close={close}
      closeOnInteractOutside={false}
      dialogClickOriginAnimation={false}
      size={"xs"}
    >
      <Modal.Trigger>{children}</Modal.Trigger>

      <FocusAlertContent
        variant={variant}
        colorPalette={colorPalette}
        icon={icon}
        emoji={emoji}
        title={title}
        description={description}
        doneLabel={doneLabel}
        cancelLabel={cancelLabel}
        doneButtonProps={doneButtonProps}
        cancelButtonProps={cancelButtonProps}
        close={close}
        onDone={onDone}
        onCancel={onCancel}
      />
    </Modal.Root>
  );
};

export const FOCUS_ALERT_VARIANTS: Partial<
  Record<FocusAlertVariant, { colorPalette: string; icon: ComponentType }>
> &
  Record<
    FocusAlertSemanticVariant,
    { colorPalette: string; icon: ComponentType }
  > = {
  // Semantic aliases
  success: {
    colorPalette: "green",
    icon: CheckIcon,
  },
  error: {
    colorPalette: "red",
    icon: XIcon,
  },
  danger: {
    colorPalette: "red",
    icon: XIcon,
  },
  warning: {
    colorPalette: "orange",
    icon: TriangleAlertIcon,
  },
  info: {
    colorPalette: "neutral",
    icon: IconInfoCircle,
  },
  help: {
    colorPalette: "neutral",
    icon: TriangleAlertIcon,
  },
  neutral: {
    colorPalette: "neutral",
    icon: SparklesIcon,
  },
  celebrate: {
    colorPalette: "green",
    icon: SparklesIcon,
  },

  // Emote variants (EmojiKey)
  poker: {
    colorPalette: "neutral",
    icon: SparklesIcon,
  },
  happy: {
    colorPalette: "green",
    icon: CheckIcon,
  },
  angry: {
    colorPalette: "red",
    icon: XIcon,
  },
  cry: {
    colorPalette: "blue",
    icon: XIcon,
  },
  embarassed: {
    colorPalette: "teal",
    icon: TriangleAlertIcon,
  },
  funny: {
    colorPalette: "orange",
    icon: SparklesIcon,
  },
  cool: {
    colorPalette: "blue",
    icon: SparklesIcon,
  },
  laugh: {
    colorPalette: "orange",
    icon: SparklesIcon,
  },
  love: {
    colorPalette: "pink",
    icon: HeartIcon,
  },
  rollingEyes: {
    colorPalette: "orange",
    icon: IconInfoCircle,
  },
  sad: {
    colorPalette: "red",
    icon: XIcon,
  },
  scream: {
    colorPalette: "blue",
    icon: ZapIcon,
  },
  shout: {
    colorPalette: "purple",
    icon: ZapIcon,
  },
  speechless: {
    colorPalette: "teal",
    icon: IconInfoCircle,
  },
  sulk: {
    colorPalette: "red",
    icon: XIcon,
  },
  surprised: {
    colorPalette: "orange",
    icon: ZapIcon,
  },
  thinking: {
    colorPalette: "yellow",
    icon: IconInfoCircle,
  },
  thumbUp: {
    colorPalette: "pink",
    icon: SparklesIcon,
  },
  wicked: {
    colorPalette: "purple",
    icon: ZapIcon,
  },
};

export const FocusAlertView = (props: FocusAlertViewProps) => {
  // Props
  const {
    variant = "neutral",
    colorPalette,
    icon,
    emoji,
    title,
    description,
    children,
    ...restProps
  } = props;

  // Resolved Values
  const fallback = FOCUS_ALERT_VARIANTS.neutral ?? {
    colorPalette: "neutral",
    icon: SparklesIcon,
  };
  const resolved =
    (variant ? FOCUS_ALERT_VARIANTS[variant] : undefined) ?? fallback;
  const resolvedColorPalette = colorPalette ?? resolved.colorPalette;

  return (
    <VStack align={"center"} gap={4} textAlign={"center"} {...restProps}>
      <Box
        pos={"relative"}
        display={"inline-flex"}
        alignItems={"center"}
        justifyContent={"center"}
        mb={2}
      >
        {/* Outer expanding elegant pulse ripple */}
        <AbsoluteCenter>
          <Circle
            size={"64px"}
            bg={`${resolvedColorPalette}.emphasized`}
            opacity={0.35}
            pointerEvents={"none"}
            animation={"ping 2s cubic-bezier(0, 0, 0.2, 1) infinite"}
          />
        </AbsoluteCenter>

        {/* Inner Icon / Emoji Circle */}
        <Circle
          size={"76px"}
          pos={"relative"}
          bg={`${resolvedColorPalette}.muted`}
          color={`${resolvedColorPalette}.fg`}
        >
          <AbsoluteCenter>
            <Circle size={"52px"} bg={`${resolvedColorPalette}.emphasized`} />
          </AbsoluteCenter>

          <Center zIndex={2}>
            {icon ? (
              isValidElement(icon) ? (
                icon
              ) : (
                <AppIcon icon={icon as ComponentType} size={"lg"} />
              )
            ) : emoji ? (
              <Emoji
                variant={emoji}
                colorPalette={resolvedColorPalette}
                boxSize={28}
              />
            ) : (
              <AppIcon icon={resolved.icon} size={"lg"} />
            )}
          </Center>
        </Circle>
      </Box>

      {title && (
        <Heading size={"md"} fontWeight={"semibold"}>
          {title}
        </Heading>
      )}

      {description && (
        <P fontSize={"sm"} color={"fg.muted"} maxW={"260px"}>
          {description}
        </P>
      )}

      {children}
    </VStack>
  );
};

const FocusAlertContent = (props: FocusAlertContentProps) => {
  // Props
  const {
    variant,
    colorPalette,
    icon,
    emoji,
    title,
    description,
    doneLabel,
    cancelLabel,
    doneButtonProps,
    cancelButtonProps,
    close,
    onDone,
    onCancel,
  } = props;

  // Handlers
  const handleDone = () => {
    if (onDone) {
      onDone();
    } else {
      close();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      close();
    }
  };

  // Resolved Values
  const fallback = FOCUS_ALERT_VARIANTS.neutral ?? {
    colorPalette: "neutral",
    icon: SparklesIcon,
  };
  const resolved =
    (variant ? FOCUS_ALERT_VARIANTS[variant] : undefined) ?? fallback;
  const resolvedColorPalette = colorPalette ?? resolved.colorPalette;
  const resolvedDoneLabel = doneLabel ?? t["action.close"]();
  const hasCancel = Boolean(cancelLabel || onCancel);
  const resolvedCancelLabel = cancelLabel ?? t["action.cancel"]();

  return (
    <Modal.Content
      pos={"relative"}
      overflow={"hidden"}
      _open={{
        animation: "scale-up-overshoot",
        animationDuration: "slower",
      }}
    >
      <Box
        pos={"absolute"}
        top={0}
        insetX={0}
        h={"200px"}
        pointerEvents={"none"}
        zIndex={0}
        backgroundImage={`radial-gradient(ellipse 85% 80% at 50% 0%, color-mix(in srgb, var(--chakra-colors-${resolvedColorPalette}-solid) 8%, transparent) 0%, transparent 100%)`}
        _dark={{
          backgroundImage: `radial-gradient(ellipse 85% 80% at 50% 0%, color-mix(in srgb, var(--chakra-colors-${resolvedColorPalette}-solid) 4%, transparent) 0%, transparent 100%)`,
        }}
      />

      <Modal.Body pt={6} pb={4} pos={"relative"} zIndex={1}>
        <FocusAlertView
          variant={variant}
          colorPalette={resolvedColorPalette}
          icon={icon}
          emoji={emoji}
          title={title}
          description={description}
        />
      </Modal.Body>

      <Modal.Footer>
        {hasCancel ? (
          <VStack gap={2} w={"full"}>
            <Button
              primary
              variant={"solid"}
              colorPalette={resolvedColorPalette}
              onClick={handleDone}
              {...doneButtonProps}
            >
              {resolvedDoneLabel}
            </Button>

            <Button onClick={handleCancel} {...cancelButtonProps}>
              {resolvedCancelLabel}
            </Button>
          </VStack>
        ) : (
          <Button flex={1} onClick={handleDone} {...doneButtonProps}>
            {resolvedDoneLabel}
          </Button>
        )}
      </Modal.Footer>
    </Modal.Content>
  );
};
