// src/design-system/components/input/number-input/number-input.type.ts

import type { ComponentPropsWithRef, ReactNode } from "react";

import { NumberInput as ChakraNumberInput } from "@chakra-ui/react";
import type { ButtonProps } from "@/design-system/components/button/button/button.type";

export type NumberInputProps = NumberInputRootProps & {
  placeholder?: string;
  startElement?: ReactNode;
  endElement?: ReactNode;
  endElementPlacement?: "before-stepper" | "after-stepper";
  stepper?: boolean;
  inputProps?: NumberInputInputProps;
  onValueChange?: (details: { value: number; formattedValue: string }) => void;
  floatingLabel?: boolean;
  format?: boolean;
};

export type NumberInputPendingDecimal = {
  raw: string;
  numeric: number;
};

export type SteppedNumberInputProps = NumberInputRootProps & {
  placeholder?: string;
  size?: NumberInputRootProps["size"];
  hiddenInputProps?: NumberInputInputProps;
  onValueChange?: (details: { value: number; formattedValue: string }) => void;
  buttonVariant?: ButtonProps["variant"];
};

export type NumberInputHiddenSyncProps = {
  value: string;
  inputProps?: NumberInputInputProps;
};

type NumberInputRootProps = Omit<ChakraNumberInput.RootProps, "onValueChange">;

type NumberInputInputProps = ComponentPropsWithRef<"input">;
