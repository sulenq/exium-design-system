// src/design-system/components/input/star-rating/star-rating.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import type { StarRatingProps } from "@/design-system/components/input/star-rating/star-rating.type";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { t } from "@/shared/libs/i18n";
import { StarIcon } from "@phosphor-icons/react";
import { useState } from "react";

const STAR_RATING_SIZES = {
  sm: 4,
  md: 5,
  lg: 6,
} as const;

export const StarRating = (props: StarRatingProps) => {
  // Props
  const {
    value = 0,
    onChange,
    max = 5,
    allowHalf = false,
    readOnly = false,
    disabled = false,
    size = "md",
    colorPalette = "yellow",
    ...restProps
  } = props;

  // States
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  // Derived Values
  const activeValue = hoverValue ?? value;
  const isInteractive = !readOnly && !disabled;
  const iconBoxSize = STAR_RATING_SIZES[size];

  // Handlers
  const resolveStarValue = (
    e: React.MouseEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!allowHalf) return index + 1;
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    return isLeftHalf ? index + 0.5 : index + 1;
  };

  return (
    <HStack
      gap={1}
      align={"center"}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={t["star_rating.aria_label"]({
        value: String(value),
        max: String(max),
      })}
      opacity={disabled ? 0.5 : 1}
      onMouseLeave={() => setHoverValue(null)}
      {...restProps}
    >
      {Array.from({ length: max }, (_, index) => {
        const starNumber = index + 1;
        const isFull = activeValue >= starNumber;
        const isHalf = !isFull && allowHalf && activeValue >= starNumber - 0.5;

        return (
          <Box
            key={starNumber}
            as={"button"}
            pos={"relative"}
            display={"inline-flex"}
            alignItems={"center"}
            justifyContent={"center"}
            p={0.5}
            bg={"transparent"}
            border={"none"}
            cursor={isInteractive ? "pointer" : "default"}
            onMouseMove={(e) => {
              if (!isInteractive) return;
              setHoverValue(
                resolveStarValue(
                  e as unknown as React.MouseEvent<HTMLButtonElement>,
                  index,
                ),
              );
            }}
            onClick={(e) => {
              if (!isInteractive) return;
              onChange?.(
                resolveStarValue(
                  e as unknown as React.MouseEvent<HTMLButtonElement>,
                  index,
                ),
              );
            }}
          >
            <Box
              pos={"relative"}
              display={"inline-flex"}
              w={iconBoxSize}
              h={iconBoxSize}
            >
              <AppIcon
                icon={StarIcon}
                boxSize={iconBoxSize}
                color={"fg.subtle"}
              />

              {(isFull || isHalf) && (
                <Box
                  pos={"absolute"}
                  top={0}
                  left={0}
                  bottom={0}
                  overflow={"hidden"}
                  w={isHalf ? "50%" : "100%"}
                  display={"inline-flex"}
                >
                  <AppIcon
                    icon={StarIcon}
                    weight={"fill"}
                    boxSize={iconBoxSize}
                    color={`${colorPalette}.400`}
                  />
                </Box>
              )}
            </Box>
          </Box>
        );
      })}
    </HStack>
  );
};
