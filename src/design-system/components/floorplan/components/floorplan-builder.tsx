// src/design-system/components/floorplan/components/floorplan-builder.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { usePrint } from "@/design-system/components/utilities/print-layout/print-layout";
import { Floorplan2DView } from "@/design-system/components/floorplan/components/floorplan-2d-view";
import { Floorplan3DViewport } from "@/design-system/components/floorplan/components/floorplan-3d-viewport";
import { FloorplanObjectPalette } from "@/design-system/components/floorplan/components/floorplan-object-palette";
import { FloorplanObjectToolbar } from "@/design-system/components/floorplan/components/floorplan-object-toolbar";
import { FloorplanPrintSheet } from "@/design-system/components/floorplan/components/floorplan-print-sheet";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_GRID_SNAP_STEP,
  DEFAULT_WINDOW_WIDTH,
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
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  AppWindowIcon,
  ArrowUUpLeftIcon,
  CaretDownIcon,
  CaretUpIcon,
  CubeIcon,
  CursorIcon,
  DoorOpenIcon,
  EyeIcon,
  MapTrifoldIcon,
  PrinterIcon,
  SquareIcon,
  StairsIcon,
  WallIcon,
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
  const [openingWidth, setOpeningWidth] = useState(DEFAULT_DOOR_WIDTH);
  const [floorUndoStack, setFloorUndoStack] = useState<FloorPlanData[][]>([]);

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
      setFloorUndoStack((prev) => [...prev.slice(-19), floors]);
    }
    if (controlledFloors === undefined) setInternalFloors(nextFloors);
    onFloorsChange?.(nextFloors);
  };

  const commitObjects = (nextObjects: PlacedFloorplanObject[]) => {
    if (controlledObjects === undefined) setInternalObjects(nextObjects);
    onObjectsChange?.(nextObjects);
  };

  const selectObject = (id: string | null) => {
    if (controlledSelectedId === undefined) setInternalSelectedId(id);
    onSelectedObjectChange?.(id);
  };

  const selectFloor = (id: string) => {
    if (controlledFloorId === undefined) setInternalFloorId(id);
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
    if (floorUndoStack.length === 0) return;
    const prev = floorUndoStack[floorUndoStack.length - 1];
    setFloorUndoStack((s) => s.slice(0, -1));
    commitFloors(prev, false);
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

  const handleMoveObject3D = (objectId: string, snap: SnapSurfaceResult) => {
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
    <VStack w={"full"} gap={3}>
      {/* Top Bar: Title, Floor Switcher, 2D/3D Switch, View Only Toggle, & Print */}
      <HStack
        w={"full"}
        justify={"space-between"}
        align={"center"}
        wrap={"wrap"}
        gap={2}
      >
        <HStack gap={2} align={"center"}>
          <P fontSize={"sm"} fontWeight={"semibold"}>
            {title}
          </P>
          {floors.length > 1 && (
            <Box w={"180px"}>
              <FocusSelectInput
                modalKey={"floorplan-floor-select"}
                size={"xs"}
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

      {/* 2D Structure Editing Toolbar */}
      {viewMode === "2d" && editableStructure && (
        <HStack
          w={"full"}
          gap={1.5}
          p={2}
          bg={"bg.body"}
          border={"1px solid"}
          borderColor={"border.subtle"}
          rounded={theme.radii.component}
          wrap={"wrap"}
          align={"center"}
        >
          {(
            [
              {
                id: "select",
                label: t["floorplan.tool_select"](),
                icon: CursorIcon,
              },
              {
                id: "wall",
                label: t["floorplan.tool_wall"](),
                icon: SquareIcon,
              },
              {
                id: "door",
                label: t["floorplan.tool_door"](),
                icon: DoorOpenIcon,
              },
              {
                id: "window",
                label: t["floorplan.tool_window"](),
                icon: AppWindowIcon,
              },
              {
                id: "fence",
                label: t["floorplan.tool_fence"](),
                icon: WallIcon,
              },
              {
                id: "stair",
                label: t["floorplan.tool_stair"](),
                icon: StairsIcon,
              },
            ] as const
          ).map((tool) => (
            <Button
              key={tool.id}
              size={"xs"}
              variant={activeTool === tool.id ? "solid" : "ghost"}
              primary={activeTool === tool.id}
              onClick={() => {
                setActiveTool(tool.id);
                if (tool.id !== "select") setActivePlacementType(null);
                if (tool.id === "door") setOpeningWidth(DEFAULT_DOOR_WIDTH);
                if (tool.id === "window") setOpeningWidth(DEFAULT_WINDOW_WIDTH);
              }}
            >
              <AppIcon icon={tool.icon} />
              {tool.label}
            </Button>
          ))}

          {(activeTool === "door" || activeTool === "window") && (
            <HStack gap={1.5} align={"center"} pl={2}>
              <P fontSize={"xs"} color={"fg.muted"}>
                {t["floorplan.opening_width"]()}
              </P>
              <NumberInput
                size={"xs"}
                w={"80px"}
                min={0.6}
                max={4}
                step={0.1}
                value={String(openingWidth)}
                onValueChange={(d) =>
                  setOpeningWidth(Math.max(0.6, Number(d.value) || 1.2))
                }
              />
            </HStack>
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

          <IconButton
            size={"xs"}
            variant={"ghost"}
            ml={"auto"}
            disabled={floorUndoStack.length === 0}
            aria-label={t["floorplan.undo_structure"]()}
            tooltip={t["floorplan.undo_structure"]()}
            onClick={handleUndoStructure}
          >
            <AppIcon icon={ArrowUUpLeftIcon} />
          </IconButton>
        </HStack>
      )}

      {/* Main Content Area: Optional Left Palette + Canvas */}
      <HStack w={"full"} h={height} gap={3} align={"stretch"}>
        {editableObjects && (
          <Box w={"230px"} flexShrink={0} overflowY={"auto"}>
            <FloorplanObjectPalette
              catalog={catalog}
              activePlacementType={activePlacementType}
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
              onSelectObject={selectObject}
              onFloorChange={handleFloorChange}
              onPlaceObject={handlePlaceObject2D}
              onMoveObject={handleMoveObject2D}
              onUndoStructure={handleUndoStructure}
            />
          )}

          {viewMode === "3d" && (
            <Floorplan3DViewport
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
