// src/design-system/components/background/animated-background.tsx

"use client";

import type {
  AnimatedBlobBackgroundProps,
  AnimatedGlassPillarsBackgroundProps,
} from "@/design-system/components/background/animated-background.type";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { useThemeColorPalette } from "@/design-system/stores/theme-store";
import { resolveColorToken, tintLight } from "@/shared/utils/style/color";
import { useRef, useState } from "react";

export const AnimatedBlobBackground = (props: AnimatedBlobBackgroundProps) => {
  // Props
  const { animationDuration = 5000, ...restProps } = props;

  // Stores
  const colorPalette = useThemeColorPalette();

  // Derived Values
  const dur1 = animationDuration;
  const dur2 = Math.round(animationDuration * 1.4);
  const dur3 = Math.round(animationDuration * 0.8);

  return (
    <VStack
      h={"full"}
      w={"full"}
      bg={`${colorPalette}.700`}
      pos={"relative"}
      overflow={"clip"}
      {...restProps}
    >
      <VStack flex={1} pos={"relative"} w={"full"}>
        <Box
          w={"full"}
          h={"full"}
          aspectRatio={1}
          bg={`${colorPalette}.500`}
          borderRadius={"60% 40% 70% 30% / 50% 60% 40% 70%"}
          animation={`rotate360 ${dur1}ms linear infinite`}
          pos={"absolute"}
          bottom={"-20%"}
          right={"-20%"}
        />

        <Box
          w={"65%"}
          h={"65%"}
          aspectRatio={1}
          bg={`${colorPalette}.700`}
          borderRadius={"30% 70% 40% 60% / 60% 40% 70% 30%"}
          animation={`rotate360 ${dur2}ms linear infinite`}
          pos={"absolute"}
          bottom={"-30%"}
          left={"-20%"}
        />

        <Box
          w={"40%"}
          h={"40%"}
          aspectRatio={1}
          bg={`${colorPalette}.600`}
          borderRadius={"60% 40% 70% 30% / 100% 60% 40% 70%"}
          animation={`rotate360 ${dur3}ms linear infinite`}
          pos={"absolute"}
          top={"10%"}
          left={"-10%"}
        />
      </VStack>

      <Box
        w={"full"}
        h={"full"}
        backdropFilter={"blur(120px)"}
        pos={"absolute"}
        top={0}
        left={0}
      />
    </VStack>
  );
};

export const AnimatedGlassPillarsBackground = (
  props: AnimatedGlassPillarsBackgroundProps,
) => {
  // Props
  const { cursorX: controlledCursorX, pillarCount = 10, ...restProps } = props;

  // Stores
  const colorPalette = useThemeColorPalette();

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);

  // States
  const [internalCursorX, setInternalCursorX] = useState<number>(0.5);

  // Derived Values
  const activeCursorX = controlledCursorX ?? internalCursorX;

  // Handlers
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (controlledCursorX !== undefined) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    setInternalCursorX(Math.max(0, Math.min(1, x)));
  };

  return (
    <HStack
      ref={containerRef}
      w={"full"}
      h={"full"}
      onMouseMove={handleMouseMove}
      {...restProps}
    >
      {Array.from({ length: pillarCount }, (_, i) => {
        const pillarX = pillarCount > 1 ? i / (pillarCount - 1) : 0.5;
        const distance = Math.abs(pillarX - activeCursorX);
        const lightTintPercent = Math.round(distance * 55);
        const darkTintPercent = Math.round(distance * 30);
        const solidColor = resolveColorToken(`${colorPalette}.solid`);

        return (
          <Box
            key={i}
            flex={1}
            h={"full"}
            bg={tintLight(solidColor, lightTintPercent)}
            _dark={{
              bg: tintLight(solidColor, darkTintPercent),
              // borderColor: "whiteAlpha.100",
            }}
            backdropFilter={"blur(18px)"}
            borderX={"1px solid"}
            borderColor={"whiteAlpha.200"}
            shadow={"sm"}
            transition={"background-color 100ms ease-out"}
          />
        );
      })}
    </HStack>
  );
};
