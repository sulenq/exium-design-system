// src/design-system/components/media/qr-code/qr-code.tsx

import { Button } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import type {
  QrCodeProps,
  QrCodeSize,
} from "@/design-system/components/media/qr-code/qr-code.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { DownloadSimpleIcon as DownloadIcon } from "@phosphor-icons/react";
import { useId, useMemo, useRef } from "react";
import { encode } from "uqr";

const QR_SIZE_PX: Record<QrCodeSize, number> = {
  "2xs": 64,
  xs: 96,
  sm: 128,
  md: 160,
  lg: 200,
  xl: 240,
  "2xl": 280,
};

/** Deterministic pseudo-random check for decorative outer-ring modules. */
function isDecorativeDot(x: number, y: number): boolean {
  const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return hash - Math.floor(hash) > 0.48;
}

export const QrCode = (props: QrCodeProps) => {
  // Props
  const {
    value,
    size = "md",
    variant = "square",
    shape = "square",
    colorPalette,
    color,
    errorCorrection,
    overlay,
    overlayProps,
    label,
    downloadable = false,
    downloadFileName = "qr-code.png",
    ...restProps
  } = props;

  // Refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gradId = useId();

  // Stores
  const themeColorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values
  const hasOverlay = Boolean(overlay);
  const resolvedErrorCorrection = errorCorrection ?? (hasOverlay ? "H" : "M");
  const resolvedLabel = label ?? t["common.qr_code"]();
  const pxSize = QR_SIZE_PX[size];
  const resolvedColorPalette = colorPalette ?? themeColorPalette;
  const resolvedColor = color ?? (colorPalette ? `${colorPalette}.fg` : "fg");

  const qr = useMemo(
    () =>
      encode(value || " ", {
        ecc: resolvedErrorCorrection,
        border: 0,
      }),
    [value, resolvedErrorCorrection],
  );

  const moduleCount = qr.size;
  const isCircleVariant = variant === "circle";
  const gridSize = isCircleVariant
    ? Math.ceil(moduleCount * Math.SQRT2) + 2
    : moduleCount;
  const offset = isCircleVariant ? Math.floor((gridSize - moduleCount) / 2) : 0;

  // Handlers
  const handleDownload = () => {
    const svg = svgRef.current;
    if (!svg) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svg);
    const svgBlob = new Blob([svgString], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = 2;
      const padding = 24;
      canvas.width = (pxSize + padding * 2) * scale;
      canvas.height = (pxSize + padding * 2) * scale;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(
          img,
          padding * scale,
          padding * scale,
          pxSize * scale,
          pxSize * scale,
        );
        const pngUrl = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = downloadFileName;
        link.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const renderModule = (gx: number, gy: number, key: string) => {
    const fill = `url(#${gradId})`;
    if (shape === "circle") {
      return (
        <circle key={key} cx={gx + 0.5} cy={gy + 0.5} r={0.42} fill={fill} />
      );
    }
    return <rect key={key} x={gx} y={gy} width={1} height={1} fill={fill} />;
  };

  return (
    <VStack align={"center"} w={"fit-content"} gap={3} {...restProps}>
      <Box
        role={"img"}
        aria-label={resolvedLabel}
        position={"relative"}
        overflow={"hidden"}
        color={resolvedColor}
        p={isCircleVariant ? 0 : 3}
        rounded={isCircleVariant ? "full" : radii.component}
        w={"fit-content"}
        h={"fit-content"}
      >
        <svg
          ref={svgRef}
          width={pxSize}
          height={pxSize}
          viewBox={`0 0 ${gridSize} ${gridSize}`}
          xmlns={"http://www.w3.org/2000/svg"}
          shapeRendering={
            shape === "square" ? "crispEdges" : "geometricPrecision"
          }
          style={{ display: "block", position: "relative", zIndex: 1 }}
        >
          <defs>
            <radialGradient
              id={gradId}
              gradientUnits={"userSpaceOnUse"}
              cx={gridSize / 2}
              cy={gridSize}
              r={gridSize * 0.85}
            >
              <stop
                offset={"0%"}
                stopColor={`color-mix(in srgb, var(--chakra-colors-${resolvedColorPalette}-solid) 80%, white)`}
              />
              <stop
                offset={"75%"}
                stopColor={`var(--chakra-colors-${resolvedColorPalette}-solid)`}
              />
            </radialGradient>
          </defs>
          {/* Decorative outer ring modules for circle variant */}
          {isCircleVariant &&
            Array.from({ length: gridSize }, (_, gy) =>
              Array.from({ length: gridSize }, (_, gx) => {
                // Skip the inner QR matrix + 1-module quiet zone
                const inQuietBox =
                  gx >= offset - 1 &&
                  gx < offset + moduleCount + 1 &&
                  gy >= offset - 1 &&
                  gy < offset + moduleCount + 1;
                if (inQuietBox) return null;

                const dx = gx + 0.5 - gridSize / 2;
                const dy = gy + 0.5 - gridSize / 2;
                if (dx * dx + dy * dy > (gridSize / 2) * (gridSize / 2)) {
                  return null;
                }
                if (!isDecorativeDot(gx, gy)) return null;
                return renderModule(gx, gy, `dec-${gx}-${gy}`);
              }),
            )}

          {/* Real QR matrix modules (never clipped) */}
          {qr.data.map((row, y) =>
            row.map((cell, x) => {
              if (!cell) return null;
              if (isCircleVariant || shape === "circle") {
                const inTopLeft = x < 7 && y < 7;
                const inTopRight = x >= moduleCount - 7 && y < 7;
                const inBottomLeft = x < 7 && y >= moduleCount - 7;
                if (inTopLeft || inTopRight || inBottomLeft) return null;
              }
              return renderModule(x + offset, y + offset, `qr-${x}-${y}`);
            }),
          )}

          {/* Solid finder patterns for square variant with circle dots */}
          {!isCircleVariant &&
            shape === "circle" &&
            [
              { x: offset, y: offset },
              { x: offset + moduleCount - 7, y: offset },
              { x: offset, y: offset + moduleCount - 7 },
            ].map(({ x, y }, idx) => (
              <g key={`finder-sq-${idx}`}>
                <rect
                  x={x + 0.5}
                  y={y + 0.5}
                  width={6}
                  height={6}
                  rx={1.2}
                  fill={"none"}
                  stroke={`url(#${gradId})`}
                  strokeWidth={1}
                />
                <rect
                  x={x + 2}
                  y={y + 2}
                  width={3}
                  height={3}
                  rx={0.6}
                  fill={`url(#${gradId})`}
                />
              </g>
            ))}

          {/* Circular finder patterns for circle variant */}
          {isCircleVariant &&
            [
              { cx: offset + 3.5, cy: offset + 3.5 },
              { cx: offset + moduleCount - 3.5, cy: offset + 3.5 },
              { cx: offset + 3.5, cy: offset + moduleCount - 3.5 },
            ].map(({ cx, cy }, idx) => (
              <g key={`finder-${idx}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={3}
                  fill={"none"}
                  stroke={`url(#${gradId})`}
                  strokeWidth={1}
                />
                <circle cx={cx} cy={cy} r={1.5} fill={`url(#${gradId})`} />
              </g>
            ))}
        </svg>

        {hasOverlay && (
          <Center
            position={"absolute"}
            inset={0}
            pointerEvents={"none"}
            zIndex={2}
          >
            <Box
              bg={"bg.body"}
              p={2}
              w={"fit"}
              h={"fit"}
              rounded={isCircleVariant ? "full" : "full"}
              {...overlayProps}
            >
              {overlay}
            </Box>
          </Center>
        )}
      </Box>

      {downloadable && (
        <Button variant={"outline"} onClick={handleDownload}>
          <AppIcon icon={DownloadIcon} />
          {t["common.download"]()}
        </Button>
      )}
    </VStack>
  );
};
