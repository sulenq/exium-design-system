// src/design-system/components/input/slider/slider.tsx

import type { SliderProps } from "@/design-system/components/input/slider/slider.type";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { useBounceDrag } from "@/design-system/hooks/use-bounce-drag";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { tintLight } from "@/shared/utils/style/color";
import {
  Slider as ChakraSlider,
  useFieldContext,
  useFieldsetContext,
} from "@chakra-ui/react";
import { forwardRef } from "react";

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  function Slider(props, ref) {
    // Props
    const {
      label,
      showValue = false,
      marks,
      onHold,
      bouncy = true,
      thickness = "normal",
      ...restProps
    } = props;

    // Hooks
    const {
      ref: controlRef,
      isHolding,
      handlePointerDown,
      handlePointerUp,
    } = useBounceDrag<HTMLDivElement>({
      directions: {
        left: true,
        right: true,
        up: false,
        down: false,
      },
      maxOffset: 4,
      damping: 0.04,
      onHold,
    });

    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);
    const radii = useThemeStore((s) => s.theme.radii);

    // Contexts
    const fieldContext = useFieldContext();
    const fieldsetContext = useFieldsetContext();

    // Derived Values
    const hasMarks = marks && marks.length > 0;
    const isDisabled = Boolean(
      restProps.disabled || fieldContext?.disabled || fieldsetContext?.disabled,
    );

    return (
      <ChakraSlider.Root
        ref={ref}
        w={"full"}
        thumbAlignment={"contain"}
        colorPalette={colorPalette}
        {...restProps}
        {...(thickness === "thin" && {
          css: {
            ...(typeof restProps.css === "object" ? restProps.css : {}),
            "& [data-part='track']": {
              h: "4px",
              ...((restProps.css as Record<string, Record<string, unknown>>)?.[
                "& [data-part='track']"
              ] ?? {}),
            },
            "& [data-part='thumb']": {
              w: "12px",
              h: "12px",
              ...((restProps.css as Record<string, Record<string, unknown>>)?.[
                "& [data-part='thumb']"
              ] ?? {}),
            },
          },
        })}
        disabled={isDisabled}
      >
        {(label || showValue) && (
          <HStack justify={"space-between"} mb={1}>
            {label && <ChakraSlider.Label>{label}</ChakraSlider.Label>}

            {showValue && <ChakraSlider.ValueText />}
          </HStack>
        )}

        <ChakraSlider.Control
          ref={bouncy ? controlRef : undefined}
          // h={"20px"}
          data-active={bouncy && isHolding ? "" : undefined}
          cursor={"pointer"}
          transform={
            bouncy
              ? "translate(var(--bounce-x, 0px), var(--bounce-y, 0px)) scaleX(var(--bounce-scale-x, 1)) scaleY(var(--bounce-scale-y, 1))"
              : undefined
          }
          transition={
            isHolding
              ? "transform 80ms ease-out"
              : "transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1)"
          }
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <ChakraSlider.Track
            bg={"an1"}
            shadow={"none"}
            outline={isHolding ? "4px solid" : ""}
            outlineColor={"an1 !important"}
            transition={"150ms ease"}
            h={
              isHolding
                ? "calc(var(--slider-track-size) + 6px)"
                : "calc(var(--slider-track-size) + 2px)"
            }
            _vertical={{
              w: isHolding
                ? "calc(var(--slider-track-size) + 6px)"
                : "calc(var(--slider-track-size) + 2px)",
              h: "100%",
            }}
          >
            <ChakraSlider.Context>
              {(slider) => {
                const value = slider.getThumbPercent(0);
                const percent = value * 100;
                const thumbOffset = (0.5 - value) * 12;
                const rangeSize = `calc(${percent}% + ${thumbOffset}px + 4px) !important`;

                return (
                  <ChakraSlider.Range
                    w={rangeSize}
                    bg={`linear-gradient(to right, {colors.colorPalette.solid}, ${tintLight("{colors.colorPalette.solid}", 20)})`}
                    _vertical={{
                      w: undefined,
                      h: rangeSize,
                      bg: `linear-gradient(to top, {colors.colorPalette.solid}, ${tintLight("{colors.colorPalette.solid}", 20)})`,
                    }}
                    rounded={radii.component}
                  />
                );
              }}
            </ChakraSlider.Context>
          </ChakraSlider.Track>

          {!isDisabled && (
            <ChakraSlider.Thumb
              index={0}
              transition={
                "width 0.18s cubic-bezier(0.4, 0, 0.2, 1), height 0.18s cubic-bezier(0.4, 0, 0.2, 1)"
              }
              bg={"bg.body"}
              borderColor={`colorPalette.fg`}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          )}
        </ChakraSlider.Control>

        {hasMarks && (
          <ChakraSlider.MarkerGroup>
            {marks.map((mark) => {
              const val = typeof mark === "number" ? mark : mark.value;
              const labelNode =
                typeof mark === "number" ? String(mark) : mark.label;
              return (
                <ChakraSlider.Marker key={val} value={val}>
                  {labelNode}
                </ChakraSlider.Marker>
              );
            })}
          </ChakraSlider.MarkerGroup>
        )}
      </ChakraSlider.Root>
    );
  },
);
