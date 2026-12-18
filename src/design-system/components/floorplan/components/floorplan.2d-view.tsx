// src/design-system/components/floorplan/components/floorplan-2d-view.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { FloorplanCompass } from "@/design-system/components/floorplan/components/floorplan.compass";
import { FloorplanLegend } from "@/design-system/components/floorplan/components/floorplan.legend";
import { FloorplanStructureToolbar } from "@/design-system/components/floorplan/components/floorplan.structure-toolbar";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_STAIR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  MIN_SEGMENT_LENGTH,
  STATUS_COLORS_HEX,
  STRUCTURE_GRID_SNAP_STEP,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { STRUCTURE_2D_COLORS } from "@/design-system/components/floorplan/constants/floorplan.structure-colors.constants";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { OBJECT_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/floorplan.object-ssot.registry";
import type {
  FloorDecorativeBlock2D,
  FloorRoomLabel2D,
  FloorStair2D,
  Floorplan2DViewProps,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
  SelectedStructureItem,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  clampBuildingDelta,
  computeBuildingBounds,
} from "@/design-system/components/floorplan/utils/floorplan.building.utils";
import {
  clusterObjects2D,
  findNearestEndpoint,
  getSpiderfyOffsets,
  snapPointToGrid,
  validateOpeningPlacement,
} from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import {
  appendFloorPolygonToFloor,
  cutTileFromFloorPolygons,
  doesTileOverlapFloorPolygons,
  floorPolygonToSvgPath,
  getEffectiveFloorPolygons,
} from "@/design-system/components/floorplan/utils/floorplan.polygon.utils";
import {
  createDefaultStair,
  decomposeStairParts,
  getStairIndicatorTransform,
  translateStair,
} from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import {
  appendBlockToFloor,
  appendLabelToFloor,
  appendOpeningToFloor,
  appendSegmentToFloor,
  appendStairToFloor,
  appendWallPolygonToFloor,
  deleteStructureFromFloor,
  findStructureAtPoint,
  getBlockIndicatorTransform,
  getLabelIndicatorTransform,
  getOpeningIndicatorTransform,
  getSegmentIndicatorTransform,
  getStructureToolHint,
  isTextEditingTarget,
  moveOpeningOnFloor,
  resolveWallSnap,
  snapBlockToLotAndGrid,
  toolToBlockKind,
  toolToStairShape,
} from "@/design-system/components/floorplan/utils/floorplan.structure-actions.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useColorMode } from "@/design-system/hooks/use-color-mode";
import { t } from "@/shared/libs/i18n";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";

function renderSvgShape(
  shape: FloorplanObjectTemplate["shape"],
  fill: string,
  r = 0.45,
) {
  if (shape === "square") {
    return (
      <rect
        x={-r}
        y={-r}
        width={r * 2}
        height={r * 2}
        rx={0.1}
        fill={fill}
        stroke={"#FFFFFF"}
        strokeWidth={0.1}
      />
    );
  }
  if (shape === "triangle") {
    return (
      <polygon
        points={`0,${-r * 1.1} ${r * 1.05},${r * 0.9} ${-r * 1.05},${r * 0.9}`}
        fill={fill}
        stroke={"#FFFFFF"}
        strokeWidth={0.1}
      />
    );
  }
  if (shape === "diamond") {
    return (
      <polygon
        points={`0,${-r * 1.15} ${r * 1.15},0 0,${r * 1.15} ${-r * 1.15},0`}
        fill={fill}
        stroke={"#FFFFFF"}
        strokeWidth={0.1}
      />
    );
  }
  if (shape === "hexagon") {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
    }).join(" ");
    return (
      <polygon points={pts} fill={fill} stroke={"#FFFFFF"} strokeWidth={0.1} />
    );
  }
  return <circle r={r} fill={fill} stroke={"#FFFFFF"} strokeWidth={0.1} />;
}

export const Floorplan2DView = (props: Floorplan2DViewProps) => {
  // Props
  const {
    floor,
    objects,
    catalog,
    selectedObjectId,
    activeTool,
    activePlacementType,
    editableStructure,
    editableObjects,
    openingWidth,
    isSnapEnabled = true,
    blueprintUrl,
    onSelectObject,
    selectedStructure = null,
    onSelectStructure,
    onFloorChange,
    onPlaceObject,
    onMoveObject,
    stairwellHoles = [],
    northAngleDeg = 0,
    onNorthAngleChange,
    isHammerMode = false,
    isEyedropperMode = false,
    isMoveBuildingMode = false,
    onMoveBuilding,
    allFloors,
    allObjects,
    onDeleteObject,
    showLabels = false,
    focusRequest = null,
    initialCameraState,
    onCameraStateChange,
  } = props;

  // Refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const worldGroupRef = useRef<SVGGElement | null>(null);

  // Hooks
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const {
    setIsEyedropperMode,
    setActiveTool,
    setActivePlacementType,
    eyedropperBlockTemplate,
    setEyedropperBlockTemplate,
    eyedropperOpeningWidth,
    setEyedropperOpeningWidth,
  } = useFloorplanContext();

  // States
  const [draftStart, setDraftStart] = useState<{ x: number; z: number } | null>(
    null,
  );
  const [polygonDraft, setPolygonDraft] = useState<
    Array<{ x: number; z: number }>
  >([]);
  const buildingGroupRef = useRef<SVGGElement>(null);
  const buildingIndicatorRef = useRef<SVGRectElement>(null);
  const buildingDragRef = useRef<{
    startX: number;
    startZ: number;
    lastDx: number;
    lastDz: number;
  } | null>(null);
  const [stairDraftPoints, setStairDraftPoints] = useState<
    Array<{ x: number; z: number }>
  >([]);
  const [hoverPt, setHoverPt] = useState<{ x: number; z: number } | null>(null);
  const [hammerHover, setHammerHover] = useState<{
    x: number;
    z: number;
    w: number;
    d: number;
    angleDeg: number;
  } | null>(null);
  const [draggingObjectId, setDraggingObjectId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<{
    id: string;
    x: number;
    z: number;
  } | null>(null);
  const draggingObjectRef = useRef<string | null>(null);
  const draggingStairRef = useRef<{
    stair: FloorStair2D;
    startX: number;
    startZ: number;
  } | null>(null);
  const [stairDragPreview, setStairDragPreview] = useState<FloorStair2D | null>(
    null,
  );
  const draggingBlockRef = useRef<{
    block: FloorDecorativeBlock2D;
    startX: number;
    startZ: number;
  } | null>(null);
  const [blockDragPreview, setBlockDragPreview] =
    useState<FloorDecorativeBlock2D | null>(null);
  const draggingLabelRef = useRef<{
    label: FloorRoomLabel2D;
    startX: number;
    startZ: number;
  } | null>(null);
  const [labelDragPreview, setLabelDragPreview] =
    useState<FloorRoomLabel2D | null>(null);
  const draggingOpeningRef = useRef<{
    kind: "door" | "window";
    openingId: string;
    origSegId: string;
    width: number;
  } | null>(null);
  const [openingDragPreview, setOpeningDragPreview] = useState<{
    kind: "door" | "window";
    openingId: string;
    origSegId: string;
    targetSegId: string;
    offsetRatio: number;
    width: number;
    x: number;
    z: number;
    angleDeg: number;
  } | null>(null);
  const [expandedClusterId, setExpandedClusterId] = useState<string | null>(
    null,
  );
  const [hiddenTypes, setHiddenTypes] = useState<Record<string, boolean>>({});
  const selectedStructureId = selectedStructure;
  const setSelectedStructureId = (item: SelectedStructureItem | null) =>
    onSelectStructure?.(item);
  const [panZoom, setPanZoom] = useState(
    () => initialCameraState ?? { panX: 0, panZ: 0, zoom: 1, rotationDeg: 0 },
  );
  const [svgPxSize, setSvgPxSize] = useState({ w: 800, h: 520 });
  const [appliedFocusNonce, setAppliedFocusNonce] = useState<number | null>(
    null,
  );
  if (
    focusRequest &&
    focusRequest.floorId === floor.id &&
    focusRequest.nonce !== appliedFocusNonce
  ) {
    setAppliedFocusNonce(focusRequest.nonce);
    setPanZoom((prev) => ({
      ...prev,
      panX: focusRequest.x,
      panZ: focusRequest.z,
      zoom: Math.max(prev.zoom, 1.35),
    }));
  }
  const baseViewRef = useRef({ baseViewW: 21, baseViewH: 17 });
  const latestCameraRef = useRef(panZoom);
  const dirtyCameraRef = useRef(false);
  const onCameraStateChangeRef = useRef(onCameraStateChange);
  const panDragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanZ: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);
  const rotateDragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startRotationDeg: number;
    moved: boolean;
  } | null>(null);
  const pinchRef = useRef<{
    dist: number;
    angle: number;
    zoom: number;
    rotationDeg: number;
  } | null>(null);

  useEffect(() => {
    latestCameraRef.current = panZoom;
  }, [panZoom]);

  useEffect(() => {
    onCameraStateChangeRef.current = onCameraStateChange;
  }, [onCameraStateChange]);

  useEffect(() => {
    return () => {
      if (dirtyCameraRef.current) {
        onCameraStateChangeRef.current?.(latestCameraRef.current);
      }
    };
  }, []);

  // Derived Values
  const pad = 2.5;
  const baseViewW = floor.width + pad * 2;
  const baseViewH = floor.depth + pad * 2;
  const viewW = baseViewW / panZoom.zoom;
  const viewH = baseViewH / panZoom.zoom;
  const minX = panZoom.panX - viewW / 2;
  const minZ = panZoom.panZ - viewH / 2;
  const pixelsPerMeter =
    Math.min(svgPxSize.w / viewW, svgPxSize.h / viewH) || 20;
  const labelInvScale = 1 / pixelsPerMeter;

  const isStructureTool =
    editableStructure &&
    !isHammerMode &&
    !isEyedropperMode &&
    !isMoveBuildingMode &&
    !activePlacementType &&
    (activeTool === "floor" ||
      activeTool === "wall" ||
      activeTool === "wall-box" ||
      activeTool === "glass-wall" ||
      activeTool === "fence" ||
      activeTool === "door" ||
      activeTool === "window" ||
      activeTool === "stair" ||
      activeTool === "stair-l" ||
      activeTool === "stair-u" ||
      activeTool === "label" ||
      toolToBlockKind(activeTool) !== null);

  const effectiveFloorPolygons = useMemo(
    () => getEffectiveFloorPolygons(floor),
    [floor],
  );

  const buildingBounds = useMemo(
    () =>
      isMoveBuildingMode
        ? computeBuildingBounds(allFloors ?? [floor], allObjects ?? objects)
        : null,
    [isMoveBuildingMode, allFloors, floor, allObjects, objects],
  );

  const templateMap = useMemo(() => {
    const map = new Map<string, FloorplanObjectTemplate>();
    for (const tpl of catalog) map.set(tpl.type, tpl);
    return map;
  }, [catalog]);

  const visibleObjects = useMemo(
    () =>
      objects
        .filter((o) => !hiddenTypes[o.type])
        .map((o) =>
          dragPreview && o.id === dragPreview.id
            ? { ...o, x: dragPreview.x, z: dragPreview.z }
            : o,
        ),
    [objects, hiddenTypes, dragPreview],
  );

  const clusters = useMemo(
    () => clusterObjects2D(visibleObjects),
    [visibleObjects],
  );

  // Opening hover preview when door/window tool is active
  const activeOpeningWidth =
    eyedropperOpeningWidth ??
    (activeTool === "door"
      ? DEFAULT_DOOR_WIDTH
      : activeTool === "window"
        ? DEFAULT_WINDOW_WIDTH
        : openingWidth);

  const openingPreview = useMemo(() => {
    if (
      !editableStructure ||
      (activeTool !== "door" && activeTool !== "window") ||
      !hoverPt
    ) {
      return null;
    }

    const snap = resolveWallSnap(floor, hoverPt.x, hoverPt.z, 1.5, undefined, {
      openingWidth: activeOpeningWidth,
      disableSnap: !isSnapEnabled,
    });
    if (!snap) return null;
    const seg = floor.segments.find((s) => s.id === snap.segId);
    if (!seg) return null;
    const check = validateOpeningPlacement(
      seg,
      snap.offsetRatio,
      activeOpeningWidth,
    );
    const cx = seg.x1 + check.clampedRatio * (seg.x2 - seg.x1);
    const cz = seg.z1 + check.clampedRatio * (seg.z2 - seg.z1);
    return {
      segmentId: seg.id,
      x: cx,
      z: cz,
      angleDeg: snap.angleDeg,
      offsetRatio: check.clampedRatio,
      valid: check.valid,
    };
  }, [
    editableStructure,
    activeTool,
    hoverPt,
    activeOpeningWidth,
    isSnapEnabled,
    floor,
  ]);

  const stairHoverPreview = useMemo(() => {
    if (!editableStructure || !hoverPt) return null;
    const shape = toolToStairShape(activeTool);
    if (!shape) return null;
    const snapped = isSnapEnabled
      ? snapPointToGrid(hoverPt.x, hoverPt.z, STRUCTURE_GRID_SNAP_STEP)
      : { x: hoverPt.x, z: hoverPt.z };
    return createDefaultStair(
      shape,
      snapped.x,
      snapped.z,
      floor.elevationY,
      floor.elevationY + 3.0,
      !isSnapEnabled,
    );
  }, [editableStructure, activeTool, hoverPt, floor.elevationY, isSnapEnabled]);

  const selectedSegment = useMemo(() => {
    if (selectedStructureId?.kind !== "segment") return null;
    return floor.segments.find((s) => s.id === selectedStructureId.id) ?? null;
  }, [selectedStructureId, floor.segments]);

  const selectedOpening = useMemo(() => {
    if (selectedStructureId?.kind !== "opening") return null;
    const seg = floor.segments.find(
      (s) => s.id === selectedStructureId.parentId,
    );
    const op = (seg?.openings ?? []).find(
      (o) => o.id === selectedStructureId.id,
    );
    return seg && op ? { opening: op, segmentId: seg.id } : null;
  }, [selectedStructureId, floor.segments]);

  const selectedStair = useMemo(() => {
    if (selectedStructureId?.kind !== "stair") return null;
    return (
      (floor.stairs ?? []).find((st) => st.id === selectedStructureId.id) ??
      null
    );
  }, [selectedStructureId, floor.stairs]);

  const selectedBlock = useMemo(() => {
    if (selectedStructureId?.kind !== "block") return null;
    return (
      (floor.blocks ?? []).find((b) => b.id === selectedStructureId.id) ?? null
    );
  }, [selectedStructureId, floor.blocks]);

  const selectedLabel = useMemo(() => {
    if (selectedStructureId?.kind !== "label") return null;
    return (
      (floor.labels ?? []).find((l) => l.id === selectedStructureId.id) ?? null
    );
  }, [selectedStructureId, floor.labels]);

  // Helpers
  const clientToWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, z: 0 };
    const targetEl = worldGroupRef.current ?? svg;
    const ctm = targetEl.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const worldPt = pt.matrixTransform(ctm.inverse());
      return { x: worldPt.x, z: worldPt.y };
    }
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width / viewW, rect.height / viewH);
    const offsetX = rect.left + (rect.width - viewW * scale) / 2;
    const offsetY = rect.top + (rect.height - viewH * scale) / 2;
    const vx = minX + (clientX - offsetX) / scale;
    const vz = minZ + (clientY - offsetY) / scale;
    const rad = (-panZoom.rotationDeg * Math.PI) / 180;
    const dx = vx - panZoom.panX;
    const dz = vz - panZoom.panZ;
    return {
      x: panZoom.panX + dx * Math.cos(rad) - dz * Math.sin(rad),
      z: panZoom.panZ + dx * Math.sin(rad) + dz * Math.cos(rad),
    };
  };

  const snapStructurePoint = (rawX: number, rawZ: number) => {
    const hw = floor.width / 2;
    const hd = floor.depth / 2;
    const clampPt = (pt: { x: number; z: number }) => ({
      x: Math.max(-hw, Math.min(hw, pt.x)),
      z: Math.max(-hd, Math.min(hd, pt.z)),
    });
    if (!isSnapEnabled) {
      return clampPt({
        x: Number(rawX.toFixed(3)),
        z: Number(rawZ.toFixed(3)),
      });
    }
    const magnet = findNearestEndpoint(
      rawX,
      rawZ,
      floor.segments,
      floor.stairs ?? [],
    );
    if (magnet) return clampPt(magnet);
    return clampPt(snapPointToGrid(rawX, rawZ, STRUCTURE_GRID_SNAP_STEP));
  };

  const getObjectColor = (obj: PlacedFloorplanObject) => {
    if (obj.status && obj.status !== "normal") {
      return STATUS_COLORS_HEX[obj.status];
    }
    return templateMap.get(obj.type)?.color ?? "#3B82F6";
  };

  // Handlers
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isMoveBuildingMode && buildingBounds && e.button === 0) {
      const raw = clientToWorld(e.clientX, e.clientY);
      const isInsideBuilding =
        raw.x >= buildingBounds.minX - 0.3 &&
        raw.x <= buildingBounds.maxX + 0.3 &&
        raw.z >= buildingBounds.minZ - 0.3 &&
        raw.z <= buildingBounds.maxZ + 0.3;
      if (isInsideBuilding) {
        buildingDragRef.current = {
          startX: raw.x,
          startZ: raw.z,
          lastDx: 0,
          lastDz: 0,
        };
        if (buildingGroupRef.current) {
          buildingGroupRef.current.style.opacity = "0.45";
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    if (e.button === 2) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      rotateDragRef.current = {
        startClientX: e.clientX,
        startClientY: e.clientY,
        startRotationDeg: panZoom.rotationDeg,
        moved: false,
      };
      return;
    }
    suppressNextClickRef.current = false;
    const isMiddle = e.button === 1;
    if (!isMiddle && e.button !== 0) {
      return;
    }
    if (isMiddle) e.preventDefault();
    panDragRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: panZoom.panX,
      startPanZ: panZoom.panZ,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (rotateDragRef.current) {
      const drag = rotateDragRef.current;
      const dxPx = e.clientX - drag.startClientX;
      if (Math.hypot(dxPx, e.clientY - drag.startClientY) > 3) {
        drag.moved = true;
      }
      if (drag.moved) {
        dirtyCameraRef.current = true;
        setPanZoom((prev) => ({
          ...prev,
          rotationDeg: drag.startRotationDeg - dxPx * 0.55,
        }));
      }
      return;
    }

    const raw = clientToWorld(e.clientX, e.clientY);
    const activeDragId = draggingObjectRef.current ?? draggingObjectId;
    if (activeDragId && editableObjects) {
      setDragPreview({ id: activeDragId, x: raw.x, z: raw.z });
      return;
    }

    if (draggingStairRef.current && editableStructure) {
      const drag = draggingStairRef.current;
      const dx = raw.x - drag.startX;
      const dz = raw.z - drag.startZ;
      setStairDragPreview(translateStair(drag.stair, dx, dz, !isSnapEnabled));
      return;
    }

    if (draggingLabelRef.current && editableStructure) {
      const drag = draggingLabelRef.current;
      const dx = raw.x - drag.startX;
      const dz = raw.z - drag.startZ;
      const hw = floor.width / 2;
      const hd = floor.depth / 2;
      const sx = Math.max(
        -hw,
        Math.min(
          hw,
          isSnapEnabled
            ? Math.round((drag.label.x + dx) / STRUCTURE_GRID_SNAP_STEP) *
                STRUCTURE_GRID_SNAP_STEP
            : Number((drag.label.x + dx).toFixed(3)),
        ),
      );
      const sz = Math.max(
        -hd,
        Math.min(
          hd,
          isSnapEnabled
            ? Math.round((drag.label.z + dz) / STRUCTURE_GRID_SNAP_STEP) *
                STRUCTURE_GRID_SNAP_STEP
            : Number((drag.label.z + dz).toFixed(3)),
        ),
      );
      setLabelDragPreview({
        ...drag.label,
        x: sx,
        z: sz,
      });
      return;
    }

    if (draggingBlockRef.current && editableStructure) {
      const drag = draggingBlockRef.current;
      const dx = raw.x - drag.startX;
      const dz = raw.z - drag.startZ;
      const snappedPos = snapBlockToLotAndGrid(
        drag.block,
        drag.block.x + dx,
        drag.block.z + dz,
        floor.width,
        floor.depth,
        isSnapEnabled ? STRUCTURE_GRID_SNAP_STEP : 0,
      );
      setBlockDragPreview({
        ...drag.block,
        x: snappedPos.x,
        z: snappedPos.z,
      });
      return;
    }

    if (draggingOpeningRef.current && editableStructure) {
      const drag = draggingOpeningRef.current;
      const snap = resolveWallSnap(floor, raw.x, raw.z, 1.5, undefined, {
        openingWidth: drag.width,
        disableSnap: !isSnapEnabled,
      });
      if (snap) {
        const targetSeg = floor.segments.find((s) => s.id === snap.segId);
        const check = targetSeg
          ? validateOpeningPlacement(
              targetSeg,
              snap.offsetRatio,
              drag.width,
              drag.openingId,
            )
          : null;
        if (check?.valid && targetSeg) {
          const cx =
            targetSeg.x1 + check.clampedRatio * (targetSeg.x2 - targetSeg.x1);
          const cz =
            targetSeg.z1 + check.clampedRatio * (targetSeg.z2 - targetSeg.z1);
          setOpeningDragPreview({
            kind: drag.kind,
            openingId: drag.openingId,
            origSegId: drag.origSegId,
            targetSegId: snap.segId,
            offsetRatio: check.clampedRatio,
            width: drag.width,
            x: cx,
            z: cz,
            angleDeg: snap.angleDeg,
          });
        }
      }
      return;
    }

    if (panDragRef.current) {
      const drag = panDragRef.current;
      const svg = svgRef.current;
      if (svg) {
        const rect = svg.getBoundingClientRect();
        const dxPx = e.clientX - drag.startClientX;
        const dyPx = e.clientY - drag.startClientY;
        if (Math.hypot(dxPx, dyPx) > 3) {
          if (!drag.moved) {
            svg.setPointerCapture(e.pointerId);
          }
          drag.moved = true;
        }
        if (!drag.moved) return;
        const ppm = Math.min(rect.width / viewW, rect.height / viewH) || 1;
        const dvx = -dxPx / ppm;
        const dvz = -dyPx / ppm;
        const rad = (-panZoom.rotationDeg * Math.PI) / 180;
        const nextPanX =
          drag.startPanX + dvx * Math.cos(rad) - dvz * Math.sin(rad);
        const nextPanZ =
          drag.startPanZ + dvx * Math.sin(rad) + dvz * Math.cos(rad);
        setPanZoom((prev) => {
          dirtyCameraRef.current = true;
          return {
            ...prev,
            panX: nextPanX,
            panZ: nextPanZ,
          };
        });
      }
      return;
    }

    if (isMoveBuildingMode) {
      if (buildingDragRef.current && buildingBounds) {
        const { dx, dz } = clampBuildingDelta(
          buildingBounds,
          floor.width,
          floor.depth,
          raw.x - buildingDragRef.current.startX,
          raw.z - buildingDragRef.current.startZ,
          isSnapEnabled ? 0.5 : 0,
        );
        buildingDragRef.current.lastDx = dx;
        buildingDragRef.current.lastDz = dz;
        const tf = `translate(${dx}, ${dz})`;
        buildingGroupRef.current?.setAttribute("transform", tf);
        buildingIndicatorRef.current?.setAttribute("transform", tf);
      }
      return;
    }

    const resolveHoverBox = (
      includeFloorTiles: boolean,
    ): {
      x: number;
      z: number;
      w: number;
      d: number;
      angleDeg: number;
    } | null => {
      if (editableObjects || includeFloorTiles) {
        const hoveredCluster = clusters.find(
          (c) => Math.hypot(raw.x - c.x, raw.z - c.z) <= 0.65,
        );
        if (hoveredCluster) {
          return {
            x: hoveredCluster.x,
            z: hoveredCluster.z,
            w: 0.96,
            d: 0.96,
            angleDeg: 0,
          };
        }
      }
      if (editableStructure || includeFloorTiles) {
        const hit = findStructureAtPoint(floor, raw.x, raw.z);
        if (hit?.kind === "segment") {
          const seg = floor.segments.find((s) => s.id === hit.id);
          if (seg) {
            const ind = getSegmentIndicatorTransform(seg, 0);
            return {
              x: ind.x,
              z: ind.z,
              w: ind.w,
              d: ind.d,
              angleDeg: (-ind.rotY * 180) / Math.PI,
            };
          }
        } else if (hit?.kind === "opening") {
          const seg = floor.segments.find((s) => s.id === hit.parentId);
          const op = (seg?.openings ?? []).find((o) => o.id === hit.id);
          if (seg && op) {
            const ind = getOpeningIndicatorTransform(seg, op, 0);
            return {
              x: ind.x,
              z: ind.z,
              w: ind.w,
              d: ind.d,
              angleDeg: (-ind.rotY * 180) / Math.PI,
            };
          }
        } else if (hit?.kind === "stair") {
          const st = (floor.stairs ?? []).find((s) => s.id === hit.id);
          if (st) {
            const ind = getStairIndicatorTransform(st);
            return {
              x: ind.cx,
              z: ind.cz,
              w: ind.w,
              d: ind.d,
              angleDeg: (-ind.rotY * 180) / Math.PI,
            };
          }
        } else if (hit?.kind === "block") {
          const blk = (floor.blocks ?? []).find((b) => b.id === hit.id);
          if (blk) {
            const ind = getBlockIndicatorTransform(blk, 0);
            return {
              x: ind.x,
              z: ind.z,
              w: ind.w,
              d: ind.d,
              angleDeg: (-ind.rotY * 180) / Math.PI,
            };
          }
        } else if (hit?.kind === "label") {
          const lbl = (floor.labels ?? []).find((l) => l.id === hit.id);
          if (lbl) {
            const ind = getLabelIndicatorTransform(lbl, floor.elevationY);
            return {
              x: ind.x,
              z: ind.z,
              w: ind.w,
              d: ind.d,
              angleDeg: 0,
            };
          }
        }
        if (includeFloorTiles) {
          const tileX = Math.floor(raw.x);
          const tileZ = Math.floor(raw.z);
          if (
            doesTileOverlapFloorPolygons(
              tileX,
              tileZ,
              effectiveFloorPolygons,
              1,
            )
          ) {
            return {
              x: tileX + 0.5,
              z: tileZ + 0.5,
              w: 1,
              d: 1,
              angleDeg: 0,
            };
          }
        }
      }
      return null;
    };

    if (isEyedropperMode) {
      setHammerHover(resolveHoverBox(false));
      return;
    }

    if (isHammerMode) {
      setHammerHover(resolveHoverBox(true));
      return;
    }

    if (isStructureTool) {
      setHoverPt(
        activeTool === "door" || activeTool === "window"
          ? raw
          : snapStructurePoint(raw.x, raw.z),
      );
    } else {
      setHoverPt(raw);
    }
  };

  const handlePointerUp = () => {
    if (rotateDragRef.current) {
      const wasRotate = rotateDragRef.current.moved;
      rotateDragRef.current = null;
      if (!wasRotate) {
        setDraftStart(null);
        setPolygonDraft([]);
        setStairDraftPoints([]);
      } else {
        dirtyCameraRef.current = false;
        onCameraStateChangeRef.current?.(latestCameraRef.current);
      }
      return;
    }
    if (buildingDragRef.current) {
      const { lastDx, lastDz } = buildingDragRef.current;
      buildingDragRef.current = null;
      buildingGroupRef.current?.removeAttribute("transform");
      if (buildingGroupRef.current) {
        buildingGroupRef.current.style.opacity = "";
      }
      buildingIndicatorRef.current?.removeAttribute("transform");
      if (lastDx !== 0 || lastDz !== 0) {
        onMoveBuilding?.(lastDx, lastDz);
      }
      return;
    }
    if (draggingStairRef.current) {
      const drag = draggingStairRef.current;
      draggingStairRef.current = null;
      if (stairDragPreview) {
        onFloorChange({
          ...floor,
          stairs: (floor.stairs ?? []).map((s) =>
            s.id === drag.stair.id ? stairDragPreview : s,
          ),
        });
        setStairDragPreview(null);
      }
      return;
    }

    if (draggingLabelRef.current) {
      const drag = draggingLabelRef.current;
      draggingLabelRef.current = null;
      if (labelDragPreview) {
        onFloorChange({
          ...floor,
          labels: (floor.labels ?? []).map((l) =>
            l.id === drag.label.id ? labelDragPreview : l,
          ),
        });
        setLabelDragPreview(null);
      }
      return;
    }

    if (draggingBlockRef.current) {
      const drag = draggingBlockRef.current;
      draggingBlockRef.current = null;
      if (blockDragPreview) {
        onFloorChange({
          ...floor,
          blocks: (floor.blocks ?? []).map((b) =>
            b.id === drag.block.id ? blockDragPreview : b,
          ),
        });
        setBlockDragPreview(null);
      }
      return;
    }

    if (draggingOpeningRef.current) {
      draggingOpeningRef.current = null;
      if (openingDragPreview) {
        onFloorChange(
          moveOpeningOnFloor(
            floor,
            openingDragPreview.origSegId,
            openingDragPreview.openingId,
            openingDragPreview.targetSegId,
            openingDragPreview.offsetRatio,
          ),
        );
        setSelectedStructureId({
          kind: "opening",
          id: openingDragPreview.openingId,
          parentId: openingDragPreview.targetSegId,
        });
        setOpeningDragPreview(null);
      }
      return;
    }

    if (draggingObjectRef.current || draggingObjectId) {
      if (dragPreview) {
        onMoveObject(dragPreview.id, { x: dragPreview.x, z: dragPreview.z });
        setDragPreview(null);
      }
      draggingObjectRef.current = null;
      setDraggingObjectId(null);
    }
    if (panDragRef.current) {
      const wasPan = panDragRef.current.moved;
      panDragRef.current = null;
      if (wasPan) {
        suppressNextClickRef.current = true;
        dirtyCameraRef.current = false;
        onCameraStateChangeRef.current?.(latestCameraRef.current);
        return;
      }
    }
  };

  useEffect(() => {
    baseViewRef.current = { baseViewW, baseViewH };
  }, [baseViewW, baseViewH]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = svg.getBoundingClientRect();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setPanZoom((prev) => {
        const nextZoom = Math.max(
          0.5,
          Math.min(4, Number((prev.zoom * factor).toFixed(2))),
        );
        const { baseViewW: bw, baseViewH: bh } = baseViewRef.current;
        const oldW = bw / prev.zoom;
        const oldH = bh / prev.zoom;
        const oldPpm = Math.min(rect.width / oldW, rect.height / oldH) || 1;
        const dxPx = e.clientX - (rect.left + rect.width / 2);
        const dyPx = e.clientY - (rect.top + rect.height / 2);
        const scaleRatio = 1 - prev.zoom / nextZoom;
        const sx = (dxPx / oldPpm) * scaleRatio;
        const sy = (dyPx / oldPpm) * scaleRatio;
        const rad = (-prev.rotationDeg * Math.PI) / 180;
        const next = {
          ...prev,
          zoom: nextZoom,
          panX: prev.panX + sx * Math.cos(rad) - sy * Math.sin(rad),
          panZ: prev.panZ + sx * Math.sin(rad) + sy * Math.cos(rad),
        };
        dirtyCameraRef.current = false;
        onCameraStateChangeRef.current?.(next);
        return next;
      });
    };
    svg.addEventListener("wheel", onNativeWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onNativeWheel);
  }, []);

  const isPolygonTool = activeTool === "floor" || activeTool === "wall-box";

  const commitPolygonDraft = () => {
    if (polygonDraft.length < 3) return;
    onFloorChange(
      activeTool === "wall-box"
        ? appendWallPolygonToFloor(floor, polygonDraft)
        : appendFloorPolygonToFloor(floor, polygonDraft),
    );
    setPolygonDraft([]);
  };

  // Track rendered SVG pixel dimensions so map-style labels keep constant px size across zoom
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      setSvgPxSize({ w: rect.width, h: rect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Global Escape / Enter shortcuts for 2D drawing so cancel/confirm works even without focus
  useEffect(() => {
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (isTextEditingTarget(e.target)) return;
      if (e.key === "Escape") {
        setDraftStart(null);
        setPolygonDraft([]);
      } else if (
        e.key === "Enter" &&
        isPolygonTool &&
        polygonDraft.length >= 3
      ) {
        onFloorChange(
          activeTool === "wall-box"
            ? appendWallPolygonToFloor(floor, polygonDraft)
            : appendFloorPolygonToFloor(floor, polygonDraft),
        );
        setPolygonDraft([]);
      }
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [activeTool, isPolygonTool, polygonDraft, floor, onFloorChange]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const raw = clientToWorld(e.clientX, e.clientY);

    if (isMoveBuildingMode) return;

    if (isEyedropperMode) {
      if (editableObjects) {
        const clickedCluster = clusters.find(
          (c) => Math.hypot(raw.x - c.x, raw.z - c.z) <= 0.65,
        );
        const pickedObj = clickedCluster?.objects[0];
        if (pickedObj) {
          setEyedropperBlockTemplate(null);
          setActivePlacementType(pickedObj.type);
          setIsEyedropperMode(false);
          return;
        }
      }
      if (!editableStructure) return;
      const hit = findStructureAtPoint(floor, raw.x, raw.z);
      if (hit) {
        if (hit.kind === "block") {
          const blk = (floor.blocks ?? []).find((b) => b.id === hit.id);
          if (blk) {
            setEyedropperBlockTemplate({
              kind: blk.kind,
              width: blk.width,
              depth: blk.depth,
              height: blk.height,
              elevation: blk.elevation,
              rotationY: blk.rotationY,
            });
            setActiveTool(blk.kind);
            setIsEyedropperMode(false);
          }
        } else if (hit.kind === "stair") {
          const st = (floor.stairs ?? []).find((s) => s.id === hit.id);
          setEyedropperBlockTemplate(null);
          setActiveTool(st?.shape ?? "stair");
          setIsEyedropperMode(false);
        } else if (hit.kind === "opening") {
          const seg = floor.segments.find((s) => s.id === hit.parentId);
          const op = seg?.openings?.find((o) => o.id === hit.id);
          setEyedropperBlockTemplate(null);
          if (op) {
            setEyedropperOpeningWidth(op.width);
            setActiveTool(op.kind);
          }
          setIsEyedropperMode(false);
        } else if (hit.kind === "segment") {
          const seg = floor.segments.find((s) => s.id === hit.id);
          setEyedropperBlockTemplate(null);
          if (seg) setActiveTool(seg.kind);
          setIsEyedropperMode(false);
        } else if (hit.kind === "label") {
          setEyedropperBlockTemplate(null);
          setActiveTool("label");
          setIsEyedropperMode(false);
        }
      }
      return;
    }

    if (isHammerMode) {
      const hit = findStructureAtPoint(floor, raw.x, raw.z);
      if (hit) {
        onFloorChange(deleteStructureFromFloor(floor, hit));
        return;
      }
      const tileX = Math.floor(raw.x);
      const tileZ = Math.floor(raw.z);
      if (
        doesTileOverlapFloorPolygons(tileX, tileZ, effectiveFloorPolygons, 1)
      ) {
        onFloorChange(cutTileFromFloorPolygons(floor, tileX, tileZ, 1));
      }
      return;
    }

    // 1. Place object in 2D if placement mode is active
    if (editableObjects && activePlacementType && !isStructureTool) {
      onPlaceObject(activePlacementType, { x: raw.x, z: raw.z });
      return;
    }

    // 2. Place door or window on wall
    if (
      editableStructure &&
      (activeTool === "door" || activeTool === "window") &&
      openingPreview?.valid
    ) {
      onFloorChange(
        appendOpeningToFloor(
          floor,
          activeTool,
          openingPreview.segmentId,
          openingPreview.offsetRatio,
          eyedropperOpeningWidth ?? undefined,
        ),
      );
      return;
    }

    // 3. Draw custom floor or wall polygon
    if (editableStructure && isPolygonTool) {
      const snapped = snapStructurePoint(raw.x, raw.z);
      const hw = floor.width / 2;
      const hd = floor.depth / 2;
      const pt = {
        x: Math.max(-hw, Math.min(hw, snapped.x)),
        z: Math.max(-hd, Math.min(hd, snapped.z)),
      };
      if (
        polygonDraft.length >= 3 &&
        Math.hypot(pt.x - polygonDraft[0].x, pt.z - polygonDraft[0].z) <= 0.45
      ) {
        commitPolygonDraft();
        return;
      }
      const last = polygonDraft[polygonDraft.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.z - last.z) >= 0.1) {
        setPolygonDraft((prev) => [...prev, pt]);
      }
      return;
    }

    // 4. Draw wall, fence, or place stair

    if (editableStructure && activeTool === "label") {
      const { nextFloor } = appendLabelToFloor(
        floor,
        raw.x,
        raw.z,
        t["floorplan.default_label_prefix"](),
        !isSnapEnabled,
      );
      onFloorChange(nextFloor);
      return;
    }

    const blockKindToPlace = toolToBlockKind(activeTool);
    if (editableStructure && blockKindToPlace) {
      const { nextFloor } = appendBlockToFloor(
        floor,
        blockKindToPlace,
        raw.x,
        raw.z,
        eyedropperBlockTemplate?.kind === blockKindToPlace
          ? eyedropperBlockTemplate
          : null,
        !isSnapEnabled,
      );
      onFloorChange(nextFloor);
      return;
    }

    const stairShapeToPlace = toolToStairShape(activeTool);
    if (editableStructure && stairShapeToPlace) {
      const snapped = snapStructurePoint(raw.x, raw.z);
      const { nextFloor } = appendStairToFloor(
        floor,
        stairShapeToPlace,
        snapped.x,
        snapped.z,
        !isSnapEnabled,
      );
      onFloorChange(nextFloor);
      setStairDraftPoints([]);
      return;
    }

    if (
      editableStructure &&
      (activeTool === "wall" ||
        activeTool === "fence" ||
        activeTool === "glass-wall")
    ) {
      const snapped = snapStructurePoint(raw.x, raw.z);

      if (!draftStart) {
        setDraftStart(snapped);
        return;
      }

      const len = Math.hypot(
        snapped.x - draftStart.x,
        snapped.z - draftStart.z,
      );

      if (len >= MIN_SEGMENT_LENGTH) {
        onFloorChange(
          appendSegmentToFloor(
            floor,
            activeTool,
            draftStart.x,
            draftStart.z,
            snapped.x,
            snapped.z,
          ),
        );
      }
      setDraftStart(null);
      return;
    }

    // 4. Select mode: clear selections on empty click
    setSelectedStructureId(null);
    setExpandedClusterId(null);
    onSelectObject(null);
  };

  const handleDeleteSelectedStructure = () => {
    if (!editableStructure || !selectedStructureId) return;
    onFloorChange(deleteStructureFromFloor(floor, selectedStructureId));
    setSelectedStructureId(null);
  };

  const draftLength =
    draftStart && hoverPt
      ? Math.hypot(hoverPt.x - draftStart.x, hoverPt.z - draftStart.z)
      : 0;

  return (
    <Box
      pos={"relative"}
      w={"full"}
      h={"full"}
      display={"flex"}
      alignItems={"center"}
      justifyContent={"center"}
      bg={"bg.subtle"}
      rounded={"xl"}
      overflow={"hidden"}
      userSelect={"none"}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setDraftStart(null);
          setPolygonDraft([]);
          setSelectedStructureId(null);
          setExpandedClusterId(null);
        }
        if (e.key === "Enter" && isPolygonTool && polygonDraft.length >= 3) {
          commitPolygonDraft();
        }
        if (
          (e.key === "Delete" || e.key === "Backspace") &&
          selectedStructureId
        ) {
          handleDeleteSelectedStructure();
        }
      }}
    >
      <svg
        ref={svgRef}
        viewBox={`${minX} ${minZ} ${viewW} ${viewH}`}
        preserveAspectRatio={"xMidYMid meet"}
        style={{
          width: "100%",
          height: "100%",
          touchAction: "none",
          cursor: isMoveBuildingMode
            ? "grab"
            : isHammerMode ||
                isEyedropperMode ||
                isStructureTool ||
                activePlacementType
              ? "crosshair"
              : "grab",
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            e.preventDefault();
            panDragRef.current = null;
            rotateDragRef.current = null;
            const dx = e.touches[1].clientX - e.touches[0].clientX;
            const dy = e.touches[1].clientY - e.touches[0].clientY;
            pinchRef.current = {
              dist: Math.hypot(dx, dy),
              angle: (Math.atan2(dy, dx) * 180) / Math.PI,
              zoom: panZoom.zoom,
              rotationDeg: panZoom.rotationDeg,
            };
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && pinchRef.current) {
            e.preventDefault();
            const dx = e.touches[1].clientX - e.touches[0].clientX;
            const dy = e.touches[1].clientY - e.touches[0].clientY;
            const dist = Math.hypot(dx, dy);
            const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
            const dAngle = ((angle - pinchRef.current.angle + 540) % 360) - 180;
            const nextRotationDeg = pinchRef.current.rotationDeg + dAngle;
            pinchRef.current.angle = angle;
            pinchRef.current.rotationDeg = nextRotationDeg;
            if (pinchRef.current.dist > 0) {
              const nextZoom = Math.max(
                0.35,
                Math.min(
                  4.5,
                  pinchRef.current.zoom * (dist / pinchRef.current.dist),
                ),
              );
              dirtyCameraRef.current = true;
              setPanZoom((prev) => ({
                ...prev,
                zoom: nextZoom,
                rotationDeg: nextRotationDeg,
              }));
            }
          }
        }}
        onTouchEnd={(e) => {
          if (e.touches.length < 2) {
            if (pinchRef.current) {
              pinchRef.current = null;
              dirtyCameraRef.current = false;
              onCameraStateChangeRef.current?.(latestCameraRef.current);
            }
          }
        }}
        onPointerDown={handlePointerDown}
        onDoubleClick={() => {
          if (activeTool === "stair" && stairDraftPoints.length >= 2) {
            const first = stairDraftPoints[0];
            const last = stairDraftPoints[stairDraftPoints.length - 1];
            const shape =
              stairDraftPoints.length === 2
                ? "stair"
                : stairDraftPoints.length === 3
                  ? "stair-l"
                  : "stair-u";
            onFloorChange({
              ...floor,
              stairs: [
                ...(floor.stairs ?? []),
                {
                  id: `st-${crypto.randomUUID().slice(0, 8)}`,
                  x1: first.x,
                  z1: first.z,
                  x2: last.x,
                  z2: last.z,
                  width: 1.0,
                  elevationStart: floor.elevationY,
                  elevationEnd: floor.elevationY + 3.0,
                  shape,
                  points: stairDraftPoints,
                },
              ],
            });
            setStairDraftPoints([]);
          }
          if (editableStructure && isPolygonTool && polygonDraft.length >= 3) {
            commitPolygonDraft();
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          panDragRef.current = null;
          rotateDragRef.current = null;
          suppressNextClickRef.current = false;
        }}
        onClickCapture={(e) => {
          if (suppressNextClickRef.current) {
            suppressNextClickRef.current = false;
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        onClick={handleSvgClick}
        onMouseDown={(e) => {
          if (e.button === 1) e.preventDefault();
        }}
        onContextMenu={(e) => {
          e.preventDefault();
        }}
        role={"img"}
        aria-label={`Denah 2D ${floor.name}`}
      >
        <defs>
          <pattern
            id={"exium-fg-grid-2d"}
            width={1}
            height={1}
            patternUnits={"userSpaceOnUse"}
          >
            <path
              d={"M 1 0 L 0 0 0 1"}
              fill={"none"}
              stroke={"rgba(100, 116, 139, 0.42)"}
              strokeWidth={0.045}
            />
          </pattern>
        </defs>

        <g
          ref={worldGroupRef}
          transform={`rotate(${panZoom.rotationDeg}, ${panZoom.panX}, ${panZoom.panZ})`}
        >
          {/* Optional Blueprint Underlay */}
          {blueprintUrl && (
            <image
              href={blueprintUrl}
              x={-floor.width / 2}
              y={-floor.depth / 2}
              width={floor.width}
              height={floor.depth}
              opacity={0.4}
              preserveAspectRatio={"none"}
            />
          )}

          {/* Buildable Lot Grid (no slab, land boundary guide) */}
          {(editableStructure || editableObjects) && (
            <rect
              x={-floor.width / 2}
              y={-floor.depth / 2}
              width={floor.width}
              height={floor.depth}
              fill={"url(#exium-fg-grid-2d)"}
              stroke={"rgba(100, 116, 139, 0.5)"}
              strokeWidth={0.08}
              strokeDasharray={"0.3 0.2"}
              pointerEvents={"none"}
            />
          )}

          {/* Move Building Green Footprint Indicator (no arrow) */}
          {isMoveBuildingMode && buildingBounds && (
            <rect
              ref={buildingIndicatorRef}
              x={buildingBounds.minX - 0.2}
              y={buildingBounds.minZ - 0.2}
              width={buildingBounds.width + 0.4}
              height={buildingBounds.depth + 0.4}
              fill={"rgba(34, 197, 94, 0.14)"}
              stroke={"#22C55E"}
              strokeWidth={0.12}
              rx={0.18}
              pointerEvents={"none"}
            />
          )}

          <g
            ref={buildingGroupRef}
            pointerEvents={isMoveBuildingMode ? "none" : undefined}
          >
            {/* Custom Floor Slabs (unified opaque fill inside group so internal seams are covered) */}
            {effectiveFloorPolygons.length > 0 && (
              <g opacity={isDark ? 0.18 : 0.32} pointerEvents={"none"}>
                <path
                  d={effectiveFloorPolygons
                    .map(floorPolygonToSvgPath)
                    .join(" ")}
                  fillRule={"nonzero"}
                  fill={"none"}
                  stroke={STRUCTURE_2D_COLORS.floor}
                  strokeWidth={0.14}
                />
                <path
                  d={effectiveFloorPolygons
                    .map(floorPolygonToSvgPath)
                    .join(" ")}
                  fillRule={"nonzero"}
                  fill={floor.floorColor || "var(--chakra-colors-gray-400)"}
                  stroke={"none"}
                />
              </g>
            )}

            {/* Zones */}
            {(floor.zones ?? []).map((z) => (
              <g key={z.id} pointerEvents={"none"}>
                <rect
                  x={z.x - z.width / 2}
                  y={z.z - z.depth / 2}
                  width={z.width}
                  height={z.depth}
                  fill={z.color}
                  fillOpacity={0.12}
                  stroke={z.color}
                  strokeOpacity={0.4}
                  strokeWidth={0.06}
                  strokeDasharray={"0.3 0.2"}
                />
                <g
                  transform={`translate(${z.x}, ${z.z}) rotate(${-panZoom.rotationDeg})`}
                >
                  <text
                    x={0}
                    y={0}
                    textAnchor={"middle"}
                    dominantBaseline={"middle"}
                    fontSize={0.62}
                    fill={"#475569"}
                    fontWeight={600}
                  >
                    {z.name}
                  </text>
                </g>
              </g>
            ))}

            {/* Stairwell holes from floor below (dimmed & dashed stair footprint) */}
            {stairwellHoles.map((st) => {
              const stairW = st.width || DEFAULT_STAIR_WIDTH;
              const { flights, landings } = decomposeStairParts(st);
              return (
                <g key={`hole-${st.id}`} opacity={0.45} pointerEvents={"none"}>
                  {flights.map((f, idx) => {
                    const dx = f.x2 - f.x1;
                    const dz = f.z2 - f.z1;
                    const len = Math.hypot(dx, dz);
                    if (len < 0.2) return null;
                    const angle = (Math.atan2(dz, dx) * 180) / Math.PI;
                    return (
                      <g
                        key={`hole-flight-${idx}`}
                        transform={`translate(${f.x1}, ${f.z1}) rotate(${angle})`}
                      >
                        <rect
                          x={0}
                          y={-stairW / 2}
                          width={len}
                          height={stairW}
                          fill={"rgba(100, 116, 139, 0.14)"}
                          stroke={"#64748b"}
                          strokeWidth={0.06}
                          strokeDasharray={"0.14 0.1"}
                        />
                        <line
                          x1={0.15}
                          y1={0}
                          x2={Math.max(0.25, len - 0.2)}
                          y2={0}
                          stroke={"#64748b"}
                          strokeWidth={0.06}
                          strokeDasharray={"0.14 0.1"}
                        />
                        <polygon
                          points={`${len - 0.12},0 ${len - 0.4},-0.2 ${len - 0.4},0.2`}
                          fill={"#64748b"}
                        />
                      </g>
                    );
                  })}
                  {landings.map((l, idx) => (
                    <rect
                      key={`hole-landing-${idx}`}
                      transform={`translate(${l.cx}, ${l.cz}) rotate(${l.angleDeg})`}
                      x={-l.w / 2}
                      y={-l.d / 2}
                      width={l.w}
                      height={l.d}
                      fill={"rgba(100, 116, 139, 0.14)"}
                      stroke={"#64748b"}
                      strokeWidth={0.06}
                      strokeDasharray={"0.14 0.1"}
                    />
                  ))}
                </g>
              );
            })}

            {/* Decorative structural blocks */}
            {(floor.blocks ?? []).map((blk) => {
              const isBeingDragged = blockDragPreview?.id === blk.id;
              const displayBlock =
                isBeingDragged && blockDragPreview ? blockDragPreview : blk;
              const isSel =
                selectedStructureId?.kind === "block" &&
                selectedStructureId.id === blk.id;
              const angleDeg = (-displayBlock.rotationY * 180) / Math.PI;
              const hw = displayBlock.width / 2;
              const hd = displayBlock.depth / 2;
              return (
                <g
                  key={blk.id}
                  transform={`translate(${displayBlock.x}, ${displayBlock.z}) rotate(${angleDeg})`}
                  opacity={isBeingDragged ? 0.55 : 1}
                  pointerEvents={
                    isEyedropperMode
                      ? "none"
                      : isHammerMode
                        ? "auto"
                        : isStructureTool || activePlacementType
                          ? "none"
                          : undefined
                  }
                  style={{
                    cursor: isHammerMode
                      ? "crosshair"
                      : editableStructure && activeTool === "select"
                        ? isSel
                          ? "grab"
                          : "pointer"
                        : undefined,
                  }}
                  onPointerDown={(ev) => {
                    if (
                      !editableStructure ||
                      activeTool !== "select" ||
                      !isSel ||
                      ev.button !== 0
                    ) {
                      return;
                    }
                    ev.stopPropagation();
                    panDragRef.current = null;
                    const raw = clientToWorld(ev.clientX, ev.clientY);
                    draggingBlockRef.current = {
                      block: blk,
                      startX: raw.x,
                      startZ: raw.z,
                    };
                  }}
                  onClick={(ev) => {
                    if (isHammerMode) {
                      ev.stopPropagation();
                      onFloorChange(
                        deleteStructureFromFloor(floor, {
                          kind: "block",
                          id: blk.id,
                        }),
                      );
                      return;
                    }
                    if (!editableStructure || activeTool !== "select") return;
                    ev.stopPropagation();
                    setSelectedStructureId({ kind: "block", id: blk.id });
                  }}
                >
                  {blk.kind === "block-cylinder" && (
                    <ellipse
                      cx={0}
                      cy={0}
                      rx={hw}
                      ry={hd}
                      fill={STRUCTURE_2D_COLORS.blockFill}
                      stroke={isSel ? "#22C55E" : STRUCTURE_2D_COLORS.block}
                      strokeWidth={isSel ? 0.12 : 0.08}
                    />
                  )}
                  {blk.kind === "block-prism" && (
                    <polygon
                      points={`0,${-hd} ${hw},${hd} ${-hw},${hd}`}
                      fill={STRUCTURE_2D_COLORS.blockFill}
                      stroke={isSel ? "#22C55E" : STRUCTURE_2D_COLORS.block}
                      strokeWidth={isSel ? 0.12 : 0.08}
                    />
                  )}
                  {(blk.kind === "block-cube" || blk.kind === "block-ramp") && (
                    <rect
                      x={-hw}
                      y={-hd}
                      width={displayBlock.width}
                      height={displayBlock.depth}
                      fill={STRUCTURE_2D_COLORS.blockFill}
                      stroke={isSel ? "#22C55E" : STRUCTURE_2D_COLORS.block}
                      strokeWidth={isSel ? 0.12 : 0.08}
                    />
                  )}
                </g>
              );
            })}

            {/* Stairs */}
            {(floor.stairs ?? []).map((st) => {
              const isBeingDragged = stairDragPreview?.id === st.id;
              const displayStair =
                isBeingDragged && stairDragPreview ? stairDragPreview : st;
              const stairW = displayStair.width || DEFAULT_STAIR_WIDTH;
              const { flights, landings } = decomposeStairParts(displayStair);
              const isSel =
                selectedStructureId?.kind === "stair" &&
                selectedStructureId.id === st.id;
              return (
                <g
                  key={st.id}
                  opacity={isBeingDragged ? 0.55 : 1}
                  pointerEvents={
                    isEyedropperMode
                      ? "none"
                      : isHammerMode
                        ? "auto"
                        : isStructureTool || activePlacementType
                          ? "none"
                          : undefined
                  }
                  style={{
                    cursor: isHammerMode
                      ? "crosshair"
                      : editableStructure && activeTool === "select"
                        ? isSel
                          ? "grab"
                          : "pointer"
                        : undefined,
                  }}
                  onPointerDown={(ev) => {
                    if (
                      !editableStructure ||
                      activeTool !== "select" ||
                      !isSel ||
                      ev.button !== 0
                    ) {
                      return;
                    }
                    ev.stopPropagation();
                    panDragRef.current = null;
                    const raw = clientToWorld(ev.clientX, ev.clientY);
                    draggingStairRef.current = {
                      stair: st,
                      startX: raw.x,
                      startZ: raw.z,
                    };
                  }}
                  onClick={(ev) => {
                    if (isHammerMode) {
                      ev.stopPropagation();
                      onFloorChange(
                        deleteStructureFromFloor(floor, {
                          kind: "stair",
                          id: st.id,
                        }),
                      );
                      return;
                    }
                    if (!editableStructure || activeTool !== "select") return;
                    ev.stopPropagation();
                    setSelectedStructureId({ kind: "stair", id: st.id });
                  }}
                >
                  {flights.map((f, idx) => {
                    const dx = f.x2 - f.x1;
                    const dz = f.z2 - f.z1;
                    const len = Math.hypot(dx, dz);
                    if (len < 0.2) return null;
                    const angle = (Math.atan2(dz, dx) * 180) / Math.PI;
                    return (
                      <g
                        key={`stair-flight-${idx}`}
                        transform={`translate(${f.x1}, ${f.z1}) rotate(${angle})`}
                      >
                        <rect
                          x={0}
                          y={-stairW / 2}
                          width={len}
                          height={stairW}
                          fill={"rgba(100, 116, 139, 0.22)"}
                          stroke={
                            isSel ? "#22C55E" : "var(--chakra-colors-fg-muted)"
                          }
                          strokeWidth={isSel ? 0.12 : 0.08}
                        />
                        <line
                          x1={0.15}
                          y1={0}
                          x2={Math.max(0.25, len - 0.2)}
                          y2={0}
                          stroke={"var(--chakra-colors-fg-muted)"}
                          strokeWidth={0.08}
                        />
                        <polygon
                          points={`${len - 0.12},0 ${len - 0.4},-0.2 ${len - 0.4},0.2`}
                          fill={"var(--chakra-colors-fg-muted)"}
                        />
                      </g>
                    );
                  })}
                  {landings.map((l, idx) => (
                    <rect
                      key={`stair-landing-${idx}`}
                      transform={`translate(${l.cx}, ${l.cz}) rotate(${l.angleDeg})`}
                      x={-l.w / 2}
                      y={-l.d / 2}
                      width={l.w}
                      height={l.d}
                      fill={"rgba(100, 116, 139, 0.22)"}
                      stroke={
                        isSel ? "#22C55E" : "var(--chakra-colors-fg-muted)"
                      }
                      strokeWidth={isSel ? 0.12 : 0.08}
                    />
                  ))}
                </g>
              );
            })}

            {/* Walls & Fences */}
            {floor.segments.map((seg) => {
              const isFence = seg.kind === "fence";
              const isGlassWall = seg.kind === "glass-wall";
              const isSel =
                selectedStructureId?.kind === "segment" &&
                selectedStructureId.id === seg.id;
              const angleDeg =
                (Math.atan2(seg.z2 - seg.z1, seg.x2 - seg.x1) * 180) / Math.PI;

              return (
                <g key={seg.id}>
                  <line
                    x1={seg.x1}
                    y1={seg.z1}
                    x2={seg.x2}
                    y2={seg.z2}
                    stroke={
                      isSel
                        ? "#22C55E"
                        : isGlassWall
                          ? STRUCTURE_2D_COLORS.glassWall
                          : isFence
                            ? "var(--chakra-colors-fg-subtle)"
                            : "var(--chakra-colors-fg-muted)"
                    }
                    strokeWidth={isFence ? 0.14 : 0.24}
                    strokeDasharray={isFence ? "0.28 0.2" : undefined}
                    strokeLinecap={"round"}
                    pointerEvents={
                      isEyedropperMode
                        ? "none"
                        : isHammerMode
                          ? "auto"
                          : isStructureTool || activePlacementType
                            ? "none"
                            : undefined
                    }
                    style={{
                      cursor: isHammerMode
                        ? "crosshair"
                        : editableStructure && activeTool === "select"
                          ? "grab"
                          : undefined,
                    }}
                    onClick={(ev) => {
                      if (isHammerMode) {
                        ev.stopPropagation();
                        onFloorChange(
                          deleteStructureFromFloor(floor, {
                            kind: "segment",
                            id: seg.id,
                          }),
                        );
                        return;
                      }
                      if (!editableStructure || activeTool !== "select") return;
                      ev.stopPropagation();
                      setSelectedStructureId({ kind: "segment", id: seg.id });
                    }}
                  />

                  {/* Door & Window openings */}
                  {(seg.openings ?? []).map((op) => {
                    const isOpBeingDragged =
                      openingDragPreview?.openingId === op.id;
                    if (isOpBeingDragged) return null;
                    const ox = seg.x1 + op.offsetRatio * (seg.x2 - seg.x1);
                    const oz = seg.z1 + op.offsetRatio * (seg.z2 - seg.z1);
                    const isOpSel =
                      selectedStructureId?.kind === "opening" &&
                      selectedStructureId.id === op.id;

                    return (
                      <g
                        key={op.id}
                        transform={`translate(${ox}, ${oz}) rotate(${angleDeg})`}
                        pointerEvents={
                          isHammerMode
                            ? "auto"
                            : isStructureTool || activePlacementType
                              ? "none"
                              : undefined
                        }
                        style={{
                          cursor: isHammerMode
                            ? "crosshair"
                            : editableStructure && activeTool === "select"
                              ? isOpSel
                                ? "grab"
                                : "pointer"
                              : undefined,
                        }}
                        onPointerDown={(ev) => {
                          if (
                            !editableStructure ||
                            activeTool !== "select" ||
                            !isOpSel ||
                            ev.button !== 0
                          ) {
                            return;
                          }
                          ev.stopPropagation();
                          panDragRef.current = null;
                          draggingOpeningRef.current = {
                            kind: op.kind,
                            openingId: op.id,
                            origSegId: seg.id,
                            width: op.width,
                          };
                        }}
                        onClick={(ev) => {
                          if (isHammerMode) {
                            ev.stopPropagation();
                            onFloorChange(
                              deleteStructureFromFloor(floor, {
                                kind: "opening",
                                id: op.id,
                                parentId: seg.id,
                              }),
                            );
                            return;
                          }
                          if (!editableStructure || activeTool !== "select")
                            return;
                          ev.stopPropagation();
                          setSelectedStructureId({
                            kind: "opening",
                            id: op.id,
                            parentId: seg.id,
                          });
                        }}
                      >
                        <rect
                          x={
                            -(
                              op.width ??
                              (op.kind === "door"
                                ? DEFAULT_DOOR_WIDTH
                                : DEFAULT_WINDOW_WIDTH)
                            ) / 2
                          }
                          y={-0.16}
                          width={
                            op.width ??
                            (op.kind === "door"
                              ? DEFAULT_DOOR_WIDTH
                              : DEFAULT_WINDOW_WIDTH)
                          }
                          height={0.32}
                          fill={
                            op.kind === "door"
                              ? STRUCTURE_2D_COLORS.doorFill
                              : STRUCTURE_2D_COLORS.windowFill
                          }
                          stroke={
                            isOpSel ? "#22C55E" : STRUCTURE_2D_COLORS.printWall
                          }
                          strokeWidth={isOpSel ? 0.1 : 0.05}
                          rx={0.04}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Dragged opening ghost preview in 2D */}
            {openingDragPreview && (
              <g
                transform={`translate(${openingDragPreview.x}, ${openingDragPreview.z}) rotate(${openingDragPreview.angleDeg})`}
                pointerEvents={"none"}
                opacity={0.65}
              >
                <rect
                  x={-openingDragPreview.width / 2}
                  y={-0.16}
                  width={openingDragPreview.width}
                  height={0.32}
                  fill={
                    openingDragPreview.kind === "door" ? "#FB923C" : "#38BDF8"
                  }
                  stroke={"#22C55E"}
                  strokeWidth={0.1}
                  rx={0.04}
                />
              </g>
            )}

            {/* Draft line preview for wall/fence/stair */}
            {stairDraftPoints.length > 0 && activeTool === "stair" && (
              <polyline
                points={[...stairDraftPoints, ...(hoverPt ? [hoverPt] : [])]
                  .map((p) => `${p.x},${p.z}`)
                  .join(" ")}
                fill={"none"}
                stroke={"#2563eb"}
                strokeWidth={1.0}
                strokeOpacity={0.35}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
              />
            )}

            {draftStart && hoverPt && isStructureTool && (
              <g pointerEvents={"none"}>
                <line
                  x1={draftStart.x}
                  y1={draftStart.z}
                  x2={hoverPt.x}
                  y2={hoverPt.z}
                  stroke={"#22C55E"}
                  strokeWidth={0.14}
                  strokeDasharray={"0.25 0.2"}
                />
                <circle
                  cx={draftStart.x}
                  cy={draftStart.z}
                  r={0.22}
                  fill={"#22C55E"}
                />
                <circle
                  cx={hoverPt.x}
                  cy={hoverPt.z}
                  r={0.18}
                  fill={"#22C55E"}
                />
                <g
                  transform={`translate(${(draftStart.x + hoverPt.x) / 2}, ${(draftStart.z + hoverPt.z) / 2}) rotate(${-panZoom.rotationDeg}) scale(${viewW / 800})`}
                >
                  <text
                    x={0}
                    y={-12}
                    textAnchor={"middle"}
                    fontSize={14}
                    fill={"#22C55E"}
                    fontWeight={700}
                  >
                    {`${draftLength.toFixed(1)}m`}
                  </text>
                </g>
              </g>
            )}

            {/* Opening hover preview */}
            {openingPreview && (
              <g
                transform={`translate(${openingPreview.x}, ${openingPreview.z}) rotate(${openingPreview.angleDeg})`}
                pointerEvents={"none"}
              >
                <rect
                  x={-activeOpeningWidth / 2}
                  y={-0.18}
                  width={activeOpeningWidth}
                  height={0.36}
                  fill={openingPreview.valid ? "#22C55E" : "#EF4444"}
                  fillOpacity={0.75}
                  rx={0.05}
                />
              </g>
            )}

            {/* Custom Floor / Wall Polygon Draft Preview */}
            {isStructureTool && isPolygonTool && polygonDraft.length > 0 && (
              <g pointerEvents={"none"}>
                {polygonDraft.length >= 2 && (
                  <polygon
                    points={[...polygonDraft, ...(hoverPt ? [hoverPt] : [])]
                      .map((p) => `${p.x},${p.z}`)
                      .join(" ")}
                    fill={
                      activeTool === "wall-box"
                        ? "rgba(34, 197, 94, 0.06)"
                        : "rgba(34, 197, 94, 0.16)"
                    }
                    stroke={"#22C55E"}
                    strokeWidth={activeTool === "wall-box" ? 0.22 : 0.1}
                    strokeDasharray={
                      activeTool === "wall-box" ? undefined : "0.25 0.15"
                    }
                  />
                )}
                {polygonDraft.length === 1 && hoverPt && (
                  <line
                    x1={polygonDraft[0].x}
                    y1={polygonDraft[0].z}
                    x2={hoverPt.x}
                    y2={hoverPt.z}
                    stroke={"#22C55E"}
                    strokeWidth={activeTool === "wall-box" ? 0.22 : 0.1}
                    strokeDasharray={
                      activeTool === "wall-box" ? undefined : "0.25 0.15"
                    }
                  />
                )}
                {polygonDraft.map((p, idx) => (
                  <circle
                    key={`poly-pt-${idx}`}
                    cx={p.x}
                    cy={p.z}
                    r={
                      idx === 0 &&
                      polygonDraft.length >= 3 &&
                      hoverPt &&
                      Math.hypot(hoverPt.x - p.x, hoverPt.z - p.z) <= 0.45
                        ? 0.28
                        : 0.14
                    }
                    fill={idx === 0 ? "#16A34A" : "#22C55E"}
                    stroke={"#FFFFFF"}
                    strokeWidth={0.05}
                  />
                ))}
              </g>
            )}

            {hoverPt &&
              isStructureTool &&
              (() => {
                const bk = toolToBlockKind(activeTool);
                if (!bk) return null;
                const matchedTpl =
                  eyedropperBlockTemplate?.kind === bk
                    ? eyedropperBlockTemplate
                    : null;
                const bw =
                  matchedTpl?.width ?? (bk === "block-ramp" ? 2.0 : 1.0);
                const bd = matchedTpl?.depth ?? 1.0;
                const rotDeg = matchedTpl
                  ? (-matchedTpl.rotationY * 180) / Math.PI
                  : 0;
                return (
                  <g
                    transform={`translate(${hoverPt.x}, ${hoverPt.z}) rotate(${rotDeg})`}
                    pointerEvents={"none"}
                    opacity={0.65}
                  >
                    {bk === "block-cylinder" && (
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={bw / 2}
                        ry={bd / 2}
                        fill={"rgba(34, 197, 94, 0.22)"}
                        stroke={"#22C55E"}
                        strokeWidth={0.08}
                        strokeDasharray={"0.18 0.12"}
                      />
                    )}
                    {bk === "block-prism" && (
                      <polygon
                        points={`0,${-bd / 2} ${bw / 2},${bd / 2} ${-bw / 2},${bd / 2}`}
                        fill={"rgba(34, 197, 94, 0.22)"}
                        stroke={"#22C55E"}
                        strokeWidth={0.08}
                        strokeDasharray={"0.18 0.12"}
                      />
                    )}
                    {(bk === "block-cube" || bk === "block-ramp") && (
                      <rect
                        x={-bw / 2}
                        y={-bd / 2}
                        width={bw}
                        height={bd}
                        fill={"rgba(34, 197, 94, 0.22)"}
                        stroke={"#22C55E"}
                        strokeWidth={0.08}
                        strokeDasharray={"0.18 0.12"}
                      />
                    )}
                  </g>
                );
              })()}

            {/* Stair hover ghost preview */}
            {stairHoverPreview &&
              (() => {
                const stairW = stairHoverPreview.width || DEFAULT_STAIR_WIDTH;
                const { flights, landings } =
                  decomposeStairParts(stairHoverPreview);
                return (
                  <g pointerEvents={"none"} opacity={0.65}>
                    {flights.map((f, idx) => {
                      const dx = f.x2 - f.x1;
                      const dz = f.z2 - f.z1;
                      const len = Math.hypot(dx, dz);
                      if (len < 0.2) return null;
                      const angle = (Math.atan2(dz, dx) * 180) / Math.PI;
                      return (
                        <g
                          key={`stair-ghost-flight-${idx}`}
                          transform={`translate(${f.x1}, ${f.z1}) rotate(${angle})`}
                        >
                          <rect
                            x={0}
                            y={-stairW / 2}
                            width={len}
                            height={stairW}
                            fill={"rgba(100, 116, 139, 0.22)"}
                            stroke={"var(--chakra-colors-fg-muted)"}
                            strokeWidth={0.08}
                            strokeDasharray={"0.2 0.14"}
                          />
                          <line
                            x1={0.15}
                            y1={0}
                            x2={Math.max(0.25, len - 0.2)}
                            y2={0}
                            stroke={"var(--chakra-colors-fg-muted)"}
                            strokeWidth={0.08}
                            strokeDasharray={"0.2 0.14"}
                          />
                          <polygon
                            points={`${len - 0.12},0 ${len - 0.4},-0.2 ${len - 0.4},0.2`}
                            fill={"var(--chakra-colors-fg-muted)"}
                          />
                        </g>
                      );
                    })}
                    {landings.map((l, idx) => (
                      <rect
                        key={`stair-ghost-landing-${idx}`}
                        transform={`translate(${l.cx}, ${l.cz}) rotate(${l.angleDeg})`}
                        x={-l.w / 2}
                        y={-l.d / 2}
                        width={l.w}
                        height={l.d}
                        fill={"rgba(100, 116, 139, 0.22)"}
                        stroke={"var(--chakra-colors-fg-muted)"}
                        strokeWidth={0.08}
                        strokeDasharray={"0.2 0.14"}
                      />
                    ))}
                  </g>
                );
              })()}

            {isStructureTool && activeTool === "label" && hoverPt && (
              <g
                transform={`translate(${hoverPt.x}, ${hoverPt.z}) rotate(${-panZoom.rotationDeg}) scale(${labelInvScale})`}
                pointerEvents={"none"}
                opacity={0.75}
              >
                <rect
                  x={-28}
                  y={-12}
                  width={56}
                  height={24}
                  rx={12}
                  fill={STRUCTURE_2D_COLORS.labelFill}
                  stroke={"#22C55E"}
                  strokeWidth={1.5}
                  strokeDasharray={"4 3"}
                />
                <text
                  x={0}
                  y={0.5}
                  textAnchor={"middle"}
                  dominantBaseline={"middle"}
                  fontSize={12}
                  fontWeight={600}
                  fill={"#16A34A"}
                >
                  {t["floorplan.default_label_prefix"]()}
                </text>
              </g>
            )}

            {/* Room / Area Labels */}
            {showLabels &&
              (floor.labels ?? []).map((lbl) => {
                const isBeingDragged = labelDragPreview?.id === lbl.id;
                const displayLabel =
                  isBeingDragged && labelDragPreview ? labelDragPreview : lbl;
                const isSel =
                  selectedStructureId?.kind === "label" &&
                  selectedStructureId.id === lbl.id;
                const isFocused =
                  focusRequest?.floorId === floor.id &&
                  focusRequest?.labelId === lbl.id;
                const text = displayLabel.text.trim() || "Area";
                const pillW = Math.max(48, text.length * 7.5 + 20);
                const pillH = 24;
                return (
                  <g
                    key={lbl.id}
                    transform={`translate(${displayLabel.x}, ${displayLabel.z}) rotate(${-panZoom.rotationDeg}) scale(${labelInvScale})`}
                    opacity={isBeingDragged ? 0.55 : 1}
                    pointerEvents={
                      isEyedropperMode
                        ? "none"
                        : isHammerMode
                          ? "auto"
                          : isStructureTool || activePlacementType
                            ? "none"
                            : undefined
                    }
                    style={{
                      cursor: isHammerMode
                        ? "crosshair"
                        : editableStructure && activeTool === "select"
                          ? isSel
                            ? "grab"
                            : "pointer"
                          : undefined,
                    }}
                    onPointerDown={(ev) => {
                      if (
                        !editableStructure ||
                        activeTool !== "select" ||
                        !isSel ||
                        ev.button !== 0
                      ) {
                        return;
                      }
                      ev.stopPropagation();
                      panDragRef.current = null;
                      const raw = clientToWorld(ev.clientX, ev.clientY);
                      draggingLabelRef.current = {
                        label: lbl,
                        startX: raw.x,
                        startZ: raw.z,
                      };
                    }}
                    onClick={(ev) => {
                      if (isHammerMode) {
                        ev.stopPropagation();
                        onFloorChange(
                          deleteStructureFromFloor(floor, {
                            kind: "label",
                            id: lbl.id,
                          }),
                        );
                        return;
                      }
                      if (!editableStructure || activeTool !== "select") return;
                      ev.stopPropagation();
                      setSelectedStructureId({ kind: "label", id: lbl.id });
                    }}
                  >
                    <rect
                      x={-pillW / 2}
                      y={-pillH / 2}
                      width={pillW}
                      height={pillH}
                      rx={pillH / 2}
                      fill={STRUCTURE_2D_COLORS.labelFill}
                      stroke={
                        isSel || isFocused
                          ? "#22C55E"
                          : STRUCTURE_2D_COLORS.labelBorder
                      }
                      strokeWidth={isSel || isFocused ? 2 : 1}
                    />
                    <text
                      x={0}
                      y={0.5}
                      textAnchor={"middle"}
                      dominantBaseline={"middle"}
                      fontSize={12}
                      fontWeight={600}
                      fill={STRUCTURE_2D_COLORS.label}
                    >
                      {text}
                    </text>
                  </g>
                );
              })}

            {/* Objects & Cluster Stacks (locked/non-interactive in Structure or Placement mode) */}
            <g
              opacity={
                editableStructure && !isHammerMode && !isEyedropperMode
                  ? 0.35
                  : 1
              }
              style={{
                pointerEvents: isEyedropperMode
                  ? "none"
                  : isHammerMode
                    ? "auto"
                    : editableStructure || activePlacementType
                      ? "none"
                      : "auto",
              }}
            >
              {clusters.map((cluster) => {
                const isMulti = cluster.objects.length > 1;
                const isExpanded = expandedClusterId === cluster.id;

                if (isMulti && isExpanded) {
                  const offsets = getSpiderfyOffsets(cluster.objects.length);
                  const topFirst = [...cluster.objects].reverse();
                  return (
                    <g key={cluster.id}>
                      <circle
                        cx={cluster.x}
                        cy={cluster.z}
                        r={0.16}
                        fill={"#475569"}
                      />
                      {topFirst.map((obj, idx) => {
                        const off = offsets[idx];
                        const ox = cluster.x + off.dx;
                        const oz = cluster.z + off.dz;
                        const tpl = templateMap.get(obj.type);
                        const isSel = obj.id === selectedObjectId;
                        return (
                          <g key={obj.id}>
                            <line
                              x1={cluster.x}
                              y1={cluster.z}
                              x2={ox}
                              y2={oz}
                              stroke={"#94A3B8"}
                              strokeWidth={0.06}
                            />
                            <g
                              transform={`translate(${ox}, ${oz})`}
                              style={{
                                cursor: isHammerMode ? "crosshair" : "pointer",
                              }}
                              onClick={(ev) => {
                                if (isHammerMode) {
                                  ev.stopPropagation();
                                  onDeleteObject?.(obj.id);
                                  return;
                                }
                                if (editableStructure) return;
                                ev.stopPropagation();
                                onSelectObject(obj.id);
                              }}
                            >
                              {isSel && (
                                <circle
                                  r={0.62}
                                  fill={"none"}
                                  stroke={"#22C55E"}
                                  strokeWidth={0.12}
                                />
                              )}
                              {renderSvgShape(
                                tpl?.shape ?? "circle",
                                getObjectColor(obj),
                                0.38,
                              )}
                              <title>
                                {obj.label || tpl?.label || obj.type}
                              </title>
                            </g>
                          </g>
                        );
                      })}
                    </g>
                  );
                }

                return (
                  <g key={cluster.id}>
                    {cluster.objects.map((obj, idx) => {
                      const tpl = templateMap.get(obj.type);
                      const isSel = obj.id === selectedObjectId;
                      const stepZ = 0.42;
                      const offsetZ = isMulti
                        ? -((idx - (cluster.objects.length - 1) / 2) * stepZ)
                        : 0;
                      return (
                        <g
                          key={obj.id}
                          transform={`translate(${cluster.x}, ${cluster.z + offsetZ})`}
                          style={{
                            cursor: isHammerMode
                              ? "crosshair"
                              : editableObjects && isSel
                                ? "grab"
                                : "pointer",
                          }}
                          onPointerDown={(ev) => {
                            if (
                              !editableObjects ||
                              activePlacementType ||
                              !isSel ||
                              ev.button !== 0
                            )
                              return;
                            ev.stopPropagation();
                            panDragRef.current = null;
                            draggingObjectRef.current = obj.id;
                            setDraggingObjectId(obj.id);
                          }}
                          onClick={(ev) => {
                            if (isHammerMode) {
                              ev.stopPropagation();
                              onDeleteObject?.(obj.id);
                              return;
                            }
                            if (editableStructure) return;
                            ev.stopPropagation();
                            if (isMulti && !isExpanded) {
                              setExpandedClusterId(cluster.id);
                            }
                            onSelectObject(obj.id);
                          }}
                        >
                          {isSel && (
                            <circle
                              r={0.62}
                              fill={"none"}
                              stroke={"#22C55E"}
                              strokeWidth={0.12}
                            />
                          )}
                          {renderSvgShape(
                            tpl?.shape ?? "circle",
                            getObjectColor(obj),
                            0.42,
                          )}
                          <title>{obj.label || tpl?.label || obj.type}</title>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </g>
          </g>

          {/* Hammer / Eyedropper mode green hover indicator underneath target */}
          {(isHammerMode || isEyedropperMode) && hammerHover && (
            <g
              transform={`translate(${hammerHover.x}, ${hammerHover.z}) rotate(${hammerHover.angleDeg})`}
              pointerEvents={"none"}
            >
              <rect
                x={-hammerHover.w / 2}
                y={-hammerHover.d / 2}
                width={hammerHover.w}
                height={hammerHover.d}
                fill={"rgba(16, 185, 129, 0.16)"}
                stroke={"#10B981"}
                strokeWidth={0.1}
              />
            </g>
          )}
        </g>
      </svg>

      {/* Top-Left Compass & Reset Pan/Zoom */}
      <HStack
        pos={"absolute"}
        top={3}
        left={3}
        zIndex={10}
        gap={1}
        align={"center"}
      >
        <FloorplanCompass
          northAngleDeg={northAngleDeg}
          cameraAzimuthDeg={panZoom.rotationDeg}
          onNorthAngleChange={onNorthAngleChange}
        />

        {(panZoom.zoom !== 1 ||
          panZoom.panX !== 0 ||
          panZoom.panZ !== 0 ||
          panZoom.rotationDeg !== 0) && (
          <Box layerStyle={"glass"} p={1} rounded={"full"}>
            <IconButton
              size={"xs"}
              layerStyle={"glassGhost"}
              rounded={"full"}
              aria-label={t["floorplan.reset_2d"]()}
              tooltip={t["floorplan.reset_2d"]()}
              onClick={() => {
                const next = { panX: 0, panZ: 0, zoom: 1, rotationDeg: 0 };
                dirtyCameraRef.current = false;
                setPanZoom(next);
                onCameraStateChangeRef.current?.(next);
              }}
            >
              <AppIcon icon={ArrowCounterClockwiseIcon} />
            </IconButton>
          </Box>
        )}
      </HStack>

      {/* Top-Right Shared Space: Hint & Structure Toolbar */}
      <VStack
        pos={"absolute"}
        top={3}
        right={3}
        zIndex={15}
        align={"end"}
        gap={2}
        pointerEvents={"none"}
      >
        {isMoveBuildingMode && (
          <Box
            bg={"blue.600"}
            color={"white"}
            rounded={"md"}
            px={2.5}
            py={1}
            pointerEvents={"none"}
          >
            <P fontSize={"xs"} fontWeight={"medium"}>
              {t["floorplan.move_building_hint"]()}
            </P>
          </Box>
        )}

        {!isMoveBuildingMode &&
          !isHammerMode &&
          !isEyedropperMode &&
          ((editableObjects && Boolean(activePlacementType)) ||
            isStructureTool) && (
            <Box
              bg={"bg.panel"}
              color={"fg"}
              borderWidth={"1px"}
              borderColor={"border.subtle"}
              shadow={"sm"}
              rounded={"md"}
              px={2.5}
              py={1}
              pointerEvents={"none"}
            >
              <P fontSize={"xs"} fontWeight={"medium"}>
                {activePlacementType
                  ? t["floorplan.placement_hint_2d"]({
                      label:
                        OBJECT_SSOT_REGISTRY[activePlacementType]?.label ??
                        templateMap.get(activePlacementType)?.label ??
                        activePlacementType,
                    })
                  : getStructureToolHint(activeTool, "2d")}
              </P>
            </Box>
          )}

        {!isMoveBuildingMode &&
          !isHammerMode &&
          !isEyedropperMode &&
          !activePlacementType &&
          !isStructureTool &&
          editableStructure &&
          selectedStructureId && (
            <Box pointerEvents={"auto"}>
              <FloorplanStructureToolbar
                selectedSegment={selectedSegment}
                selectedOpening={selectedOpening}
                selectedStair={selectedStair}
                selectedBlock={selectedBlock}
                selectedLabel={selectedLabel}
                onUpdateStair={(nextStair) =>
                  onFloorChange({
                    ...floor,
                    stairs: (floor.stairs ?? []).map((s) =>
                      s.id === nextStair.id ? nextStair : s,
                    ),
                  })
                }
                onUpdateBlock={(nextBlock) => {
                  const snappedPos = snapBlockToLotAndGrid(
                    nextBlock,
                    nextBlock.x,
                    nextBlock.z,
                    floor.width,
                    floor.depth,
                    isSnapEnabled ? STRUCTURE_GRID_SNAP_STEP : 0,
                  );
                  const alignedBlock = {
                    ...nextBlock,
                    x: snappedPos.x,
                    z: snappedPos.z,
                  };
                  onFloorChange({
                    ...floor,
                    blocks: (floor.blocks ?? []).map((b) =>
                      b.id === alignedBlock.id ? alignedBlock : b,
                    ),
                  });
                }}
                onUpdateLabel={(nextLabel) =>
                  onFloorChange({
                    ...floor,
                    labels: (floor.labels ?? []).map((l) =>
                      l.id === nextLabel.id ? nextLabel : l,
                    ),
                  })
                }
                onUpdateOpening={(nextOpening, segmentId) =>
                  onFloorChange({
                    ...floor,
                    segments: floor.segments.map((s) =>
                      s.id === segmentId
                        ? {
                            ...s,
                            openings: (s.openings ?? []).map((o) =>
                              o.id === nextOpening.id ? nextOpening : o,
                            ),
                          }
                        : s,
                    ),
                  })
                }
                onDelete={handleDeleteSelectedStructure}
                onClose={() => setSelectedStructureId(null)}
              />
            </Box>
          )}
      </VStack>

      {/* Bottom-Right Legend */}
      <Box pos={"absolute"} bottom={3} right={3} zIndex={5}>
        <FloorplanLegend
          catalog={catalog}
          objects={objects}
          hiddenTypes={hiddenTypes}
          onToggleType={(type) =>
            setHiddenTypes((prev) => ({ ...prev, [type]: !prev[type] }))
          }
        />
      </Box>
    </Box>
  );
};
