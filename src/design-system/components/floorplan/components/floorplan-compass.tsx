// src/design-system/components/floorplan/components/floorplan-compass.tsx

import type { FloorplanCompassProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { Box } from "@/design-system/components/layout/box/box";
import { useRef, useState } from "react";

const normalizeDeg = (deg: number) => ((deg % 360) + 360) % 360;

export const FloorplanCompass = (props: FloorplanCompassProps) => {
  // Props
  const { northAngleDeg, cameraAzimuthDeg = 0, onNorthAngleChange } = props;

  // States
  const [isDragging, setIsDragging] = useState(false);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);

  // Derived Values
  const displayAngle = northAngleDeg + cameraAzimuthDeg;
  const normalizedNorth = Math.round(normalizeDeg(northAngleDeg));
  const isInteractive = Boolean(onNorthAngleChange);

  const updateAngleFromPointer = (
    clientX: number,
    clientY: number,
    altKey: boolean,
  ) => {
    if (!onNorthAngleChange || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Pointer angle clockwise from top (12 o'clock)
    const screenAngleDeg =
      (Math.atan2(clientX - cx, -(clientY - cy)) * 180) / Math.PI;
    const rawNorth = normalizeDeg(screenAngleDeg - cameraAzimuthDeg);
    const step = altKey ? 1 : 5;
    onNorthAngleChange(normalizeDeg(Math.round(rawNorth / step) * step));
  };

  return (
    <Box
      ref={containerRef}
      layerStyle={"glass"}
      rounded={"full"}
      w={10}
      h={10}
      p={1}
      display={"flex"}
      alignItems={"center"}
      justifyContent={"center"}
      userSelect={"none"}
      cursor={isInteractive ? (isDragging ? "grabbing" : "grab") : "default"}
      title={
        isInteractive
          ? `Utara: ${normalizedNorth}° (Seret untuk atur arah utara, double-click reset 0°)`
          : `Utara: ${normalizedNorth}°`
      }
      onPointerDown={(e) => {
        if (!isInteractive || e.button !== 0) return;
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDragging(true);
        updateAngleFromPointer(e.clientX, e.clientY, e.altKey);
      }}
      onPointerMove={(e) => {
        if (!isDragging) return;
        e.stopPropagation();
        updateAngleFromPointer(e.clientX, e.clientY, e.altKey);
      }}
      onPointerUp={(e) => {
        if (!isDragging) return;
        e.stopPropagation();
        setIsDragging(false);
      }}
      onDoubleClick={(e) => {
        if (!onNorthAngleChange) return;
        e.stopPropagation();
        onNorthAngleChange(0);
      }}
    >
      <svg
        viewBox={"0 0 32 32"}
        width={"100%"}
        height={"100%"}
        style={{
          transform: `rotate(${displayAngle}deg)`,
          transition: isDragging ? "none" : "transform 120ms ease-out",
          pointerEvents: "none",
        }}
      >
        {/* Minimal North & South needle */}
        <polygon points={"16,5 12.5,16 19.5,16"} fill={"#EF4444"} />
        <polygon
          points={"16,27 12.5,16 19.5,16"}
          fill={"currentColor"}
          fillOpacity={0.28}
        />
      </svg>
    </Box>
  );
};
