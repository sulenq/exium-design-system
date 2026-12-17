// src/design-system/components/input/signature-pad/signature-pad.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import type {
  SignaturePadProps,
  SignatureStrokePoint,
} from "@/design-system/components/input/signature-pad/signature-pad.type";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { ArrowCounterClockwiseIcon as RotateCcwIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";

export const SignaturePad = (props: SignaturePadProps) => {
  // Props
  const {
    value,
    onChange,
    height = 180,
    strokeColor = "#171717",
    strokeWidth = 2.5,
    disabled = false,
    invalid = false,
    placeholder,
    ...restProps
  } = props;

  // Hooks
  const radii = useThemeStore((s) => s.theme.radii);

  // States
  const [strokes, setStrokes] = useState<SignatureStrokePoint[][]>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentStrokeRef = useRef<SignatureStrokePoint[]>([]);
  const strokesRef = useRef<SignatureStrokePoint[][]>([]);

  // Derived Values
  const isEmpty = strokes.length === 0 && !value;

  const redraw = useCallback(
    (nextStrokes: SignatureStrokePoint[][]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== width * dpr || canvas.height !== h * dpr) {
        canvas.width = width * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, h);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const stroke of nextStrokes) {
        if (stroke.length === 0) continue;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i += 1) {
          ctx.lineTo(stroke[i].x, stroke[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();
    },
    [strokeColor, strokeWidth],
  );

  // Effects
  useEffect(() => {
    redraw(strokes);
  }, [strokes, redraw]);

  // Handlers
  const emitChange = (nextStrokes: SignatureStrokePoint[][]) => {
    if (!onChange) return;
    const canvas = canvasRef.current;
    if (!canvas || nextStrokes.length === 0) {
      onChange(null, null);
      return;
    }
    const dataUrl = canvas.toDataURL("image/png");
    canvas.toBlob((blob) => {
      const file = blob
        ? new File([blob], `signature-${Date.now()}.png`, { type: "image/png" })
        : null;
      onChange(dataUrl, file);
    }, "image/png");
  };

  const getPoint = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ): SignatureStrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = getPoint(e);
    currentStrokeRef.current = [point];
    const next = [...strokesRef.current, currentStrokeRef.current];
    strokesRef.current = next;
    setIsDrawing(true);
    setStrokes(next);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || disabled) return;
    const point = getPoint(e);
    currentStrokeRef.current = [...currentStrokeRef.current, point];
    const next = [...strokesRef.current];
    next[next.length - 1] = currentStrokeRef.current;
    strokesRef.current = next;
    setStrokes(next);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    currentStrokeRef.current = [];
    redraw(strokesRef.current);
    emitChange(strokesRef.current);
  };

  const handleReset = () => {
    if (disabled) return;
    strokesRef.current = [];
    setStrokes([]);
    redraw([]);
    onChange?.(null, null);
  };

  return (
    <Box
      pos={"relative"}
      w={"full"}
      h={`${height}px`}
      bg={"white"}
      border={"1px solid"}
      borderColor={invalid ? "border.error" : "border.subtle"}
      rounded={radii.component}
      overflow={"hidden"}
      opacity={disabled ? 0.6 : 1}
      {...restProps}
    >
      {isEmpty && (
        <Box
          pos={"absolute"}
          inset={0}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
          pointerEvents={"none"}
        >
          <P fontSize={"sm"} color={"fg.subtle"}>
            {placeholder ?? t["signature_pad.placeholder"]()}
          </P>
        </Box>
      )}

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          touchAction: "none",
          cursor: disabled ? "not-allowed" : "crosshair",
        }}
      />

      {!disabled && strokes.length > 0 && (
        <HStack pos={"absolute"} top={2} right={2} gap={1}>
          <IconButton
            size={"xs"}
            variant={"glass"}
            aria-label={t["signature_pad.reset"]()}
            tooltip={t["signature_pad.reset"]()}
            onClick={handleReset}
          >
            <AppIcon icon={RotateCcwIcon} />
          </IconButton>
        </HStack>
      )}
    </Box>
  );
};
