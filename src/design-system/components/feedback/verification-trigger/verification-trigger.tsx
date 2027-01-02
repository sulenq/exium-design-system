// src/design-system/components/feedback/verification-trigger/verification-trigger.tsx

import { Button } from "@/design-system/components/button/button/button";
import { SlideToConfirm } from "@/design-system/components/feedback/confirmation-trigger/confirmation-trigger";
import type {
  VerificationDecision,
  VerificationFormValues,
  VerificationTriggerButtonProps,
  VerificationTriggerModalProps,
  VerificationTriggerProps,
} from "@/design-system/components/feedback/verification-trigger/verification-trigger.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Textarea } from "@/design-system/components/input/textarea/textarea";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, SealCheckIcon, XIcon } from "@phosphor-icons/react";
import { forwardRef, useId, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const MAX_NOTE_LENGTH = 500;
const MIN_REJECTION_NOTE_LENGTH = 3;

function createVerificationSchema() {
  return z
    .object({
      decision: z.enum(["approve", "reject"]),
      note: z
        .string()
        .trim()
        .max(
          MAX_NOTE_LENGTH,
          t["verification.note_max_error"]({ max: MAX_NOTE_LENGTH }),
        ),
    })
    .refine(
      (data) =>
        data.decision !== "reject" ||
        data.note.length >= MIN_REJECTION_NOTE_LENGTH,
      {
        message: t["verification.rejection_min_error"]({
          min: MIN_REJECTION_NOTE_LENGTH,
        }),
        path: ["note"],
      },
    );
}

const VerificationTriggerButton = forwardRef<
  HTMLButtonElement,
  VerificationTriggerButtonProps
>(function VerificationTriggerButton(props, ref) {
  // Props
  const { label, children, ...restProps } = props;

  // Derived Values
  const resolvedLabel = label ?? t["verification.verify"]();

  return (
    <Button ref={ref} variant={"outline"} {...restProps}>
      <AppIcon icon={SealCheckIcon} weight={"fill"} />
      {children ?? resolvedLabel}
    </Button>
  );
});

const VerificationTriggerModal = (props: VerificationTriggerModalProps) => {
  // Props
  const {
    modalKey,
    trigger,
    title,
    description,
    approveLabel,
    rejectLabel,
    defaultDecision = "approve",
    isSubmitting = false,
    onConfirm,
  } = props;

  // Derived Values
  const resolvedApproveLabel = approveLabel ?? t["verification.verify"]();
  const resolvedRejectLabel = rejectLabel ?? t["verification.reject"]();
  const schema = useMemo(() => createVerificationSchema(), []);

  // Hooks
  const formId = useId();
  const { isOpen, open, close } = usePopDisclosure({ modalKey });
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VerificationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      decision: defaultDecision,
      note: "",
    },
  });

  // States
  const [sliderResetKey, setSliderResetKey] = useState<number>(0);

  // Derived Values
  const decision = useWatch({ control, name: "decision" });
  const isReject = decision === "reject";
  const sliderLabel = t["confirmation.slide_to_action"]({
    action: (isReject
      ? resolvedRejectLabel
      : resolvedApproveLabel
    ).toLowerCase(),
  });

  const decisionOptions = [
    {
      value: "approve",
      label: resolvedApproveLabel,
      leftIcon: CheckIcon,
      activeColor: "green.fg",
    },
    {
      value: "reject",
      label: resolvedRejectLabel,
      leftIcon: XIcon,
      activeColor: "red.fg",
    },
  ];

  // Handlers
  const handleClose = () => {
    reset({ decision: defaultDecision, note: "" });
    setSliderResetKey((prev) => prev + 1);
    close();
  };

  const onSubmitValid = async (values: VerificationFormValues) => {
    await onConfirm(values.decision, values.note);
    reset({ decision: defaultDecision, note: "" });
    setSliderResetKey((prev) => prev + 1);
    close();
  };

  const handleSlideConfirm = async (): Promise<boolean> => {
    let submitted = false;
    await handleSubmit(
      async (values) => {
        submitted = true;
        await onSubmitValid(values);
      },
      () => {
        setSliderResetKey((prev) => prev + 1);
      },
    )();
    return submitted;
  };

  return (
    <Modal.Root
      modalKey={modalKey}
      opened={isOpen}
      open={open}
      close={handleClose}
      size={"sm"}
    >
      {trigger && <Modal.Trigger asChild={true}>{trigger}</Modal.Trigger>}

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{title}</Modal.Title>

          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body>
          <VStack
            as={"form"}
            id={formId}
            onSubmit={handleSubmit(onSubmitValid)}
            gap={4}
            w={"full"}
          >
            {description && (
              <P fontSize={"sm"} color={"fg.muted"} textAlign={"center"}>
                {description}
              </P>
            )}

            <Controller
              name={"decision"}
              control={control}
              render={({ field }) => (
                <SegmentGroupInput
                  w={"full"}
                  flexItem={true}
                  variant={"default"}
                  options={decisionOptions}
                  value={field.value}
                  onValueChange={(details) => {
                    if (details.value) {
                      field.onChange(details.value as VerificationDecision);
                      setSliderResetKey((prev) => prev + 1);
                    }
                  }}
                />
              )}
            />

            <Field
              label={
                isReject
                  ? t["verification.rejection_reason"]()
                  : t["verification.note"]()
              }
              optional={!isReject}
              invalid={Boolean(errors.note)}
              errorText={errors.note?.message}
              w={"full"}
            >
              <Textarea
                {...register("note")}
                placeholder={
                  isReject
                    ? t["verification.rejection_placeholder"]()
                    : t["verification.note_placeholder"]()
                }
                w={"full"}
              />
            </Field>
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <SlideToConfirm
            label={sliderLabel}
            colorPalette={isReject ? "red" : "green"}
            disabled={isSubmitting}
            resetKey={`${decision}-${sliderResetKey}`}
            onConfirm={handleSlideConfirm}
          />
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

const VerificationTriggerBase = (props: VerificationTriggerProps) => {
  // Props
  const { children, triggerLabel, triggerProps, ...restProps } = props;

  // Derived Values
  const resolvedTrigger = children ?? (
    <VerificationTriggerButton label={triggerLabel} {...triggerProps} />
  );

  return <VerificationTriggerModal trigger={resolvedTrigger} {...restProps} />;
};

export const VerificationTrigger = Object.assign(VerificationTriggerBase, {
  Button: VerificationTriggerButton,
  Modal: VerificationTriggerModal,
});
