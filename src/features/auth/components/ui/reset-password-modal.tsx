// src/features/auth/components/ui/reset-password-modal.tsx

import { Button } from "@/design-system/components/button/button/button";
import { Alert } from "@/design-system/components/feedback/alert/alert";
import { FocusAlertView } from "@/design-system/components/focus-alert/focus-alert/focus-alert";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { Fieldset } from "@/design-system/components/input/fieldset/fieldset";
import { Input } from "@/design-system/components/input/input/input";
import { PasswordInput } from "@/design-system/components/input/password-input/password-input";
import { PinInput } from "@/design-system/components/input/pin-input/pin-input";
import { RadioIndicator } from "@/design-system/components/input/radio-indicator/radio-indicator";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";

import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import {
  useResetPasswordConfirmMutation,
  useResetPasswordRequestMutation,
  useResetPasswordVerifyOtpMutation,
  useResetPasswordVerifyTotpMutation,
} from "@/features/auth/hooks/use-reset-password.mutation";
import {
  createResetPasswordMethodSchema,
  createResetPasswordNewPasswordSchema,
  createResetPasswordOtpSchema,
  createResetPasswordRequestSchema,
  zodResolver,
} from "@/features/auth/schemas/reset-password.schema";
import type {
  EmailResetPasswordFlowProps,
  ResetMethod,
  ResetMethodRadioItemProps,
  ResetPasswordMethodFormValues,
  ResetPasswordMethodSelectorProps,
  ResetPasswordModalContentProps,
  ResetPasswordModalProps,
  ResetPasswordNewPasswordFormValues,
  ResetPasswordOtpFormValues,
  ResetPasswordRequestFormValues,
  ResetPasswordTriggerProps,
  TotpResetPasswordFlowProps,
} from "@/features/auth/types/reset-password.type";

import { t } from "@/shared/libs/i18n";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  DeviceMobileIcon,
  EnvelopeIcon,
  InfoIcon,
  KeyIcon,
  LockIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

export const ResetPasswordTrigger = (props: ResetPasswordTriggerProps) => {
  const {
    children,
    modalKey: customModalKey = "reset-password-modal",
    defaultEmail = "",
  } = props;

  const { user, isAuthenticated } = useAuthSession();
  const { modalKey, isOpen, open, close } = usePopDisclosure({
    modalKey: customModalKey,
  });

  const effectiveEmail =
    defaultEmail || (isAuthenticated && user ? user.email : "");

  return (
    <>
      {children && (
        <span
          onClick={() => open()}
          role={"button"}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") open();
          }}
          style={{ display: "inline-flex", cursor: "pointer", width: "100%" }}
        >
          {children}
        </span>
      )}

      <ResetPasswordModalContent
        modalKey={modalKey}
        isOpen={isOpen}
        open={open}
        close={close}
        defaultEmail={effectiveEmail}
      />
    </>
  );
};

export const ResetPasswordModal = (props: ResetPasswordModalProps) => {
  const {
    modalKey: customModalKey = "reset-password-modal",
    defaultEmail = "",
    isOpen: controlledIsOpen,
    onClose,
  } = props;

  const { modalKey, isOpen, open, close } = usePopDisclosure({
    modalKey: customModalKey,
  });

  const handleClose = () => {
    close();
    onClose?.();
  };

  const isModalOpen =
    controlledIsOpen !== undefined ? controlledIsOpen : isOpen;

  return (
    <ResetPasswordModalContent
      modalKey={modalKey}
      isOpen={isModalOpen}
      open={open}
      close={handleClose}
      defaultEmail={defaultEmail}
    />
  );
};

export const ResetMethodRadioItem = (props: ResetMethodRadioItemProps) => {
  const {
    isSelected,
    onSelect,
    title,
    description,
    badge,
    icon,
    colorPalette = "blue",
  } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  return (
    <Box
      onClick={onSelect}
      p={4}
      borderWidth={"1px"}
      borderColor={isSelected ? `${colorPalette}.solid` : "border.subtle"}
      rounded={radii.component}
      transition={"all 0.15s ease"}
      cursor={"pointer"}
      textAlign={"start"}
      _hover={{ borderColor: `${colorPalette}.fg` }}
    >
      <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
        <HStack gap={3} align={"start"}>
          <AppIcon
            icon={icon}
            size={"sm"}
            color={`${colorPalette}.fg`}
            mt={1}
          />

          <VStack align={"start"} gap={1}>
            <HStack gap={2} align={"center"}>
              <P fontWeight={"semibold"}>{title}</P>

              {badge && (
                <Badge size={"sm"} colorPalette={colorPalette}>
                  {badge}
                </Badge>
              )}
            </HStack>

            <P fontSize={"sm"} color={"fg.muted"}>
              {description}
            </P>
          </VStack>
        </HStack>

        <RadioIndicator checked={isSelected} />
      </HStack>
    </Box>
  );
};

const ResetPasswordModalContent = (props: ResetPasswordModalContentProps) => {
  const { modalKey, isOpen, open, close, defaultEmail } = props;

  // Global State for Modal navigation
  const [selectedMethod, setSelectedMethod] = useState<ResetMethod | null>(
    null,
  );
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleCloseModal = () => {
    close();
    setTimeout(() => {
      setSelectedMethod(null);
      setIsSuccess(false);
    }, 200);
  };

  return (
    <Modal.Root
      modalKey={modalKey}
      opened={isOpen}
      open={open}
      close={handleCloseModal}
      size={"sm"}
    >
      <Modal.Content>
        <Modal.Header>
          <Modal.CloseButton />
          <Modal.Title textAlign={"center"}>
            {t["auth.reset_password.title"]()}
          </Modal.Title>
        </Modal.Header>

        {isSuccess ? (
          <>
            <Modal.Body p={4}>
              <VStack gap={4} align={"stretch"} py={3}>
                <FocusAlertView
                  variant={"success"}
                  title={t["auth.reset_password.success_title"]()}
                  description={t["auth.reset_password.success_description"]()}
                />
              </VStack>
            </Modal.Body>

            <Modal.Footer>
              <Button primary={true} w={"full"} onClick={handleCloseModal}>
                {t["auth.reset_password.done"]()}
              </Button>
            </Modal.Footer>
          </>
        ) : selectedMethod === null ? (
          <ResetPasswordMethodSelector
            onSelectMethod={(method: ResetMethod) => setSelectedMethod(method)}
          />
        ) : selectedMethod === "email" ? (
          <EmailResetPasswordFlow
            defaultEmail={defaultEmail}
            onBackToMethod={() => setSelectedMethod(null)}
            onSuccess={() => setIsSuccess(true)}
          />
        ) : (
          <TotpResetPasswordFlow
            defaultEmail={defaultEmail}
            onBackToMethod={() => setSelectedMethod(null)}
            onSuccess={() => setIsSuccess(true)}
          />
        )}
      </Modal.Content>
    </Modal.Root>
  );
};

const ResetPasswordMethodSelector = ({
  onSelectMethod,
}: ResetPasswordMethodSelectorProps) => {
  const methodForm = useForm<ResetPasswordMethodFormValues>({
    resolver: zodResolver(createResetPasswordMethodSchema()),
    defaultValues: {
      method: "totp",
    },
  });

  return (
    <VStack
      as={"form"}
      onSubmit={(e) => {
        e.stopPropagation();
        methodForm.handleSubmit((values) => onSelectMethod(values.method))(e);
      }}
      gap={0}
      align={"stretch"}
    >
      <Modal.Body p={4}>
        <Fieldset>
          <Controller
            name={"method"}
            control={methodForm.control}
            render={({ field }) => (
              <VStack gap={2} align={"stretch"} w={"full"}>
                <ResetMethodRadioItem
                  method={"totp"}
                  isSelected={field.value === "totp"}
                  onSelect={() => field.onChange("totp")}
                  title={t["auth.reset_password.method_totp_title"]()}
                  description={t[
                    "auth.reset_password.method_totp_description"
                  ]()}
                  badge={t["auth.reset_password.method_instant_badge"]()}
                  icon={DeviceMobileIcon}
                />

                <ResetMethodRadioItem
                  method={"email"}
                  isSelected={field.value === "email"}
                  onSelect={() => field.onChange("email")}
                  title={t["auth.reset_password.method_email_title"]()}
                  description={t[
                    "auth.reset_password.method_email_description"
                  ]()}
                  icon={EnvelopeIcon}
                />
              </VStack>
            )}
          />
        </Fieldset>
      </Modal.Body>

      <Modal.Footer>
        <Button primary={true} type={"submit"} w={"full"}>
          {t["auth.reset_password.continue"]()}
          <AppIcon icon={ArrowRightIcon} />
        </Button>
      </Modal.Footer>
    </VStack>
  );
};

const EmailResetPasswordFlow = ({
  defaultEmail,
  onBackToMethod,
  onSuccess,
}: EmailResetPasswordFlowProps) => {
  const { user, isAuthenticated } = useAuthSession();
  const isUserLoggedIn = Boolean(isAuthenticated && user);
  const initialEmail = isUserLoggedIn
    ? (user?.email ?? defaultEmail)
    : defaultEmail;

  // Step state within Email Flow
  const [subStep, setSubStep] = useState<"request" | "otp" | "password">(
    "request",
  );
  const [email, setEmail] = useState<string>(initialEmail);
  const [resetToken, setResetToken] = useState<string>("");

  // Mutations
  const requestMutation = useResetPasswordRequestMutation();
  const verifyOtpMutation = useResetPasswordVerifyOtpMutation();
  const confirmMutation = useResetPasswordConfirmMutation();

  // Forms
  const requestForm = useForm<ResetPasswordRequestFormValues>({
    resolver: zodResolver(createResetPasswordRequestSchema()),
    defaultValues: {
      email: initialEmail,
    },
  });

  const otpForm = useForm<ResetPasswordOtpFormValues>({
    resolver: zodResolver(createResetPasswordOtpSchema()),
    defaultValues: {
      resetToken: "",
    },
  });

  const newPasswordForm = useForm<ResetPasswordNewPasswordFormValues>({
    resolver: zodResolver(createResetPasswordNewPasswordSchema()),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Step 1: Request OTP
  const handleRequestSubmit = (values: ResetPasswordRequestFormValues) => {
    const finalEmail = isUserLoggedIn
      ? (user?.email ?? values.email)
      : values.email;
    setEmail(finalEmail);
    requestMutation.mutate(
      { email: finalEmail },
      {
        onSuccess: (data) => {
          if (data.resetToken) {
            otpForm.setValue("resetToken", data.resetToken, {
              shouldValidate: true,
            });
          } else {
            otpForm.setValue("resetToken", "");
          }
          setSubStep("otp");
        },
      },
    );
  };

  const handleResendOtp = () => {
    requestMutation.mutate(
      { email },
      {
        onSuccess: (data) => {
          if (data.resetToken) {
            otpForm.setValue("resetToken", data.resetToken, {
              shouldValidate: true,
            });
          }
        },
      },
    );
  };

  // Step 2: Verify OTP
  const handleOtpSubmit = (values: ResetPasswordOtpFormValues) => {
    const code = values.resetToken || otpForm.getValues("resetToken");
    if (!code || code.length !== 6) {
      otpForm.setError("resetToken", { message: "Kode OTP harus 6 digit" });
      return;
    }
    verifyOtpMutation.mutate(
      {
        email,
        resetToken: code,
      },
      {
        onSuccess: (data) => {
          setResetToken(data.resetToken || code);
          setSubStep("password");
        },
      },
    );
  };

  // Step 3: Confirm New Password
  const handlePasswordSubmit = (values: ResetPasswordNewPasswordFormValues) => {
    confirmMutation.mutate(
      {
        email,
        resetToken: resetToken || otpForm.getValues("resetToken"),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      },
      {
        onSuccess: () => {
          onSuccess();
        },
      },
    );
  };

  if (subStep === "request") {
    return (
      <VStack
        as={"form"}
        onSubmit={(e) => {
          e.stopPropagation();
          requestForm.handleSubmit(handleRequestSubmit)(e);
        }}
        gap={0}
        align={"stretch"}
      >
        <Modal.Body p={4}>
          <VStack gap={4} align={"stretch"}>
            <Alert.Root
              status={"info"}
              colorPalette={"blue"}
              variant={"subtle"}
            >
              <AppIcon icon={InfoIcon} />
              <Alert.Description fontSize={"xs"}>
                {isUserLoggedIn
                  ? t["auth.reset_password.email_locked_info"]()
                  : t["auth.reset_password.email_enter_info"]()}
              </Alert.Description>
            </Alert.Root>

            <Fieldset>
              <Field
                label={t["auth.reset_password.email_label"]()}
                invalid={Boolean(requestForm.formState.errors.email)}
                errorText={requestForm.formState.errors.email?.message}
                helperText={
                  isUserLoggedIn ? (
                    <HStack gap={1} align={"center"} color={"fg.muted"}>
                      <AppIcon icon={LockIcon} size={"xs"} />
                      <P fontSize={"xs"}>
                        {t["auth.reset_password.email_locked_hint"]()}
                      </P>
                    </HStack>
                  ) : undefined
                }
              >
                <Input
                  autoFocus={!isUserLoggedIn}
                  startElement={
                    <AppIcon icon={EnvelopeIcon} color={"fg.subtle"} />
                  }
                  placeholder={"contoh@email.com"}
                  readOnly={isUserLoggedIn}
                  bg={isUserLoggedIn ? "bg.subtle" : undefined}
                  cursor={isUserLoggedIn ? "not-allowed" : undefined}
                  tabIndex={isUserLoggedIn ? -1 : undefined}
                  {...requestForm.register("email")}
                />
              </Field>
            </Fieldset>
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <VStack gap={2} align={"stretch"} w={"full"}>
            <Button
              primary={true}
              type={"submit"}
              w={"full"}
              loading={requestMutation.isPending}
            >
              <AppIcon icon={KeyIcon} />
              {t["auth.reset_password.send_otp"]()}
            </Button>

            <Button onClick={onBackToMethod}>
              <AppIcon icon={ArrowLeftIcon} />
              {t["auth.reset_password.change_method"]()}
            </Button>
          </VStack>
        </Modal.Footer>
      </VStack>
    );
  }

  if (subStep === "otp") {
    return (
      <VStack
        as={"form"}
        onSubmit={(e) => {
          e.stopPropagation();
          otpForm.handleSubmit(handleOtpSubmit)(e);
        }}
        gap={0}
        align={"stretch"}
      >
        <Modal.Body p={4}>
          <VStack gap={4} align={"stretch"}>
            <Alert.Root
              status={"info"}
              colorPalette={"purple"}
              variant={"subtle"}
            >
              <AppIcon icon={InfoIcon} />
              <Alert.Description fontSize={"xs"}>
                {t["auth.reset_password.otp_sent_info"]({ email })}
              </Alert.Description>
            </Alert.Root>

            <Fieldset>
              <Field
                label={t["auth.reset_password.otp_label"]()}
                invalid={Boolean(otpForm.formState.errors.resetToken)}
                errorText={otpForm.formState.errors.resetToken?.message}
              >
                <VStack align={"center"} w={"full"} py={2}>
                  <PinInput
                    count={6}
                    otp={true}
                    autoFocus={true}
                    onValueChange={(details) => {
                      otpForm.setValue("resetToken", details.value.join(""));
                    }}
                    onValueComplete={(details) => {
                      const code = details.value.join("");
                      otpForm.setValue("resetToken", code, {
                        shouldValidate: true,
                      });
                      otpForm.handleSubmit(handleOtpSubmit)();
                    }}
                  />
                </VStack>
              </Field>
            </Fieldset>

            <HStack justify={"space-between"} align={"center"} mt={2}>
              <Button
                variant={"ghost"}
                size={"xs"}
                type={"button"}
                onClick={() => setSubStep("request")}
              >
                <AppIcon icon={ArrowLeftIcon} />
                {isUserLoggedIn
                  ? t["action.back"]()
                  : t["auth.reset_password.change_email"]()}
              </Button>

              <Button
                variant={"ghost"}
                size={"xs"}
                type={"button"}
                onClick={handleResendOtp}
                loading={requestMutation.isPending}
              >
                <AppIcon icon={ArrowCounterClockwiseIcon} />
                {t["auth.reset_password.resend_otp"]()}
              </Button>
            </HStack>
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <Button
            primary={true}
            type={"submit"}
            w={"full"}
            loading={verifyOtpMutation.isPending}
          >
            <AppIcon icon={ShieldCheckIcon} />
            {t["auth.reset_password.verify_otp"]()}
          </Button>
        </Modal.Footer>
      </VStack>
    );
  }

  return (
    <VStack
      as={"form"}
      onSubmit={(e) => {
        e.stopPropagation();
        newPasswordForm.handleSubmit(handlePasswordSubmit)(e);
      }}
      gap={0}
      align={"stretch"}
    >
      <Modal.Body p={4}>
        <VStack gap={4} align={"stretch"}>
          <Alert.Root
            status={"success"}
            colorPalette={"green"}
            variant={"subtle"}
          >
            <AppIcon icon={CheckCircleIcon} />
            <Alert.Description fontSize={"xs"}>
              {t["auth.reset_password.otp_verified_info"]()}
            </Alert.Description>
          </Alert.Root>

          <Fieldset>
            <Field
              label={t["auth.reset_password.new_password_label"]()}
              invalid={Boolean(newPasswordForm.formState.errors.newPassword)}
              errorText={newPasswordForm.formState.errors.newPassword?.message}
            >
              <PasswordInput
                autoFocus={true}
                startElement={<AppIcon icon={LockIcon} color={"fg.subtle"} />}
                placeholder={t[
                  "auth.reset_password.new_password_placeholder"
                ]()}
                withPasswordStrength={true}
                {...newPasswordForm.register("newPassword")}
              />
            </Field>

            <Field
              label={t["auth.reset_password.confirm_password_label"]()}
              invalid={Boolean(
                newPasswordForm.formState.errors.confirmPassword,
              )}
              errorText={
                newPasswordForm.formState.errors.confirmPassword?.message
              }
            >
              <PasswordInput
                startElement={<AppIcon icon={LockIcon} color={"fg.subtle"} />}
                placeholder={t[
                  "auth.reset_password.confirm_password_placeholder"
                ]()}
                {...newPasswordForm.register("confirmPassword")}
              />
            </Field>
          </Fieldset>

          <HStack justify={"start"} align={"center"} mt={2}>
            <Button
              variant={"ghost"}
              size={"xs"}
              type={"button"}
              onClick={() => setSubStep("otp")}
            >
              <AppIcon icon={ArrowLeftIcon} />
              {t["auth.reset_password.back_to_verify"]()}
            </Button>
          </HStack>
        </VStack>
      </Modal.Body>

      <Modal.Footer>
        <Button
          primary={true}
          type={"submit"}
          w={"full"}
          loading={confirmMutation.isPending}
        >
          {t["auth.reset_password.save_new_password"]()}
        </Button>
      </Modal.Footer>
    </VStack>
  );
};

const TotpResetPasswordFlow = ({
  defaultEmail,
  onBackToMethod,
  onSuccess,
}: TotpResetPasswordFlowProps) => {
  const { user, isAuthenticated } = useAuthSession();
  const isUserLoggedIn = Boolean(isAuthenticated && user);
  const initialEmail = isUserLoggedIn
    ? (user?.email ?? defaultEmail)
    : defaultEmail;

  // Step state within TOTP Flow: need email & totpCode before new password
  const [subStep, setSubStep] = useState<"totp" | "password">("totp");
  const [email, setEmail] = useState<string>(initialEmail);
  const [verifiedToken, setVerifiedToken] = useState<string>("");

  // Mutations
  const verifyTotpMutation = useResetPasswordVerifyTotpMutation();
  const confirmMutation = useResetPasswordConfirmMutation();

  // Forms
  const totpForm = useForm<{ email: string; totpCode: string }>({
    defaultValues: {
      email: initialEmail,
      totpCode: "",
    },
  });

  const newPasswordForm = useForm<ResetPasswordNewPasswordFormValues>({
    resolver: zodResolver(createResetPasswordNewPasswordSchema()),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Step 1: Submit TOTP Code
  const handleTotpSubmit = (values: { email: string; totpCode: string }) => {
    const finalEmail = isUserLoggedIn
      ? (user?.email ?? values.email)
      : values.email || totpForm.getValues("email");
    if (!finalEmail) {
      totpForm.setError("email", { message: "Email wajib diisi" });
      return;
    }
    const code = values.totpCode || totpForm.getValues("totpCode");
    if (!code || code.length !== 6) {
      totpForm.setError("totpCode", { message: "Kode TOTP harus 6 digit" });
      return;
    }

    setEmail(finalEmail);
    verifyTotpMutation.mutate(
      {
        email: finalEmail,
        totpCode: code,
      },
      {
        onSuccess: (data) => {
          setVerifiedToken(data.resetToken || code);
          setSubStep("password");
        },
      },
    );
  };

  // Step 2: Confirm New Password
  const handlePasswordSubmit = (values: ResetPasswordNewPasswordFormValues) => {
    confirmMutation.mutate(
      {
        email,
        resetToken: verifiedToken || totpForm.getValues("totpCode"),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      },
      {
        onSuccess: () => {
          onSuccess();
        },
      },
    );
  };

  if (subStep === "totp") {
    return (
      <VStack
        as={"form"}
        onSubmit={(e) => {
          e.stopPropagation();
          totpForm.handleSubmit(handleTotpSubmit)(e);
        }}
        gap={0}
        align={"stretch"}
      >
        <Modal.Body p={4}>
          <VStack gap={4} align={"stretch"}>
            <Alert.Root
              status={"info"}
              colorPalette={"blue"}
              variant={"subtle"}
            >
              <AppIcon icon={DeviceMobileIcon} />
              <Alert.Description fontSize={"xs"}>
                {t["auth.reset_password.totp_info"]()}
              </Alert.Description>
            </Alert.Root>

            <Fieldset>
              <Field
                label={t["auth.reset_password.account_email_label"]()}
                invalid={Boolean(totpForm.formState.errors.email)}
                errorText={totpForm.formState.errors.email?.message}
                helperText={
                  isUserLoggedIn ? (
                    <HStack gap={1} align={"center"} color={"fg.muted"}>
                      <AppIcon icon={LockIcon} size={"xs"} />
                      <P fontSize={"xs"}>
                        {t["auth.reset_password.email_locked_hint"]()}
                      </P>
                    </HStack>
                  ) : undefined
                }
              >
                <Input
                  autoFocus={!isUserLoggedIn}
                  startElement={
                    <AppIcon icon={EnvelopeIcon} color={"fg.subtle"} />
                  }
                  placeholder={"pegawai@atrbpn.go.id"}
                  readOnly={isUserLoggedIn}
                  bg={isUserLoggedIn ? "bg.subtle" : undefined}
                  cursor={isUserLoggedIn ? "not-allowed" : undefined}
                  tabIndex={isUserLoggedIn ? -1 : undefined}
                  {...totpForm.register("email", {
                    required: "Email wajib diisi",
                  })}
                />
              </Field>

              <Field
                label={t["auth.reset_password.totp_label"]()}
                invalid={Boolean(totpForm.formState.errors.totpCode)}
                errorText={totpForm.formState.errors.totpCode?.message}
              >
                <VStack align={"center"} w={"full"} py={2}>
                  <PinInput
                    count={6}
                    otp={true}
                    autoFocus={isUserLoggedIn}
                    onValueChange={(details) => {
                      totpForm.setValue("totpCode", details.value.join(""));
                    }}
                    onValueComplete={(details) => {
                      const code = details.value.join("");
                      totpForm.setValue("totpCode", code, {
                        shouldValidate: true,
                      });
                      totpForm.handleSubmit(handleTotpSubmit)();
                    }}
                  />
                </VStack>
              </Field>
            </Fieldset>
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <VStack gap={2} align={"stretch"} w={"full"}>
            <Button
              primary={true}
              type={"submit"}
              w={"full"}
              loading={verifyTotpMutation.isPending}
            >
              <AppIcon icon={ShieldCheckIcon} />
              {t["auth.reset_password.verify_totp"]()}
            </Button>

            <Button onClick={onBackToMethod}>
              <AppIcon icon={ArrowLeftIcon} />
              {t["auth.reset_password.change_method"]()}
            </Button>
          </VStack>
        </Modal.Footer>
      </VStack>
    );
  }

  return (
    <VStack
      as={"form"}
      onSubmit={(e) => {
        e.stopPropagation();
        newPasswordForm.handleSubmit(handlePasswordSubmit)(e);
      }}
      gap={0}
      align={"stretch"}
    >
      <Modal.Body p={4}>
        <VStack gap={4} align={"stretch"}>
          <Alert.Root
            status={"success"}
            colorPalette={"green"}
            variant={"subtle"}
          >
            <AppIcon icon={CheckCircleIcon} />
            <Alert.Description fontSize={"xs"}>
              {t["auth.reset_password.totp_verified_info"]()}
            </Alert.Description>
          </Alert.Root>

          <Fieldset>
            <Field
              label={t["auth.reset_password.new_password_label"]()}
              invalid={Boolean(newPasswordForm.formState.errors.newPassword)}
              errorText={newPasswordForm.formState.errors.newPassword?.message}
            >
              <PasswordInput
                autoFocus={true}
                startElement={<AppIcon icon={LockIcon} color={"fg.subtle"} />}
                placeholder={t[
                  "auth.reset_password.new_password_placeholder"
                ]()}
                withPasswordStrength={true}
                {...newPasswordForm.register("newPassword")}
              />
            </Field>

            <Field
              label={t["auth.reset_password.confirm_password_label"]()}
              invalid={Boolean(
                newPasswordForm.formState.errors.confirmPassword,
              )}
              errorText={
                newPasswordForm.formState.errors.confirmPassword?.message
              }
            >
              <PasswordInput
                startElement={<AppIcon icon={LockIcon} color={"fg.subtle"} />}
                placeholder={t[
                  "auth.reset_password.confirm_password_placeholder"
                ]()}
                {...newPasswordForm.register("confirmPassword")}
              />
            </Field>
          </Fieldset>
        </VStack>
      </Modal.Body>

      <Modal.Footer>
        <VStack gap={2} align={"stretch"} w={"full"}>
          <Button
            primary={true}
            type={"submit"}
            w={"full"}
            loading={confirmMutation.isPending}
          >
            {t["auth.reset_password.save_new_password"]()}
          </Button>

          <Button onClick={() => setSubStep("totp")}>
            <AppIcon icon={ArrowLeftIcon} />
            {t["auth.reset_password.back_to_verify"]()}
          </Button>
        </VStack>
      </Modal.Footer>
    </VStack>
  );
};
