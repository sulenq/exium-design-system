// src/design-system/components/floorplan/contexts/floorplan.provider.tsx

import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_GRID_SNAP_STEP,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import {
  FloorplanActionsContext,
  FloorplanContext,
} from "@/design-system/components/floorplan/contexts/floorplan.context";
import { DEFAULT_FLOORPLAN_OBJECT_CATALOG } from "@/design-system/components/floorplan/constants/floorplan.objects.constants";
import type {
  EyedropperObjectTemplate,
  EyedropperPickTarget,
  EyedropperStairTemplate,
  FloorDecorativeBlock2D,
  FloorPlanData,
  Floorplan2DCameraState,
  Floorplan2DTool,
  Floorplan3DCameraState,
  FloorplanProps,
  FloorplanContextValue,
  FloorplanHistorySnapshot,
  FloorplanLabelFocusRequest,
  FloorplanObjectTemplate,
  FloorplanViewMode,
  FloorplanWallVisibility,
  PlacedFloorplanObject,
  SelectedStructureItem,
  SnapSurfaceResult,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  computeBuildingBounds,
  normalizeFloorsData,
  translateBuilding,
} from "@/design-system/components/floorplan/utils/floorplan.building.utils";
import {
  getStairwellHolesForFloor,
  resolveObjectSurfacePlacement,
  resolvePreservedObjectMove,
} from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import { createEyedropperStairTemplate } from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import {
  deleteStructureFromFloor,
  isTextEditingTarget,
} from "@/design-system/components/floorplan/utils/floorplan.structure-actions.utils";
import { Box } from "@/design-system/components/layout/box/box";
import { toast } from "@/design-system/components/toast";
import { P } from "@/design-system/components/typography/p/p";
import { usePrint } from "@/design-system/components/utilities/print-layout/print-layout";
import { t } from "@/shared/libs/i18n";
import { useEffect, useMemo, useState, type ReactNode } from "react";

export const FloorplanContextProvider = (
  props: FloorplanProps & { children: ReactNode },
) => {
  const {
    children,
    title = t["floorplan.default_title"](),
    defaultFloors = [],
    floors: controlledFloors,
    onFloorsChange,
    defaultObjects = [],
    objects: controlledObjects,
    onObjectsChange,
    catalog = DEFAULT_FLOORPLAN_OBJECT_CATALOG,
    activeFloorId: controlledFloorId,
    onActiveFloorChange,
    selectedObjectId: controlledSelectedId,
    onSelectedObjectChange,
    defaultViewMode = "3d",
    default2DConfig,
    default3DConfig,
    defaultViewOnly = false,
    viewOnly: controlledViewOnly,
    onViewOnlyChange,
    readOnly = false,
    canEditStructure = true,
    canEditObjects = true,
    gridSnapStep = DEFAULT_GRID_SNAP_STEP,
    isSnapEnabled: controlledSnapEnabled,
    defaultSnapEnabled = true,
    onSnapEnabledChange,
  } = props;

  // Hooks
  const { isPrinting, print } = usePrint();

  // States
  const [paletteTab, setPaletteTab] = useState<"objects" | "structure">(
    "objects",
  );
  const [internalFloors, setInternalFloors] = useState<FloorPlanData[]>(() =>
    normalizeFloorsData(defaultFloors),
  );
  const [internalObjects, setInternalObjects] =
    useState<PlacedFloorplanObject[]>(defaultObjects);
  const [internalFloorId, setInternalFloorId] = useState<string>(
    () => (controlledFloors ?? defaultFloors)[0]?.id ?? "",
  );
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null,
  );
  const [internalViewOnly, setInternalViewOnly] = useState(defaultViewOnly);
  const [internalSnapEnabled, setInternalSnapEnabled] =
    useState(defaultSnapEnabled);
  const [viewMode, setViewMode] = useState<FloorplanViewMode>(defaultViewMode);
  const [activeTool, setActiveTool] = useState<Floorplan2DTool>("select");
  const [activePlacementType, setActivePlacementType] = useState<string | null>(
    null,
  );
  const [openingWidth] = useState(DEFAULT_DOOR_WIDTH);
  const [northAngleDeg, setNorthAngleDeg] = useState(
    () =>
      (defaultViewMode === "2d"
        ? (default2DConfig?.northAngleDeg ?? default3DConfig?.northAngleDeg)
        : (default3DConfig?.northAngleDeg ?? default2DConfig?.northAngleDeg)) ??
      0,
  );
  const [isHammerMode, setIsHammerMode] = useState(false);
  const [isEyedropperMode, setIsEyedropperMode] = useState(false);
  const [eyedropperBlockTemplate, setEyedropperBlockTemplate] = useState<Pick<
    FloorDecorativeBlock2D,
    "kind" | "width" | "depth" | "height" | "elevation" | "rotationY"
  > | null>(null);
  const [eyedropperOpeningWidth, setEyedropperOpeningWidth] = useState<
    number | null
  >(null);
  const [eyedropperObjectTemplate, setEyedropperObjectTemplate] =
    useState<EyedropperObjectTemplate | null>(null);
  const [eyedropperStairTemplate, setEyedropperStairTemplate] =
    useState<EyedropperStairTemplate | null>(null);
  const clearEyedropperTemplates = () => {
    setEyedropperBlockTemplate(null);
    setEyedropperOpeningWidth(null);
    setEyedropperObjectTemplate(null);
    setEyedropperStairTemplate(null);
  };
  const [isMoveBuildingMode, setIsMoveBuildingMode] = useState(false);
  const [selectedStructure, setSelectedStructureState] =
    useState<SelectedStructureItem | null>(null);
  const [showLabels, setShowLabels] = useState(
    () =>
      (defaultViewMode === "2d"
        ? (default2DConfig?.showLabels ?? default3DConfig?.showLabels)
        : (default3DConfig?.showLabels ?? default2DConfig?.showLabels)) ??
      false,
  );
  const [focusRequest, setFocusRequest] =
    useState<FloorplanLabelFocusRequest | null>(null);
  const [undoStack, setUndoStack] = useState<FloorplanHistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<FloorplanHistorySnapshot[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [camera2D, setCamera2D] = useState<Floorplan2DCameraState>(() => ({
    panX: default2DConfig?.panX ?? 0,
    panZ: default2DConfig?.panZ ?? 0,
    zoom: default2DConfig?.zoom ?? 1,
    rotationDeg: default2DConfig?.rotationDeg ?? 0,
  }));
  const [camera3D, setCamera3D] = useState<Floorplan3DCameraState | null>(null);
  const [wallVisibility, setWallVisibility] = useState<FloorplanWallVisibility>(
    () => default3DConfig?.wallVisibility ?? "full",
  );

  // Derived Values
  const rawFloors = useMemo(
    () => normalizeFloorsData(controlledFloors ?? internalFloors),
    [controlledFloors, internalFloors],
  );
  const lotSize = useMemo(
    () => ({
      width: rawFloors[0]?.width ?? 16,
      depth: rawFloors[0]?.depth ?? 12,
    }),
    [rawFloors],
  );
  const floors = useMemo(
    () =>
      rawFloors.map((f) =>
        f.width === lotSize.width && f.depth === lotSize.depth
          ? f
          : { ...f, width: lotSize.width, depth: lotSize.depth },
      ),
    [rawFloors, lotSize.width, lotSize.depth],
  );
  const objects = controlledObjects ?? internalObjects;
  const activeFloorId = controlledFloorId ?? internalFloorId;
  const selectedObjectId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : internalSelectedId;
  const isViewOnly = readOnly || (controlledViewOnly ?? internalViewOnly);

  const editableStructure = !isViewOnly && canEditStructure;
  const editableObjects = !isViewOnly && canEditObjects;
  const hasAnyEditPermission =
    !readOnly && (canEditStructure || canEditObjects);
  const effectivePaletteTab: "objects" | "structure" =
    editableStructure && !editableObjects
      ? "structure"
      : editableObjects && !editableStructure
        ? "objects"
        : paletteTab;

  const activeFloor = useMemo(
    () => floors.find((f) => f.id === activeFloorId) ?? floors[0],
    [floors, activeFloorId],
  );
  const sortedFloors = useMemo(
    () => [...floors].sort((a, b) => a.level - b.level),
    [floors],
  );
  const activeFloorIndex = sortedFloors.findIndex(
    (f) => f.id === activeFloor?.id,
  );

  const floorObjects = useMemo(
    () =>
      activeFloor ? objects.filter((o) => o.floorId === activeFloor.id) : [],
    [objects, activeFloor],
  );

  const templateMap = useMemo(() => {
    const map = new Map<string, FloorplanObjectTemplate>();
    for (const tpl of catalog) map.set(tpl.type, tpl);
    return map;
  }, [catalog]);

  const selectedObject = useMemo(
    () => objects.find((o) => o.id === selectedObjectId) ?? null,
    [objects, selectedObjectId],
  );
  const selectedTemplate = useMemo(
    () => catalog.find((tpl) => tpl.type === selectedObject?.type),
    [catalog, selectedObject],
  );

  // Commit Helpers
  const commitFloors = (nextFloors: FloorPlanData[], pushUndo = false) => {
    if (pushUndo) {
      setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
      setRedoStack([]);
    }
    if (controlledFloors === undefined) setInternalFloors(nextFloors);
    onFloorsChange?.(nextFloors);
  };

  const commitObjects = (
    nextObjects: PlacedFloorplanObject[],
    pushUndo = true,
  ) => {
    if (pushUndo) {
      setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
      setRedoStack([]);
    }
    if (controlledObjects === undefined) setInternalObjects(nextObjects);
    onObjectsChange?.(nextObjects);
  };

  const selectObject = (id: string | null) => {
    if (controlledSelectedId === undefined) setInternalSelectedId(id);
    onSelectedObjectChange?.(id);
    if (id) {
      setSelectedStructureState(null);
    }
  };

  const setSelectedStructure = (item: SelectedStructureItem | null) => {
    setSelectedStructureState(item);
    if (item) {
      if (controlledSelectedId === undefined) setInternalSelectedId(null);
      onSelectedObjectChange?.(null);
    }
  };

  const handleSetActiveTool = (tool: Floorplan2DTool) => {
    setActiveTool(tool);
    setSelectedStructureState(null);
    if (tool !== "select") {
      selectObject(null);
    }
  };

  const handleSetActivePlacementType = (type: string | null) => {
    setActivePlacementType(type);
    setSelectedStructureState(null);
    if (type) {
      selectObject(null);
    }
  };

  const handleSetPaletteTab = (tab: "objects" | "structure") => {
    setPaletteTab(tab);
    setSelectedStructureState(null);
    selectObject(null);
  };

  const handleSetIsHammerMode = (next: boolean) => {
    setIsHammerMode(next);
    if (next) {
      setIsEyedropperMode(false);
      setSelectedStructureState(null);
      selectObject(null);
    }
  };

  const handleSetIsMoveBuildingMode = (next: boolean) => {
    setIsMoveBuildingMode(next);
    if (next) {
      setSelectedStructureState(null);
      selectObject(null);
    }
  };

  const selectFloor = (id: string) => {
    if (controlledFloorId === undefined) setInternalFloorId(id);
    onActiveFloorChange?.(id);
    selectObject(null);
    setSelectedStructureState(null);
  };

  const toggleViewOnly = (next: boolean) => {
    if (next) {
      setIsHammerMode(false);
      setIsMoveBuildingMode(false);
      setSelectedStructureState(null);
    }
    if (controlledViewOnly === undefined) setInternalViewOnly(next);
    onViewOnlyChange?.(next);
    if (next) {
      setActivePlacementType(null);
      selectObject(null);
    }
  };

  // Handlers
  const handleFloorChange = (nextFloor: FloorPlanData) => {
    const nextFloors = floors.map((f) =>
      f.id === nextFloor.id ? nextFloor : f,
    );
    commitFloors(nextFloors, true);
  };

  const pickEyedropperTarget = (target: EyedropperPickTarget) => {
    if (!activeFloor) return;
    if (target.kind === "object") {
      const obj = target.object;
      clearEyedropperTemplates();
      setEyedropperObjectTemplate({
        type: obj.type,
        rotationY: obj.rotationY ?? 0,
        elevationOffset: Math.max(
          0,
          Number((obj.y - activeFloor.elevationY).toFixed(2)),
        ),
        label: obj.label,
        status: obj.status,
        meta: obj.meta,
      });
      handleSetActivePlacementType(obj.type);
      setIsEyedropperMode(false);
      return;
    }

    const { item } = target;
    if (item.kind === "block") {
      const blk = (activeFloor.blocks ?? []).find((b) => b.id === item.id);
      if (!blk) return;
      clearEyedropperTemplates();
      setEyedropperBlockTemplate({
        kind: blk.kind,
        width: blk.width,
        depth: blk.depth,
        height: blk.height,
        elevation: blk.elevation,
        rotationY: blk.rotationY,
      });
      handleSetActiveTool(blk.kind);
      setIsEyedropperMode(false);
    } else if (item.kind === "stair") {
      const st = (activeFloor.stairs ?? []).find((s) => s.id === item.id);
      clearEyedropperTemplates();
      if (st) setEyedropperStairTemplate(createEyedropperStairTemplate(st));
      handleSetActiveTool(st?.shape ?? "stair");
      setIsEyedropperMode(false);
    } else if (item.kind === "opening") {
      const seg = activeFloor.segments.find((s) => s.id === item.parentId);
      const op = seg?.openings?.find((o) => o.id === item.id);
      clearEyedropperTemplates();
      if (op) {
        setEyedropperOpeningWidth(op.width);
        handleSetActiveTool(op.kind);
      }
      setIsEyedropperMode(false);
    } else if (item.kind === "segment") {
      const seg = activeFloor.segments.find((s) => s.id === item.id);
      clearEyedropperTemplates();
      if (seg) handleSetActiveTool(seg.kind);
      setIsEyedropperMode(false);
    } else if (item.kind === "label") {
      clearEyedropperTemplates();
      handleSetActiveTool("label");
      setIsEyedropperMode(false);
    }
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r.slice(-19), { floors, objects }]);
    commitFloors(prev.floors, false);
    commitObjects(prev.objects, false);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u.slice(-19), { floors, objects }]);
    commitFloors(next.floors, false);
    commitObjects(next.objects, false);
  };

  const handlePlaceObject3D = (type: string, snap: SnapSurfaceResult) => {
    if (!activeFloor) return;
    const tpl = templateMap.get(type);
    const copied =
      eyedropperObjectTemplate?.type === type ? eyedropperObjectTemplate : null;
    const nextObj: PlacedFloorplanObject = {
      id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      floorId: activeFloor.id,
      type,
      label: copied?.label ?? tpl?.label ?? type,
      x: snap.x,
      y: copied ? activeFloor.elevationY + copied.elevationOffset : snap.y,
      z: snap.z,
      rotationY: copied ? copied.rotationY : snap.rotationY,
      attachedTo: snap.attachedTo,
      status: copied?.status ?? "normal",
      meta: copied?.meta,
    };
    commitObjects([...objects, nextObj]);
  };

  const handlePlaceObject2D = (
    type: string,
    coords: { x: number; z: number },
  ) => {
    if (!activeFloor) return;
    const tpl = templateMap.get(type);
    if (!tpl) return;
    const snap = resolveObjectSurfacePlacement({
      x: coords.x,
      z: coords.z,
      floor: activeFloor,
      template: tpl,
      gridSnapStep,
      disableSnap: !(controlledSnapEnabled ?? internalSnapEnabled),
      stairwellHoles: getStairwellHolesForFloor(activeFloor, floors),
    });
    if (!snap.valid) return;
    handlePlaceObject3D(type, snap);
  };

  const handleMoveObject3D = (
    objectId: string,
    snap: SnapSurfaceResult,
    pushUndo = true,
  ) => {
    const existing = objects.find((o) => o.id === objectId);
    const tpl = existing ? templateMap.get(existing.type) : undefined;
    const targetFloor = existing
      ? floors.find((f) => f.id === existing.floorId)
      : undefined;
    const resolvedSnap =
      existing && tpl && targetFloor
        ? resolvePreservedObjectMove(existing, tpl, targetFloor, snap)
        : snap;
    commitObjects(
      objects.map((o) =>
        o.id === objectId
          ? {
              ...o,
              x: resolvedSnap.x,
              y: resolvedSnap.y,
              z: resolvedSnap.z,
              rotationY: resolvedSnap.rotationY,
              attachedTo: resolvedSnap.attachedTo,
              unattached: false,
            }
          : o,
      ),
      pushUndo,
    );
  };

  const handleMoveObject2D = (
    objectId: string,
    coords: { x: number; z: number },
  ) => {
    if (!activeFloor) return;
    const target = objects.find((o) => o.id === objectId);
    const tpl = target ? templateMap.get(target.type) : undefined;
    if (!target || !tpl) return;

    const snap = resolveObjectSurfacePlacement({
      x: coords.x,
      z: coords.z,
      floor: activeFloor,
      template: tpl,
      gridSnapStep,
      disableSnap: !(controlledSnapEnabled ?? internalSnapEnabled),
      stairwellHoles: getStairwellHolesForFloor(activeFloor, floors),
    });
    if (!snap.valid) return;
    handleMoveObject3D(objectId, snap);
  };

  const handleRotateObject = (objectId: string) => {
    const target = objects.find((o) => o.id === objectId);
    if (!target) return;
    commitObjects(
      objects.map((o) =>
        o.id === objectId
          ? { ...o, rotationY: (o.rotationY ?? 0) - Math.PI / 4 }
          : o,
      ),
    );
  };

  const handleDuplicateObject = (objectId: string) => {
    const src = objects.find((o) => o.id === objectId);
    if (!src) return;
    const copy: PlacedFloorplanObject = {
      ...src,
      id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Number((src.x + 0.5).toFixed(2)),
      z: Number((src.z + 0.5).toFixed(2)),
    };
    commitObjects([...objects, copy]);
    selectObject(copy.id);
  };

  const handleDeleteObject = (objectId: string) => {
    commitObjects(objects.filter((o) => o.id !== objectId));
    if (selectedObjectId === objectId) selectObject(null);
  };

  const handleUpdateObjectElevation = (objectId: string, elevation: number) => {
    const target = objects.find((o) => o.id === objectId);
    if (!target) return;
    const targetFloor = floors.find((f) => f.id === target.floorId);
    const baseY = targetFloor?.elevationY ?? activeFloor?.elevationY ?? 0;
    commitObjects(
      objects.map((o) =>
        o.id === objectId ? { ...o, y: baseY + Math.max(0, elevation) } : o,
      ),
    );
  };

  const handleUpdateObjectRotation = (objectId: string, rotationY: number) => {
    commitObjects(
      objects.map((o) => (o.id === objectId ? { ...o, rotationY } : o)),
    );
  };

  const handleUpdateObjectLabel = (objectId: string, label: string) => {
    commitObjects(
      objects.map((o) => (o.id === objectId ? { ...o, label } : o)),
    );
  };

  const handleUpdateObjectMeta = (
    objectId: string,
    meta: Record<string, unknown>,
  ) => {
    commitObjects(objects.map((o) => (o.id === objectId ? { ...o, meta } : o)));
  };

  const handleLotSizeChange = (width: number, depth: number) => {
    const nextW = Math.max(4, width);
    const nextD = Math.max(4, depth);
    const bounds = computeBuildingBounds(floors, objects);

    if (bounds && (nextW < bounds.width || nextD < bounds.depth)) {
      toast.error(
        `Dimensi tanah minimal ${Math.ceil(bounds.width)} × ${Math.ceil(bounds.depth)} sesuai ukuran bangunan.`,
      );
      return;
    }

    if (bounds) {
      const hw = nextW / 2;
      const hd = nextD / 2;
      const dx =
        bounds.minX < -hw
          ? -hw - bounds.minX
          : bounds.maxX > hw
            ? hw - bounds.maxX
            : 0;
      const dz =
        bounds.minZ < -hd
          ? -hd - bounds.minZ
          : bounds.maxZ > hd
            ? hd - bounds.maxZ
            : 0;

      if (dx !== 0 || dz !== 0) {
        const moved = translateBuilding(floors, objects, dx, dz);
        commitFloors(
          moved.floors.map((f) => ({ ...f, width: nextW, depth: nextD })),
          true,
        );
        commitObjects(moved.objects, true);
        return;
      }
    }

    commitFloors(
      floors.map((f) => ({ ...f, width: nextW, depth: nextD })),
      true,
    );
  };

  const handleMoveBuilding = (dx: number, dz: number) => {
    if (dx === 0 && dz === 0) return;
    setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
    setRedoStack([]);
    const moved = translateBuilding(floors, objects, dx, dz);
    commitFloors(moved.floors, false);
    commitObjects(moved.objects, false);
  };

  const handleBulldozeFloor = () => {
    if (!activeFloor) return;
    setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
    setRedoStack([]);
    const nextFloors = floors.map((f) =>
      f.id === activeFloor.id
        ? {
            ...f,
            segments: [],
            stairs: [],
            blocks: [],
            labels: [],
            floorPolygons: [],
          }
        : f,
    );
    const nextObjects = objects.filter((o) => o.floorId !== activeFloor.id);
    commitFloors(nextFloors, false);
    commitObjects(nextObjects, false);
    selectObject(null);
  };

  // Global keyboard shortcuts with text-input focus guard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextEditingTarget(e.target)) return;

      if (e.key === "Escape") {
        setIsHammerMode(false);
        setIsEyedropperMode(false);
        setIsMoveBuildingMode(false);
        setActivePlacementType(null);
        setActiveTool("select");
        setSelectedStructureState(null);
        if (controlledSelectedId === undefined) setInternalSelectedId(null);
        onSelectedObjectChange?.(null);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (editableObjects && selectedObjectId) {
          const nextObjs = objects.filter((o) => o.id !== selectedObjectId);
          if (controlledObjects === undefined) setInternalObjects(nextObjs);
          onObjectsChange?.(nextObjs);
          if (controlledSelectedId === undefined) setInternalSelectedId(null);
          onSelectedObjectChange?.(null);
        } else if (editableStructure && selectedStructure && activeFloor) {
          const nextFloor = deleteStructureFromFloor(
            activeFloor,
            selectedStructure,
          );
          const nextFloors = floors.map((f) =>
            f.id === nextFloor.id ? nextFloor : f,
          );
          setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
          setRedoStack([]);
          if (controlledFloors === undefined) setInternalFloors(nextFloors);
          onFloorsChange?.(nextFloors);
          setSelectedStructureState(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    editableObjects,
    editableStructure,
    selectedObjectId,
    selectedStructure,
    activeFloor,
    floors,
    objects,
    controlledFloors,
    controlledSelectedId,
    controlledObjects,
    onFloorsChange,
    onObjectsChange,
    onSelectedObjectChange,
  ]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  const toggleFullscreen = () => setIsFullscreen((prev) => !prev);

  const default3DDist = useMemo(() => {
    const tanHalfV = Math.tan((20 * Math.PI) / 180);
    return Math.max(32, (((lotSize.depth / 2) * 0.68 + 1.8) * 1.45) / tanHalfV);
  }, [lotSize.depth]);

  const handleCamera2DChange = (next2D: Floorplan2DCameraState) => {
    setCamera2D(next2D);
    const isReset =
      Math.abs(next2D.panX) < 1e-4 &&
      Math.abs(next2D.panZ) < 1e-4 &&
      Math.abs(next2D.zoom - 1) < 1e-4 &&
      Math.abs(next2D.rotationDeg) < 1e-4;
    if (isReset) {
      setCamera3D(null);
      return;
    }
    setCamera3D((prev3D) => {
      const baseDist = prev3D?.defaultDist ?? default3DDist;
      const maxDist = Math.max(96, baseDist * 2.8);
      const tanHalfV = Math.tan((20 * Math.PI) / 180);
      const vw = next2D.viewportWidth;
      const vh = next2D.viewportHeight;
      let nextDist: number;
      if (vw && vh && vw > 0 && vh > 0) {
        const baseViewW = lotSize.width + 5;
        const baseViewH = lotSize.depth + 5;
        const ppm2D = Math.min(
          (vw * next2D.zoom) / baseViewW,
          (vh * next2D.zoom) / baseViewH,
        );
        nextDist = Math.max(
          5,
          Math.min(maxDist, vh / (2 * Math.max(ppm2D, 0.1) * tanHalfV)),
        );
      } else {
        nextDist = Math.max(
          5,
          Math.min(maxDist, baseDist / Math.max(next2D.zoom, 0.25)),
        );
      }
      let sinPhi = 0.774;
      let cosPhi = 0.633;
      let targetY = (activeFloor?.elevationY ?? 0) + 0.8;
      let elevY = activeFloor?.elevationY ?? 0;
      if (prev3D) {
        const dx = prev3D.position[0] - prev3D.target[0];
        const dy = prev3D.position[1] - prev3D.target[1];
        const dz = prev3D.position[2] - prev3D.target[2];
        const prevDist = Math.hypot(dx, dy, dz);
        if (prevDist > 1e-4) {
          sinPhi = Math.hypot(dx, dz) / prevDist;
          cosPhi = dy / prevDist;
        }
        targetY = prev3D.target[1];
        elevY = prev3D.elevationY;
      }
      const thetaRad = (next2D.rotationDeg * Math.PI) / 180;
      const horiz = nextDist * sinPhi;
      const vert = nextDist * cosPhi;
      return {
        position: [
          next2D.panX + Math.sin(thetaRad) * horiz,
          targetY + vert,
          next2D.panZ + Math.cos(thetaRad) * horiz,
        ],
        target: [next2D.panX, targetY, next2D.panZ],
        elevationY: elevY,
        defaultDist: baseDist,
        isCameraMoved: true,
        viewportWidth: vw,
        viewportHeight: vh,
      };
    });
  };

  const handleCamera3DChange = (next3D: Floorplan3DCameraState | null) => {
    setCamera3D(next3D);
    if (!next3D) {
      setCamera2D({ panX: 0, panZ: 0, zoom: 1, rotationDeg: 0 });
      return;
    }
    const dx = next3D.position[0] - next3D.target[0];
    const dy = next3D.position[1] - next3D.target[1];
    const dz = next3D.position[2] - next3D.target[2];
    const dist = Math.hypot(dx, dy, dz) || next3D.defaultDist;
    const horiz = Math.hypot(dx, dz);
    const tanHalfV = Math.tan((20 * Math.PI) / 180);
    const vw = next3D.viewportWidth;
    const vh = next3D.viewportHeight;
    let rawZoom: number;
    if (vw && vh && vw > 0 && vh > 0) {
      const ppm3D = vh / (2 * Math.max(dist, 0.5) * tanHalfV);
      const baseViewW = lotSize.width + 5;
      const baseViewH = lotSize.depth + 5;
      rawZoom = ppm3D * Math.max(baseViewW / vw, baseViewH / vh);
    } else {
      rawZoom = next3D.defaultDist / Math.max(dist, 0.5);
    }
    const zoom = Math.max(0.25, Math.min(8, Number(rawZoom.toFixed(2))));
    setCamera2D((prev2D) => ({
      panX: next3D.target[0],
      panZ: next3D.target[2],
      zoom,
      rotationDeg:
        horiz > 1e-4
          ? (Math.atan2(dx, dz) * 180) / Math.PI
          : prev2D.rotationDeg,
      viewportWidth: vw ?? prev2D.viewportWidth,
      viewportHeight: vh ?? prev2D.viewportHeight,
    }));
  };

  const focusFloorLabel = (floorId: string, labelId: string) => {
    const targetFloor = floors.find((f) => f.id === floorId);
    const targetLabel = (targetFloor?.labels ?? []).find(
      (l) => l.id === labelId,
    );
    if (!targetFloor || !targetLabel) return;
    setShowLabels(true);
    setIsHammerMode(false);
    setIsEyedropperMode(false);
    setIsMoveBuildingMode(false);
    setActivePlacementType(null);
    setActiveTool("select");
    selectObject(null);
    if (controlledFloorId === undefined) setInternalFloorId(floorId);
    onActiveFloorChange?.(floorId);
    if (editableStructure) {
      setSelectedStructureState({ kind: "label", id: labelId });
    } else {
      setSelectedStructureState(null);
    }
    setFocusRequest((prev) => ({
      floorId,
      labelId,
      x: targetLabel.x,
      z: targetLabel.z,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    handleCamera2DChange({
      ...camera2D,
      panX: targetLabel.x,
      panZ: targetLabel.z,
      zoom: Math.max(camera2D.zoom, 1.35),
    });
  };

  useEffect(() => {
    if (!focusRequest) return;
    const timeoutId = window.setTimeout(() => {
      setFocusRequest(null);
    }, 2500);
    return () => window.clearTimeout(timeoutId);
  }, [focusRequest]);

  const actionsValue = useMemo(
    () => ({
      setViewMode,
      setPaletteTab: handleSetPaletteTab,
      setActiveTool: handleSetActiveTool,
      setActivePlacementType: handleSetActivePlacementType,
      setIsHammerMode: handleSetIsHammerMode,
      setIsEyedropperMode,
      setEyedropperBlockTemplate,
      setEyedropperOpeningWidth,
      setEyedropperObjectTemplate,
      setEyedropperStairTemplate,
      clearEyedropperTemplates,
      pickEyedropperTarget,
      setIsMoveBuildingMode: handleSetIsMoveBuildingMode,
      setShowLabels,
      setSelectedStructure,
      setNorthAngleDeg,
      toggleFullscreen,
      selectFloor,
      selectObject,
      undo,
      redo,
      handleMoveBuilding,
      handleFloorChange,
      handlePlaceObject2D,
      handlePlaceObject3D,
      handleMoveObject2D,
      handleMoveObject3D,
      handleRotateObject,
      handleUpdateObjectElevation,
      handleUpdateObjectRotation,
      handleUpdateObjectLabel,
      handleUpdateObjectMeta,
      handleDuplicateObject,
      handleDeleteObject,
      handleBulldozeFloor,
      toggleViewOnly,
      setCamera2D: handleCamera2DChange,
      setCamera3D: handleCamera3DChange,
      setWallVisibility,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!activeFloor) {
    return (
      <Box
        p={6}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
      >
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["floorplan.no_floors"]()}
        </P>
      </Box>
    );
  }

  const value: FloorplanContextValue = {
    title,
    floors,
    sortedFloors,
    activeFloor,
    activeFloorIndex,
    objects,
    floorObjects,
    catalog,
    templateMap,
    selectedObjectId,
    selectedObject,
    selectedTemplate,
    gridSnapStep,
    isSnapEnabled: controlledSnapEnabled ?? internalSnapEnabled,
    setIsSnapEnabled: (next: boolean) => {
      if (controlledSnapEnabled === undefined) {
        setInternalSnapEnabled(next);
      }
      onSnapEnabledChange?.(next);
    },
    openingWidth,
    isViewOnly,
    editableStructure,
    editableObjects,
    hasAnyEditPermission,
    viewMode,
    setViewMode,
    paletteTab: effectivePaletteTab,
    setPaletteTab: handleSetPaletteTab,
    activeTool,
    setActiveTool: handleSetActiveTool,
    activePlacementType,
    setActivePlacementType: handleSetActivePlacementType,
    isHammerMode: isHammerMode && !isViewOnly,
    setIsHammerMode: handleSetIsHammerMode,
    isEyedropperMode: isEyedropperMode && !isViewOnly,
    setIsEyedropperMode: (next: boolean) => {
      setIsEyedropperMode(next);
      if (next) {
        setIsHammerMode(false);
        setIsMoveBuildingMode(false);
        setActivePlacementType(null);
        setActiveTool("select");
        setSelectedStructureState(null);
      }
    },
    eyedropperBlockTemplate,
    setEyedropperBlockTemplate,
    eyedropperOpeningWidth,
    setEyedropperOpeningWidth,
    eyedropperObjectTemplate,
    setEyedropperObjectTemplate,
    eyedropperStairTemplate,
    setEyedropperStairTemplate,
    clearEyedropperTemplates,
    pickEyedropperTarget,
    handleBulldozeFloorOnly: () => {
      if (!activeFloor) return;
      setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
      setRedoStack([]);
      commitFloors(
        floors.map((f) =>
          f.id === activeFloor.id ? { ...f, floorPolygons: [] } : f,
        ),
        true,
      );
    },
    isMoveBuildingMode: isMoveBuildingMode && !isViewOnly,
    setIsMoveBuildingMode: handleSetIsMoveBuildingMode,
    selectedStructure,
    setSelectedStructure,
    showLabels,
    setShowLabels,
    focusRequest,
    focusFloorLabel,
    handleMoveBuilding,
    lotSize,
    handleLotSizeChange,
    northAngleDeg,
    setNorthAngleDeg,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    isPrinting,
    isFullscreen,
    undo,
    redo,
    print,
    toggleFullscreen,
    selectFloor,
    selectObject,
    commitFloors,
    commitObjects,
    handleFloorChange,
    handlePlaceObject2D,
    handlePlaceObject3D,
    handleMoveObject2D,
    handleMoveObject3D,
    handleRotateObject,
    handleUpdateObjectElevation,
    handleUpdateObjectRotation,
    handleUpdateObjectLabel,
    handleUpdateObjectMeta,
    handleDuplicateObject,
    handleDeleteObject,
    handleBulldozeFloor,
    toggleViewOnly,
    camera2D,
    setCamera2D: handleCamera2DChange,
    camera3D,
    setCamera3D: handleCamera3DChange,
    default3DConfig,
    wallVisibility,
    setWallVisibility,
  };

  return (
    <FloorplanActionsContext.Provider value={actionsValue}>
      <FloorplanContext.Provider value={value}>
        {children}
      </FloorplanContext.Provider>
    </FloorplanActionsContext.Provider>
  );
};
