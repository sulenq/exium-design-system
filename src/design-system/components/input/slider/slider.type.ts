// src/design-system/components/input/slider/slider.type.ts

import { Slider as ChakraSlider } from "@chakra-ui/react";
import type { ReactNode } from "react";

export type SliderProps = ChakraSlider.RootProps & {
  label?: ReactNode;
  showValue?: boolean;
  marks?: Array<number | { value: number; label: ReactNode }>;
  onHold?: (isActive: boolean) => void;
  bouncy?: boolean;
  thickness?: "thin" | "normal";
};
