// src/design-system/components/floorplan/components/floorplan-compass.tsx

import type { FloorplanCompassProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { Center } from "@/design-system/components/layout/center/center";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { toast } from "@/design-system/components/toast";
import { useRef, useState } from "react";

const normalizeDeg = (deg: number) => ((deg % 360) + 360) % 360;

export const FloorplanCompass = (props: FloorplanCompassProps) => {
  // Props
  const { northAngleDeg, cameraAzimuthDeg = 0, onNorthAngleChange } = props;

  // States
  const [isDragging, setIsDragging] = useState(false);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const draftNorthRef = useRef<number | null>(null);

  // Derived Values
  const displayAngle = northAngleDeg + cameraAzimuthDeg;
  const normalizedNorth = Math.round(normalizeDeg(northAngleDeg));
  const isInteractive = Boolean(onNorthAngleChange);

  const computeNorthFromPointer = (
    clientX: number,
    clientY: number,
    altKey: boolean,
  ): number | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Pointer angle clockwise from top (12 o'clock)
    const screenAngleDeg =
      (Math.atan2(clientX - cx, -(clientY - cy)) * 180) / Math.PI;
    const rawNorth = normalizeDeg(screenAngleDeg - cameraAzimuthDeg);
    const step = altKey ? 1 : 5;
    return normalizeDeg(Math.round(rawNorth / step) * step);
  };

  const applyDraftPreview = (
    clientX: number,
    clientY: number,
    altKey: boolean,
  ) => {
    const nextNorth = computeNorthFromPointer(clientX, clientY, altKey);
    if (nextNorth === null) return;
    draftNorthRef.current = nextNorth;
    if (svgRef.current) {
      svgRef.current.style.transform = `rotate(${nextNorth + cameraAzimuthDeg}deg)`;
    }
  };

  const commitDraftNorth = () => {
    const finalNorth = draftNorthRef.current;
    draftNorthRef.current = null;
    setIsDragging(false);
    if (finalNorth !== null && onNorthAngleChange) {
      onNorthAngleChange(finalNorth);
      toast.success(
        `Arah utara disimpan (${Math.round(normalizeDeg(finalNorth))}°)`,
      );
    }
  };

  return (
    <Tooltip
      content={
        isInteractive
          ? `Utara: ${normalizedNorth}° (Seret untuk atur arah utara, double-click reset 0°)`
          : `Utara: ${normalizedNorth}°`
      }
    >
      <Center
        ref={containerRef}
        layerStyle={"glass"}
        rounded={"full"}
        w={10}
        h={10}
        userSelect={"none"}
        touchAction={"none"}
        cursor={isInteractive ? (isDragging ? "grabbing" : "grab") : "default"}
        onPointerDown={(e) => {
          if (!isInteractive || e.button !== 0) return;
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          setIsDragging(true);
          applyDraftPreview(e.clientX, e.clientY, e.altKey);
        }}
        onPointerMove={(e) => {
          if (!isDragging) return;
          e.stopPropagation();
          applyDraftPreview(e.clientX, e.clientY, e.altKey);
        }}
        onPointerUp={(e) => {
          if (!isDragging) return;
          e.stopPropagation();
          commitDraftNorth();
        }}
        onPointerCancel={(e) => {
          if (!isDragging) return;
          e.stopPropagation();
          commitDraftNorth();
        }}
        onDoubleClick={(e) => {
          if (!onNorthAngleChange) return;
          e.stopPropagation();
          draftNorthRef.current = null;
          onNorthAngleChange(0);
          toast.success("Arah utara direset (0°)");
        }}
      >
        <svg
          ref={svgRef}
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
      </Center>
    </Tooltip>
  );
};
