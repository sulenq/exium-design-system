// src/design-system/components/floorplan/types/floorplan.type.ts

import type { ReactNode } from "react";
import type * as THREE from "three";

export type FloorplanViewMode = "2d" | "3d";
export type Floorplan3DDisplayMode = "single" | "all";

export type Floorplan2DTool =
  | "select"
  | "floor"
  | "wall"
  | "wall-box"
  | "glass-wall"
  | "door"
  | "window"
  | "fence"
  | "stair"
  | "stair-l"
  | "stair-u"
  | "block-cube"
  | "block-ramp"
  | "block-cylinder"
  | "block-prism"
  | "label";

export type WallBoxSize = {
  width: number;
  depth: number;
};

export type StructureSegmentKind = "wall" | "fence" | "glass-wall";
export type WallOpeningKind = "door" | "window";

export type WallOpening2D = {
  id: string;
  kind: WallOpeningKind;
  /** Center position along segment (0..1). */
  offsetRatio: number;
  /** Custom opening width in meters (configured in 2D). */
  width: number;
};

export type FloorStructureSegment2D = {
  id: string;
  kind: StructureSegmentKind;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  openings?: WallOpening2D[];
};

export type FloorStairShape = "stair" | "stair-l" | "stair-u";

export type FloorStair2D = {
  id: string;
  /** Foot of the stair (start). */
  x1: number;
  z1: number;
  /** Top of the stair (end). */
  x2: number;
  z2: number;
  width: number;
  elevationStart: number;
  elevationEnd: number;
  shape?: FloorStairShape;
  /** Polyline vertices for multi-segment stairs (L-shape: 3 pts, U-shape: 4 pts). */
  points?: Array<{ x: number; z: number }>;
};

export type DecorativeBlockKind =
  | "block-cube"
  | "block-ramp"
  | "block-cylinder"
  | "block-prism";

export type FloorDecorativeBlock2D = {
  id: string;
  kind: DecorativeBlockKind;
  x: number;
  z: number;
  width: number;
  depth: number;
  height?: number;
  elevation?: number;
  rotationY: number;
};

export type FloorZone2D = {
  id: string;
  name: string;
  color: string;
  x: number;
  z: number;
  width: number;
  depth: number;
};

export type FloorRoomLabel2D = {
  id: string;
  text: string;
  x: number;
  z: number;
};

export type FloorplanLabelFocusRequest = {
  floorId: string;
  labelId: string;
  x: number;
  z: number;
  nonce: number;
};

export type FloorplanPoint2D = {
  x: number;
  z: number;
};

export type FloorplanBuildingBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  cx: number;
  cz: number;
  width: number;
  depth: number;
};

export type FloorPolygon2D = {
  id: string;
  /** Outer ring vertices in floor local (x, z) meters. */
  points: FloorplanPoint2D[];
  /** Optional cutout hole rings in floor local (x, z) meters. */
  holes?: FloorplanPoint2D[][];
  color?: string;
};

export type FloorPlanData = {
  id: string;
  name: string;
  level: number;
  elevationY: number;
  width: number;
  depth: number;
  floorColor?: string;
  /** Custom drawn floor slabs. Undefined falls back to a default rectangle of width x depth; empty array means no slabs. */
  floorPolygons?: FloorPolygon2D[];
  segments: FloorStructureSegment2D[];
  stairs?: FloorStair2D[];
  blocks?: FloorDecorativeBlock2D[];
  labels?: FloorRoomLabel2D[];
  zones?: FloorZone2D[];
};

export type ObjectMountSurface = "floor" | "wall" | "ceiling" | "floor_or_wall";

export type ObjectFaceAxis = "+z" | "-z" | "+x" | "-x";

export type ObjectLegendShape =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "hexagon";

export type FloorplanObjectStatus =
  | "normal"
  | "warning"
  | "critical"
  | "offline";

export type FloorplanObjectSize = {
  width: number;
  height: number;
  depth: number;
};

export type DiningTableShape = "rectangle" | "ellipse" | "floating";

export type DiningChairVariant =
  | "dining"
  | "stool"
  | "armchair"
  | "sofa"
  | "sofa-arm";

export type ChairMeta = {
  variant: DiningChairVariant;
  width: number;
};

export type DiningTableSeating = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type DiningTableMeta = {
  shape: DiningTableShape;
  chairVariant?: DiningChairVariant;
  width: number;
  depth: number;
  seating: DiningTableSeating;
};

export type FloorplanObjectBuildProps = {
  statusColor: number;
  isSelected: boolean;
  isGhost: boolean;
  isDark: boolean;
  occupied?: boolean;
  meta?: Record<string, unknown>;
};

export type FloorplanObjectBuilder = (
  props: FloorplanObjectBuildProps,
) => THREE.Group;

export type FloorplanObjectTemplate = {
  type: string;
  label: string;
  category?: string;
  mountSurface: ObjectMountSurface;
  faceAxis?: ObjectFaceAxis;
  mountHeight?: number;
  /** Whether the 3D floor indicator displays a front direction arrow (defaults to true). */
  showDirectionArrow?: boolean;
  shape: ObjectLegendShape;
  icon?: ReactNode;
  color?: string;
  defaultSize?: FloorplanObjectSize;
  modelUrl?: string;
  renderObject3D?: (
    obj: PlacedFloorplanObject,
    template: FloorplanObjectTemplate,
    buildProps: FloorplanObjectBuildProps,
  ) => THREE.Object3D;
};

export type ObjectAttachment = {
  kind: "wall" | "stair";
  id: string;
  offsetRatio: number;
  /** +1 or -1 side relative to segment normal. */
  side: 1 | -1;
};

export type PlacedFloorplanObject = {
  id: string;
  floorId: string;
  type: string;
  label?: string;
  x: number;
  y: number;
  z: number;
  rotationY?: number;
  status?: FloorplanObjectStatus;
  occupied?: boolean;
  attachedTo?: ObjectAttachment;
  unattached?: boolean;
  meta?: Record<string, unknown>;
};

export type Floorplan2DCluster = {
  id: string;
  x: number;
  z: number;
  objects: PlacedFloorplanObject[];
};

export type WallExtrusionMetrics = {
  length: number;
  centerX: number;
  centerZ: number;
  angleY: number;
  dx: number;
  dz: number;
};

export type SnapSurfaceResult = {
  valid: boolean;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  attachedTo?: ObjectAttachment;
  mountMode: "floor" | "wall" | "ceiling";
};

export type AlignmentGuide2D = {
  axis: "x" | "z";
  value: number;
};

export type Floorplan2DCameraState = {
  panX: number;
  panZ: number;
  zoom: number;
  rotationDeg: number;
  viewportWidth?: number;
  viewportHeight?: number;
};

export type Floorplan3DCameraState = {
  position: [number, number, number];
  target: [number, number, number];
  elevationY: number;
  defaultDist: number;
  isCameraMoved: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
};

export type Floorplan3DCameraPreset = "isometric" | "top";

export type Floorplan3DConfig = {
  /** Initial camera framing preset when no saved camera state exists. */
  cameraPreset?: Floorplan3DCameraPreset;
  /** Initial horizontal orbit angle in degrees (0 = facing south/+Z). */
  azimuthDeg?: number;
  /** Initial vertical tilt angle from top in degrees (0 = top-down, 90 = horizon). */
  polarDeg?: number;
  /** Initial zoom distance multiplier applied to the auto-fitted distance. */
  distanceScale?: number;
  /** Initial wall visibility mode ("full" | "transparent" | "none"). */
  wallVisibility?: FloorplanWallVisibility;
  /** Initial room label visibility in 3D view. */
  showLabels?: boolean;
  /** Initial compass north angle offset in degrees. */
  northAngleDeg?: number;
};

export type Floorplan2DConfig = {
  /** Initial horizontal pan offset in meters. */
  panX?: number;
  /** Initial vertical pan offset in meters. */
  panZ?: number;
  /** Initial zoom multiplier (1 = auto-fitted view). */
  zoom?: number;
  /** Initial 2D canvas rotation in degrees. */
  rotationDeg?: number;
  /** Initial room label visibility in 2D view. */
  showLabels?: boolean;
  /** Initial compass north angle offset in degrees. */
  northAngleDeg?: number;
};

export type FloorplanProps = {
  floors?: FloorPlanData[];
  defaultFloors?: FloorPlanData[];
  onFloorsChange?: (floors: FloorPlanData[]) => void;

  objects?: PlacedFloorplanObject[];
  defaultObjects?: PlacedFloorplanObject[];
  onObjectsChange?: (objects: PlacedFloorplanObject[]) => void;

  catalog?: FloorplanObjectTemplate[];
  activeFloorId?: string;
  onActiveFloorChange?: (floorId: string) => void;

  selectedObjectId?: string | null;
  onSelectedObjectChange?: (objectId: string | null) => void;

  /** Locks the entire builder to view-only mode (hides View Only toggle). */
  readOnly?: boolean;
  canEditStructure?: boolean;
  canEditObjects?: boolean;

  /** Controlled or uncontrolled View Only toggle when user has edit permission. */
  viewOnly?: boolean;
  defaultViewOnly?: boolean;
  onViewOnlyChange?: (viewOnly: boolean) => void;

  defaultViewMode?: FloorplanViewMode;
  default2DConfig?: Floorplan2DConfig;
  default3DConfig?: Floorplan3DConfig;
  gridSnapStep?: number;
  isSnapEnabled?: boolean;
  defaultSnapEnabled?: boolean;
  onSnapEnabledChange?: (enabled: boolean) => void;
  title?: string;
  showTitle?: boolean;
  height?: string | number;
};

export type WallSnapOptions = {
  openingWidth?: number;
  disableSnap?: boolean;
};

export type Floorplan2DViewProps = {
  floor: FloorPlanData;
  objects: PlacedFloorplanObject[];
  catalog: FloorplanObjectTemplate[];
  selectedObjectId: string | null;
  activeTool: Floorplan2DTool;
  activePlacementType: string | null;
  editableStructure: boolean;
  editableObjects: boolean;
  openingWidth: number;
  gridSnapStep: number;
  isSnapEnabled?: boolean;
  stairwellHoles?: FloorStair2D[];
  blueprintUrl?: string | null;
  onSelectObject: (objectId: string | null) => void;
  selectedStructure?: SelectedStructureItem | null;
  onSelectStructure?: (item: SelectedStructureItem | null) => void;
  onFloorChange: (nextFloor: FloorPlanData) => void;
  onPlaceObject: (type: string, coords: { x: number; z: number }) => void;
  onMoveObject: (objectId: string, coords: { x: number; z: number }) => void;
  onUndoStructure?: () => void;
  northAngleDeg?: number;
  onNorthAngleChange?: (nextDeg: number) => void;
  isHammerMode?: boolean;
  isEyedropperMode?: boolean;
  isMoveBuildingMode?: boolean;
  onMoveBuilding?: (dx: number, dz: number) => void;
  onCancelMoveBuilding?: () => void;
  allFloors?: FloorPlanData[];
  allObjects?: PlacedFloorplanObject[];
  onDeleteObject?: (objectId: string) => void;
  showLabels?: boolean;
  focusRequest?: FloorplanLabelFocusRequest | null;
  initialCameraState?: Floorplan2DCameraState;
  onCameraStateChange?: (next: Floorplan2DCameraState) => void;
};

export type FloorplanWallVisibility = "full" | "transparent" | "none";

export type Floorplan3DViewProps = {
  floors: FloorPlanData[];
  activeFloorId: string;
  objects: PlacedFloorplanObject[];
  catalog: FloorplanObjectTemplate[];
  selectedObjectId: string | null;
  activePlacementType: string | null;
  editableObjects: boolean;
  gridSnapStep: number;
  isSnapEnabled?: boolean;
  onSelectFloor: (floorId: string) => void;
  onSelectObject: (objectId: string | null) => void;
  onPlaceObject: (
    type: string,
    snapResult: SnapSurfaceResult,
    keepPlacementMode?: boolean,
  ) => void;
  onMoveObject: (objectId: string, snapResult: SnapSurfaceResult) => void;
  onCancelPlacement: () => void;
  editableStructure?: boolean;
  onFloorChange?: (nextFloor: FloorPlanData) => void;
  activeTool?: Floorplan2DTool;
  onSelectTool?: (tool: Floorplan2DTool) => void;
  selectedStructure?: SelectedStructureItem | null;
  onSelectStructure?: (item: SelectedStructureItem | null) => void;
  openingWidth?: number;
  northAngleDeg?: number;
  onNorthAngleChange?: (nextDeg: number) => void;
  isHammerMode?: boolean;
  isEyedropperMode?: boolean;
  isMoveBuildingMode?: boolean;
  onMoveBuilding?: (dx: number, dz: number) => void;
  onCancelMoveBuilding?: () => void;
  allFloors?: FloorPlanData[];
  allObjects?: PlacedFloorplanObject[];
  onDeleteObject?: (objectId: string) => void;
  showLabels?: boolean;
  focusRequest?: FloorplanLabelFocusRequest | null;
  initialCameraState?: Floorplan3DCameraState | null;
  onCameraStateChange?: (next: Floorplan3DCameraState | null) => void;
  default3DConfig?: Floorplan3DConfig;
  wallVisibility?: FloorplanWallVisibility;
  onWallVisibilityChange?: (next: FloorplanWallVisibility) => void;
};

export type FloorplanPaletteProps = {
  catalog: FloorplanObjectTemplate[];
  activePlacementType: string | null;
  onSelectPlacementType: (type: string | null) => void;
  activeTool?: Floorplan2DTool;
  onSelectTool?: (tool: Floorplan2DTool) => void;
  canUndoStructure?: boolean;
  onUndoStructure?: () => void;
  is2DView?: boolean;
  activeTab?: "objects" | "structure";
  onTabChange?: (tab: "objects" | "structure") => void;
};

export type FloorplanObjectPanelProps = {
  object: PlacedFloorplanObject;
  template?: FloorplanObjectTemplate;
  floorElevationY?: number;
  onElevationChange?: (objectId: string, elevation: number) => void;
  onRotationChange?: (objectId: string, rotationY: number) => void;
  onLabelChange?: (objectId: string, label: string) => void;
  onMetaChange?: (objectId: string, meta: Record<string, unknown>) => void;
  onRotate: (objectId: string) => void;
  onDuplicate: (objectId: string) => void;
  onDelete: (objectId: string) => void;
  onClose: () => void;
};

export type FloorplanLegendProps = {
  catalog: FloorplanObjectTemplate[];
  objects: PlacedFloorplanObject[];
  hiddenTypes?: Record<string, boolean>;
  onToggleType?: (type: string) => void;
};

export type FloorplanPrintSheetProps = {
  floors: FloorPlanData[];
  objects: PlacedFloorplanObject[];
  catalog: FloorplanObjectTemplate[];
  title?: string;
  northAngleDeg?: number;
};

export type PrintLabelCalloutItem = {
  label: FloorRoomLabel2D;
  dotX: number;
  dotY: number;
  exitY: number;
  rowY: number;
  gutterX: number;
};

export type FloorplanFloorManagerProps = {
  floors: FloorPlanData[];
  objects: PlacedFloorplanObject[];
  activeFloorId: string;
  onCommit: (
    nextFloors: FloorPlanData[],
    nextObjects: PlacedFloorplanObject[],
    nextActiveFloorId?: string,
  ) => void;
};

export type FloorplanTopBarProps = {
  floors: FloorPlanData[];
  sortedFloors: FloorPlanData[];
  activeFloor: FloorPlanData;
  activeFloorIndex: number;
  objects: PlacedFloorplanObject[];
  editableStructure: boolean;
  hasAnyEditPermission: boolean;
  isViewOnly: boolean;
  viewMode: FloorplanViewMode;
  isPrinting: boolean;
  onSelectFloor: (floorId: string) => void;
  onCommitFloors: (nextFloors: FloorPlanData[], pushUndo?: boolean) => void;
  onCommitObjects: (
    nextObjects: PlacedFloorplanObject[],
    pushUndo?: boolean,
  ) => void;
  onFloorChange: (nextFloor: FloorPlanData) => void;
  onPrint: () => void;
  onToggleViewOnly: (next: boolean) => void;
  onViewModeChange: (mode: FloorplanViewMode) => void;
  isHammerMode?: boolean;
  isEyedropperMode?: boolean;
  isMoveBuildingMode?: boolean;
  onMoveBuilding?: (dx: number, dz: number) => void;
  onCancelMoveBuilding?: () => void;
  allFloors?: FloorPlanData[];
  allObjects?: PlacedFloorplanObject[];
  onToggleHammer?: (next: boolean) => void;
  onBulldozeFloor?: () => void;
  canUndo?: boolean;
  onUndo?: () => void;
  canRedo?: boolean;
  onRedo?: () => void;
  isPointerActive?: boolean;
  onSelectPointer?: () => void;
};

export type SelectedStructureItem =
  | { kind: "segment"; id: string }
  | { kind: "opening"; id: string; parentId: string }
  | { kind: "stair"; id: string }
  | { kind: "block"; id: string }
  | { kind: "label"; id: string };

export type FloorplanStructurePanelProps = {
  selectedSegment?: FloorStructureSegment2D | null;
  selectedOpening?: { opening: WallOpening2D; segmentId: string } | null;
  selectedStair?: FloorStair2D | null;
  selectedBlock?: FloorDecorativeBlock2D | null;
  selectedLabel?: FloorRoomLabel2D | null;
  onUpdateStair: (nextStair: FloorStair2D) => void;
  onUpdateBlock?: (nextBlock: FloorDecorativeBlock2D) => void;
  onUpdateLabel?: (nextLabel: FloorRoomLabel2D) => void;
  onUpdateOpening?: (nextOpening: WallOpening2D, segmentId: string) => void;
  onDelete: () => void;
  onClose: () => void;
};

export type WallSnapMatch = {
  segId: string;
  x: number;
  z: number;
  rotY: number;
  angleDeg: number;
  offsetRatio: number;
};

export type FloorplanHistorySnapshot = {
  floors: FloorPlanData[];
  objects: PlacedFloorplanObject[];
};

export type StructureToolKey = Exclude<Floorplan2DTool, "select">;

export type StructureLegendShape =
  | "floor"
  | "line"
  | "glass-wall"
  | "dashed-line"
  | "box"
  | "door"
  | "window"
  | "stair"
  | "stair-l"
  | "stair-u"
  | "block-cube"
  | "block-ramp"
  | "block-cylinder"
  | "block-prism"
  | "label";

export type StructureLegendSpec = {
  shape: StructureLegendShape;
  color: string;
  fill?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
};

export type StructureSsotEntry = {
  getLabel: () => string;
  icon: import("react").ComponentType;
  interaction: "draw" | "draw-polygon" | "place-wall" | "place-floor";
  legend: StructureLegendSpec;
};

export type ObjectSsotEntry = Omit<FloorplanObjectTemplate, "type"> & {
  buildModel: FloorplanObjectBuilder;
};

export type FloorplanCompassProps = {
  northAngleDeg: number;
  cameraAzimuthDeg?: number;
  onNorthAngleChange?: (nextDeg: number) => void;
};

export type EyedropperObjectTemplate = {
  type: string;
  rotationY: number;
  elevationOffset: number;
  label?: string;
  status?: FloorplanObjectStatus;
  meta?: Record<string, unknown>;
};

export type EyedropperStairTemplate = {
  shape: FloorStairShape;
  width: number;
  dx: number;
  dz: number;
  pointOffsets?: Array<{ dx: number; dz: number }>;
  elevationSpan: number;
};

export type EyedropperPickTarget =
  | { kind: "object"; object: PlacedFloorplanObject }
  | { kind: "structure"; item: SelectedStructureItem };

export type FloorplanContextValue = {
  title: string;
  floors: FloorPlanData[];
  sortedFloors: FloorPlanData[];
  activeFloor: FloorPlanData;
  activeFloorIndex: number;
  objects: PlacedFloorplanObject[];
  floorObjects: PlacedFloorplanObject[];
  catalog: FloorplanObjectTemplate[];
  templateMap: Map<string, FloorplanObjectTemplate>;
  selectedObjectId: string | null;
  selectedObject: PlacedFloorplanObject | null;
  selectedTemplate: FloorplanObjectTemplate | undefined;
  gridSnapStep: number;
  isSnapEnabled: boolean;
  setIsSnapEnabled: (enabled: boolean) => void;
  openingWidth: number;
  isViewOnly: boolean;
  editableStructure: boolean;
  editableObjects: boolean;
  hasAnyEditPermission: boolean;
  viewMode: FloorplanViewMode;
  setViewMode: (mode: FloorplanViewMode) => void;
  paletteTab: "objects" | "structure";
  setPaletteTab: (tab: "objects" | "structure") => void;
  activeTool: Floorplan2DTool;
  setActiveTool: (tool: Floorplan2DTool) => void;
  activePlacementType: string | null;
  setActivePlacementType: (type: string | null) => void;
  isHammerMode: boolean;
  setIsHammerMode: (next: boolean) => void;
  isEyedropperMode: boolean;
  setIsEyedropperMode: (next: boolean) => void;
  eyedropperBlockTemplate: Pick<
    FloorDecorativeBlock2D,
    "kind" | "width" | "depth" | "height" | "elevation" | "rotationY"
  > | null;
  setEyedropperBlockTemplate: (
    tpl: Pick<
      FloorDecorativeBlock2D,
      "kind" | "width" | "depth" | "height" | "elevation" | "rotationY"
    > | null,
  ) => void;
  eyedropperOpeningWidth: number | null;
  setEyedropperOpeningWidth: (w: number | null) => void;
  eyedropperObjectTemplate: EyedropperObjectTemplate | null;
  setEyedropperObjectTemplate: (tpl: EyedropperObjectTemplate | null) => void;
  eyedropperStairTemplate: EyedropperStairTemplate | null;
  setEyedropperStairTemplate: (tpl: EyedropperStairTemplate | null) => void;
  clearEyedropperTemplates: () => void;
  pickEyedropperTarget: (target: EyedropperPickTarget) => void;
  handleBulldozeFloorOnly: () => void;
  isMoveBuildingMode: boolean;
  setIsMoveBuildingMode: (next: boolean) => void;
  selectedStructure: SelectedStructureItem | null;
  setSelectedStructure: (item: SelectedStructureItem | null) => void;
  showLabels: boolean;
  setShowLabels: (next: boolean) => void;
  focusRequest: FloorplanLabelFocusRequest | null;
  focusFloorLabel: (floorId: string, labelId: string) => void;
  handleMoveBuilding: (dx: number, dz: number) => void;
  lotSize: WallBoxSize;
  handleLotSizeChange: (width: number, depth: number) => void;
  northAngleDeg: number;
  setNorthAngleDeg: (next: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  isPrinting: boolean;
  isFullscreen: boolean;
  undo: () => void;
  redo: () => void;
  print: () => void;
  toggleFullscreen: () => void;
  selectFloor: (floorId: string) => void;
  selectObject: (objectId: string | null) => void;
  commitFloors: (nextFloors: FloorPlanData[], pushUndo?: boolean) => void;
  commitObjects: (
    nextObjects: PlacedFloorplanObject[],
    pushUndo?: boolean,
  ) => void;
  handleFloorChange: (nextFloor: FloorPlanData) => void;
  handlePlaceObject2D: (type: string, coords: { x: number; z: number }) => void;
  handlePlaceObject3D: (
    type: string,
    snap: SnapSurfaceResult,
    keepPlacementMode?: boolean,
  ) => void;
  handleMoveObject2D: (
    objectId: string,
    coords: { x: number; z: number },
  ) => void;
  handleMoveObject3D: (objectId: string, snap: SnapSurfaceResult) => void;
  handleRotateObject: (objectId: string) => void;
  handleUpdateObjectElevation: (objectId: string, elevation: number) => void;
  handleUpdateObjectRotation: (objectId: string, rotationY: number) => void;
  handleUpdateObjectLabel: (objectId: string, label: string) => void;
  handleUpdateObjectMeta: (
    objectId: string,
    meta: Record<string, unknown>,
  ) => void;
  handleDuplicateObject: (objectId: string) => void;
  handleDeleteObject: (objectId: string) => void;
  handleBulldozeFloor: () => void;
  toggleViewOnly: (next: boolean) => void;
  camera2D: Floorplan2DCameraState;
  setCamera2D: (next: Floorplan2DCameraState) => void;
  camera3D: Floorplan3DCameraState | null;
  setCamera3D: (next: Floorplan3DCameraState | null) => void;
  default3DConfig?: Floorplan3DConfig;
  wallVisibility: FloorplanWallVisibility;
  setWallVisibility: (next: FloorplanWallVisibility) => void;
};

export type FloorplanActionsContextValue = Pick<
  FloorplanContextValue,
  | "setViewMode"
  | "setPaletteTab"
  | "setActiveTool"
  | "setActivePlacementType"
  | "setIsHammerMode"
  | "setIsEyedropperMode"
  | "setEyedropperBlockTemplate"
  | "setEyedropperOpeningWidth"
  | "setEyedropperObjectTemplate"
  | "setEyedropperStairTemplate"
  | "clearEyedropperTemplates"
  | "pickEyedropperTarget"
  | "setIsMoveBuildingMode"
  | "setShowLabels"
  | "setSelectedStructure"
  | "setNorthAngleDeg"
  | "toggleFullscreen"
  | "selectFloor"
  | "selectObject"
  | "undo"
  | "redo"
  | "handleMoveBuilding"
  | "handleFloorChange"
  | "handlePlaceObject2D"
  | "handlePlaceObject3D"
  | "handleMoveObject2D"
  | "handleMoveObject3D"
  | "handleRotateObject"
  | "handleUpdateObjectElevation"
  | "handleUpdateObjectLabel"
  | "handleUpdateObjectMeta"
  | "handleDuplicateObject"
  | "handleDeleteObject"
  | "handleBulldozeFloor"
  | "toggleViewOnly"
  | "setCamera2D"
  | "setCamera3D"
  | "setWallVisibility"
>;

export type FloorplanFloorManagerItemProps = {
  floor: FloorPlanData;
  index: number;
  canDelete: boolean;
  isDragDisabled: boolean;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onReorder: (sourceIndex: number, targetIndex: number) => void;
};
