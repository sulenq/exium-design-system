// src/design-system/components/floorplan/components/floorplan-builder.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { Floorplan2DView } from "@/design-system/components/floorplan/components/floorplan-2d-view";
import { Floorplan3DView } from "@/design-system/components/floorplan/components/floorplan-3d-view";
import { FloorplanFloorManager } from "@/design-system/components/floorplan/components/floorplan-floor-manager";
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
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { usePrint } from "@/design-system/components/utilities/print-layout/print-layout";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  CaretDownIcon,
  CaretUpIcon,
  CubeIcon,
  EyeIcon,
  MapTrifoldIcon,
  PrinterIcon,
} from "@phosphor-icons/react";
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

  // Stores & Hooks
  const { theme } = useThemeStore();
  const { print, isPrinting } = usePrint();

  // States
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
  const [undoStack, setUndoStack] = useState<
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
    commitFloors(prev.floors, false);
    commitObjects(prev.objects, false);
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
      <HStack
        w={"full"}
        justify={"space-between"}
        align={"center"}
        wrap={"wrap"}
        gap={2}
      >
        <HStack gap={2} align={"center"}>
          {floors.length > 1 && (
            <Box w={"180px"}>
              <FocusSelectInput
                modalKey={"floorplan-floor-select"}
                size={"sm"}
                options={floors.map((fl) => ({
                  value: fl.id,
                  label: `Lt.${fl.level} - ${fl.name}`,
                }))}
                value={activeFloor.id}
                onValueChange={(next) => {
                  if (next) selectFloor(next);
                }}
              />
            </Box>
          )}
          {floors.length > 1 && (
            <HStack gap={1}>
              <IconButton
                size={"xs"}
                variant={"outline"}
                aria-label={t["floorplan.floor_prev"]()}
                tooltip={t["floorplan.floor_prev"]()}
                disabled={activeFloorIndex <= 0}
                onClick={() =>
                  selectFloor(sortedFloors[activeFloorIndex - 1].id)
                }
              >
                <AppIcon icon={CaretDownIcon} />
              </IconButton>
              <IconButton
                size={"xs"}
                variant={"outline"}
                aria-label={t["floorplan.floor_next"]()}
                tooltip={t["floorplan.floor_next"]()}
                disabled={activeFloorIndex >= sortedFloors.length - 1}
                onClick={() =>
                  selectFloor(sortedFloors[activeFloorIndex + 1].id)
                }
              >
                <AppIcon icon={CaretUpIcon} />
              </IconButton>
            </HStack>
          )}

          {editableStructure && (
            <FloorplanFloorManager
              floors={floors}
              objects={objects}
              activeFloorId={activeFloor.id}
              onCommit={(nextFloors, nextObjects, nextActiveId) => {
                commitFloors(nextFloors, true);
                commitObjects(nextObjects, false);
                if (nextActiveId) selectFloor(nextActiveId);
              }}
            />
          )}

          <HStack gap={1.5} align={"center"} pl={2}>
            <P fontSize={"xs"} color={"fg.muted"}>
              {t["floorplan.floor_dimensions"]()}
            </P>
            <NumberInput
              size={"xs"}
              w={"72px"}
              min={4}
              max={100}
              step={1}
              value={String(activeFloor.width)}
              onValueChange={(d) =>
                handleFloorChange({
                  ...activeFloor,
                  width: Math.max(4, Number(d.value) || activeFloor.width),
                })
              }
            />
            <P fontSize={"xs"} color={"fg.muted"}>
              {"×"}
            </P>
            <NumberInput
              size={"xs"}
              w={"72px"}
              min={4}
              max={100}
              step={1}
              value={String(activeFloor.depth)}
              onValueChange={(d) =>
                handleFloorChange({
                  ...activeFloor,
                  depth: Math.max(4, Number(d.value) || activeFloor.depth),
                })
              }
            />
          </HStack>
        </HStack>

        <HStack gap={2} align={"center"} wrap={"wrap"}>
          {isViewOnly && viewMode === "2d" && (
            <Button
              size={"xs"}
              variant={"outline"}
              loading={isPrinting}
              onClick={print}
            >
              <AppIcon icon={PrinterIcon} />
              {t["floorplan.print"]()}
            </Button>
          )}

          {hasAnyEditPermission && (
            <Button
              size={"xs"}
              variant={isViewOnly ? "solid" : "outline"}
              primary={isViewOnly}
              aria-pressed={isViewOnly}
              onClick={() => toggleViewOnly(!isViewOnly)}
            >
              <AppIcon icon={EyeIcon} />
              {t["floorplan.view_only"]()}
            </Button>
          )}

          <HStack
            gap={1}
            p={0.5}
            bg={"bg.subtle"}
            rounded={theme.radii.component}
          >
            <Button
              size={"xs"}
              variant={viewMode === "2d" ? "solid" : "ghost"}
              primary={viewMode === "2d"}
              onClick={() => setViewMode("2d")}
            >
              <AppIcon icon={MapTrifoldIcon} />
              {t["floorplan.mode_2d"]()}
            </Button>
            <Button
              size={"xs"}
              variant={viewMode === "3d" ? "solid" : "ghost"}
              primary={viewMode === "3d"}
              onClick={() => setViewMode("3d")}
            >
              <AppIcon icon={CubeIcon} />
              {t["floorplan.mode_3d"]()}
            </Button>
          </HStack>
        </HStack>
      </HStack>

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
                setActiveTool(tool);
                setActivePlacementType(null);
              }}
              canUndoStructure={undoStack.length > 0}
              onUndoStructure={handleUndoStructure}
              is2DView={viewMode === "2d"}
              onSelectPlacementType={(t) => {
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
              editableStructure={editableStructure}
              editableObjects={editableObjects}
              openingWidth={openingWidth}
              legendColorBy={legendColorBy}
              gridSnapStep={gridSnapStep}
              stairwellHoles={getStairwellHolesForFloor(activeFloor, floors)}
              onSelectObject={selectObject}
              onFloorChange={handleFloorChange}
              onPlaceObject={handlePlaceObject2D}
              onMoveObject={handleMoveObject2D}
              onUndoStructure={handleUndoStructure}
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
              editableObjects={editableObjects}
              gridSnapStep={gridSnapStep}
              onSelectFloor={selectFloor}
              onSelectObject={selectObject}
              onPlaceObject={handlePlaceObject3D}
              onMoveObject={handleMoveObject3D}
              onCancelPlacement={() => setActivePlacementType(null)}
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
      />
    </VStack>
  );
};
