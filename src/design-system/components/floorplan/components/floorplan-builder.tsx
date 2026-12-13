// src/design-system/components/floorplan/components/floorplan-builder.tsx

import { Floorplan2DView } from "@/design-system/components/floorplan/components/floorplan-2d-view";
import { Floorplan3DView } from "@/design-system/components/floorplan/components/floorplan-3d-view";
import { FloorplanTopBar } from "@/design-system/components/floorplan/components/floorplan-top-bar";
import { FloorplanObjectToolbar } from "@/design-system/components/floorplan/components/floorplan-object-toolbar";
import { FloorplanPalette } from "@/design-system/components/floorplan/components/floorplan-palette";
import { FloorplanPrintSheet } from "@/design-system/components/floorplan/components/floorplan-print-sheet";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_GRID_SNAP_STEP,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { DEFAULT_FLOORPLAN_OBJECT_CATALOG } from "@/design-system/components/floorplan/objects/object-registry";
import type {
  FloorPlanData,
  Floorplan2DTool,
  FloorplanBuilderProps,
  FloorplanViewMode,
  PlacedFloorplanObject,
  SnapSurfaceResult,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  getStairwellHolesForFloor,
  resolveObjectSurfacePlacement,
} from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { usePrint } from "@/design-system/components/utilities/print-layout/print-layout";
import { t } from "@/shared/libs/i18n";
import { useEffect, useMemo, useState } from "react";

export const FloorplanBuilder = (props: FloorplanBuilderProps) => {
  // Props
  const {
    floors: controlledFloors,
    defaultFloors = [],
    onFloorsChange,
    objects: controlledObjects,
    defaultObjects = [],
    onObjectsChange,
    catalog = DEFAULT_FLOORPLAN_OBJECT_CATALOG,
    activeFloorId: controlledFloorId,
    onActiveFloorChange,
    selectedObjectId: controlledSelectedId,
    onSelectedObjectChange,
    readOnly = false,
    canEditStructure = true,
    canEditObjects = true,
    viewOnly: controlledViewOnly,
    defaultViewOnly = false,
    onViewOnlyChange,
    defaultViewMode = "3d",
    legendColorBy = "category",
    gridSnapStep = DEFAULT_GRID_SNAP_STEP,
    title = t["floorplan.default_title"](),
    height = "620px",
  } = props;

  // Hooks
  const { print, isPrinting } = usePrint();

  // States
  const [paletteTab, setPaletteTab] = useState<"objects" | "structure">(
    "objects",
  );
  const [internalFloors, setInternalFloors] =
    useState<FloorPlanData[]>(defaultFloors);
  const [internalObjects, setInternalObjects] =
    useState<PlacedFloorplanObject[]>(defaultObjects);
  const [internalFloorId, setInternalFloorId] = useState<string>(
    () => (controlledFloors ?? defaultFloors)[0]?.id ?? "",
  );
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null,
  );
  const [internalViewOnly, setInternalViewOnly] = useState(defaultViewOnly);
  const [viewMode, setViewMode] = useState<FloorplanViewMode>(defaultViewMode);
  const [activeTool, setActiveTool] = useState<Floorplan2DTool>("select");
  const [activePlacementType, setActivePlacementType] = useState<string | null>(
    null,
  );
  const [openingWidth] = useState(DEFAULT_DOOR_WIDTH);
  const [wallBoxSize, setWallBoxSize] = useState({ width: 4, depth: 4 });
  const [northAngleDeg, setNorthAngleDeg] = useState(0);
  const [isHammerMode, setIsHammerMode] = useState(false);
  const [undoStack, setUndoStack] = useState<
    Array<{ floors: FloorPlanData[]; objects: PlacedFloorplanObject[] }>
  >([]);
  const [redoStack, setRedoStack] = useState<
    Array<{ floors: FloorPlanData[]; objects: PlacedFloorplanObject[] }>
  >([]);

  // Derived Values
  const floors = controlledFloors ?? internalFloors;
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
      activeFloor
        ? objects.filter((o) => o.floorId === activeFloor.id)
        : objects,
    [objects, activeFloor],
  );

  const selectedObject = useMemo(
    () => objects.find((o) => o.id === selectedObjectId) ?? null,
    [objects, selectedObjectId],
  );

  const selectedTemplate = useMemo(
    () => catalog.find((t) => t.type === selectedObject?.type),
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
  };

  const selectFloor = (id: string) => {
    if (controlledFloorId === undefined) setInternalFloorId(id);
    selectObject(null);
    onActiveFloorChange?.(id);
  };

  const toggleViewOnly = (next: boolean) => {
    if (controlledViewOnly === undefined) setInternalViewOnly(next);
    onViewOnlyChange?.(next);
    if (next) {
      setActivePlacementType(null);
      setActiveTool("select");
    }
  };

  // Handlers
  const handleFloorChange = (nextFloor: FloorPlanData) => {
    const nextFloors = floors.map((f) =>
      f.id === nextFloor.id ? nextFloor : f,
    );
    commitFloors(nextFloors, true);
  };

  const handleUndoStructure = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r.slice(-19), { floors, objects }]);
    commitFloors(prev.floors, false);
    commitObjects(prev.objects, false);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u.slice(-19), { floors, objects }]);
    commitFloors(next.floors, false);
    commitObjects(next.objects, false);
  };

  const handlePlaceObject3D = (
    type: string,
    snap: SnapSurfaceResult,
    keepPlacementMode = false,
  ) => {
    if (!activeFloor) return;
    const tpl = catalog.find((t) => t.type === type);
    const nextObj: PlacedFloorplanObject = {
      id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      floorId: activeFloor.id,
      type,
      label: tpl?.label ?? type,
      x: snap.x,
      y: snap.y,
      z: snap.z,
      rotationY: snap.rotationY,
      attachedTo: snap.attachedTo,
      status: "normal",
    };
    commitObjects([...objects, nextObj]);
    selectObject(nextObj.id);
    if (!keepPlacementMode) {
      setActivePlacementType(null);
    }
  };

  const handlePlaceObject2D = (
    type: string,
    coords: { x: number; z: number },
  ) => {
    if (!activeFloor) return;
    const tpl = catalog.find((t) => t.type === type);
    if (!tpl) return;
    const snap = resolveObjectSurfacePlacement({
      x: coords.x,
      z: coords.z,
      floor: activeFloor,
      template: tpl,
      gridSnapStep,
      stairwellHoles: getStairwellHolesForFloor(activeFloor, floors),
    });
    if (!snap.valid) return;
    handlePlaceObject3D(type, snap, false);
  };

  const handleMoveObject3D = (
    objectId: string,
    snap: SnapSurfaceResult,
    pushUndo = true,
  ) => {
    commitObjects(
      objects.map((o) =>
        o.id === objectId
          ? {
              ...o,
              x: snap.x,
              y: snap.y,
              z: snap.z,
              rotationY: snap.rotationY,
              attachedTo: snap.attachedTo,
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
    const tpl = target
      ? catalog.find((t) => t.type === target.type)
      : undefined;
    if (!target || !tpl) return;

    const snap = resolveObjectSurfacePlacement({
      x: coords.x,
      z: coords.z,
      floor: activeFloor,
      template: tpl,
      gridSnapStep,
      stairwellHoles: getStairwellHolesForFloor(activeFloor, floors),
    });
    if (!snap.valid) return;
    handleMoveObject3D(objectId, snap);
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

  // Global keyboard shortcuts with input focus guard
  // Effects
  useEffect(() => {
    console.log("[Floorplan Data]", { floors, objects });
  }, [floors, objects]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsHammerMode(false);
        setActivePlacementType(null);
        setActiveTool("select");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "Escape") {
        setActivePlacementType(null);
        if (controlledSelectedId === undefined) setInternalSelectedId(null);
        onSelectedObjectChange?.(null);
      } else if (
        (e.key === "Delete" || e.key === "Backspace") &&
        editableObjects &&
        selectedObjectId
      ) {
        const nextObjs = objects.filter((o) => o.id !== selectedObjectId);
        if (controlledObjects === undefined) setInternalObjects(nextObjs);
        onObjectsChange?.(nextObjs);
        if (controlledSelectedId === undefined) setInternalSelectedId(null);
        onSelectedObjectChange?.(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    editableObjects,
    selectedObjectId,
    objects,
    controlledObjects,
    controlledSelectedId,
    onObjectsChange,
    onSelectedObjectChange,
  ]);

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

  return (
    <VStack w={"full"} gap={3} overflowY={"auto"}>
      <P fontSize={"sm"} fontWeight={"semibold"}>
        {title}
      </P>

      {/* Top Bar: Title, Floor Switcher, 2D/3D Switch, View Only Toggle, & Print */}
      <FloorplanTopBar
        floors={floors}
        sortedFloors={sortedFloors}
        activeFloor={activeFloor}
        activeFloorIndex={activeFloorIndex}
        objects={objects}
        editableStructure={editableStructure}
        hasAnyEditPermission={hasAnyEditPermission}
        isViewOnly={isViewOnly}
        viewMode={viewMode}
        isPrinting={isPrinting}
        onSelectFloor={selectFloor}
        onCommitFloors={commitFloors}
        onCommitObjects={commitObjects}
        onFloorChange={handleFloorChange}
        onPrint={print}
        onToggleViewOnly={(next) => {
          if (next) setIsHammerMode(false);
          toggleViewOnly(next);
        }}
        onViewModeChange={setViewMode}
        isHammerMode={isHammerMode && !isViewOnly}
        onToggleHammer={(next) => {
          setIsHammerMode(next);
          if (next) {
            setActivePlacementType(null);
            selectObject(null);
          }
        }}
        onBulldozeFloor={() => {
          setUndoStack((prev) => [...prev.slice(-19), { floors, objects }]);
          setRedoStack([]);
          const nextFloors = floors.map((f) =>
            f.id === activeFloor.id
              ? { ...f, segments: [], stairs: [], wallBoxes: [] }
              : f,
          );
          const nextObjects = objects.filter(
            (o) => o.floorId !== activeFloor.id,
          );
          commitFloors(nextFloors, false);
          commitObjects(nextObjects, false);
          selectObject(null);
        }}
        canUndo={undoStack.length > 0}
        onUndo={handleUndoStructure}
        canRedo={redoStack.length > 0}
        onRedo={handleRedo}
        isPointerActive={
          activeTool === "select" && !activePlacementType && !isHammerMode
        }
        onSelectPointer={() => {
          setIsHammerMode(false);
          setActiveTool("select");
          setActivePlacementType(null);
        }}
      />

      {/* Main Content Area: Optional Left Palette + Canvas */}
      <HStack
        align={"stretch"}
        gap={3}
        overflowY={"auto"}
        w={"full"}
        h={height}
      >
        {editableObjects && (
          <Box w={"230px"} flexShrink={0} overflowY={"auto"}>
            <FloorplanPalette
              catalog={catalog}
              activePlacementType={activePlacementType}
              activeTool={activeTool}
              onSelectTool={(tool) => {
                setIsHammerMode(false);
                setActiveTool(tool);
                setActivePlacementType(null);
              }}
              wallBoxSize={wallBoxSize}
              onWallBoxSizeChange={setWallBoxSize}
              canUndoStructure={undoStack.length > 0}
              onUndoStructure={handleUndoStructure}
              is2DView={true}
              activeTab={paletteTab}
              onTabChange={(next) => {
                setIsHammerMode(false);
                setPaletteTab(next);
                if (next === "structure") {
                  setActivePlacementType(null);
                  selectObject(null);
                } else {
                  setActiveTool("select");
                }
              }}
              onSelectPlacementType={(t) => {
                setIsHammerMode(false);
                setActivePlacementType(t);
                if (t) selectObject(null);
                if (t) setActiveTool("select");
              }}
            />
          </Box>
        )}

        <Box pos={"relative"} flex={1} minW={0} h={"full"}>
          {viewMode === "2d" && (
            <Floorplan2DView
              floor={activeFloor}
              objects={floorObjects}
              catalog={catalog}
              selectedObjectId={selectedObjectId}
              activeTool={activeTool}
              activePlacementType={activePlacementType}
              editableStructure={editableStructure && paletteTab === "structure"}
              editableObjects={
                editableObjects && (isViewOnly || paletteTab === "objects")
              }
              openingWidth={openingWidth}
              legendColorBy={legendColorBy}
              gridSnapStep={gridSnapStep}
              stairwellHoles={getStairwellHolesForFloor(activeFloor, floors)}
              onSelectObject={selectObject}
              onFloorChange={handleFloorChange}
              onPlaceObject={handlePlaceObject2D}
              onMoveObject={handleMoveObject2D}
              onUndoStructure={handleUndoStructure}
              northAngleDeg={northAngleDeg}
              onNorthAngleChange={setNorthAngleDeg}
              isHammerMode={isHammerMode && !isViewOnly}
              onDeleteObject={handleDeleteObject}
              wallBoxSize={wallBoxSize}
            />
          )}

          {viewMode === "3d" && (
            <Floorplan3DView
              floors={floors}
              activeFloorId={activeFloor.id}
              objects={objects}
              catalog={catalog}
              selectedObjectId={selectedObjectId}
              activePlacementType={activePlacementType}
              editableObjects={
                editableObjects && (isViewOnly || paletteTab === "objects")
              }
              gridSnapStep={gridSnapStep}
              onSelectFloor={selectFloor}
              onSelectObject={selectObject}
              onPlaceObject={handlePlaceObject3D}
              onMoveObject={handleMoveObject3D}
              onCancelPlacement={() => setActivePlacementType(null)}
              editableStructure={editableStructure && paletteTab === "structure"}
              onFloorChange={handleFloorChange}
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              openingWidth={openingWidth}
              northAngleDeg={northAngleDeg}
              onNorthAngleChange={setNorthAngleDeg}
              isHammerMode={isHammerMode && !isViewOnly}
              onDeleteObject={handleDeleteObject}
              wallBoxSize={wallBoxSize}
            />
          )}

          {/* Floating Selection Mini-Toolbar */}
          {editableObjects && selectedObject && !activePlacementType && (
            <Box pos={"absolute"} top={3} right={3} zIndex={15}>
              <FloorplanObjectToolbar
                object={selectedObject}
                template={selectedTemplate}
                onDuplicate={handleDuplicateObject}
                onDelete={handleDeleteObject}
                onClose={() => selectObject(null)}
              />
            </Box>
          )}
        </Box>
      </HStack>

      {/* Hidden Print Portal (1 Floor = 1 A4 Landscape Page) */}
      <FloorplanPrintSheet
        floors={floors}
        objects={objects}
        catalog={catalog}
        legendColorBy={legendColorBy}
        title={title}
        northAngleDeg={northAngleDeg}
      />
    </VStack>
  );
};
