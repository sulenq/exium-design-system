// src/design-system/components/floorplan/components/floorplan-3d-view.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { FloorplanStructurePanel } from "@/design-system/components/floorplan/components/floorplan.structure-panel";
import { FloorplanCompass } from "@/design-system/components/floorplan/components/floorplan.compass";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { FLOORPLAN_OBJECTS } from "@/design-system/components/floorplan/constants/floorplan.objects.constants";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_GRID_SNAP_STEP,
  DEFAULT_WINDOW_WIDTH,
  STRUCTURE_GRID_SNAP_STEP,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorDecorativeBlock2D,
  FloorPlanData,
  FloorRoomLabel2D,
  FloorStair2D,
  Floorplan3DConfig,
  Floorplan3DViewProps,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
  SelectedStructureItem,
  SnapSurfaceResult,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  buildBlockDragGhostGroup,
  buildLabelDragGhostGroup,
  buildOpeningDragGhostGroup,
  buildSegmentDrawGhostGroup,
  buildStairDragGhostGroup,
  buildStructureHoverGhostGroup,
  clearGroupChildren,
  createFloorDragIndicator,
  disposeObject3D,
  raycastStructureFromMeshes,
  raycastWallPointFromMeshes,
  setStructureItemVisible,
  updateFloorDragIndicator,
} from "@/design-system/components/floorplan/utils/floorplan.3d-ghost.utils";
import {
  buildPlacedObjectGroup,
  getObjectIndicatorTransform,
} from "@/design-system/components/floorplan/utils/floorplan.3d-object.utils";
import {
  clampBuildingDelta,
  computeBuildingBounds,
} from "@/design-system/components/floorplan/utils/floorplan.building.utils";
import { buildFloorStructureGroup } from "@/design-system/components/floorplan/models/structures/floorplan.structure-3d.model";
import {
  appendFloorPolygonToFloor,
  cutTileFromFloorPolygons,
  doesTileOverlapFloorPolygons,
  getEffectiveFloorPolygons,
} from "@/design-system/components/floorplan/utils/floorplan.polygon.utils";
import {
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
  snapLabelPosition,
  toolToBlockKind,
  toolToStairShape,
} from "@/design-system/components/floorplan/utils/floorplan.structure-actions.utils";
import { updateLabelSpritesPixelScale } from "@/design-system/components/floorplan/utils/floorplan.3d-label.utils";
import { getFloorplanSceneBgHex } from "@/design-system/components/floorplan/utils/floorplan.color.utils";
import {
  computeAlignmentSnap,
  getStairwellHolesForFloor,
  resolveObjectSurfacePlacement,
  resolvePreservedObjectMove,
  validateOpeningPlacement,
} from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useColorMode } from "@/design-system/hooks/use-color-mode";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  ArrowCounterClockwiseIcon,
  GridFourIcon,
  MinusSquareIcon,
  SquareHalfIcon,
  WallIcon,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const _rayMouse = new THREE.Vector2();
const _hitPoint = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function computeDefaultCameraOffsets(
  lotWidth: number,
  lotDepth: number,
  aspect: number,
): { dist: number; yOffset: number; zOffset: number; maxDistance: number } {
  const fovHalfRad = (20 * Math.PI) / 180;
  const tanHalfV = Math.tan(fovHalfRad);
  const tanHalfH = tanHalfV * Math.max(0.5, aspect);
  const distForW = ((lotWidth / 2) * 1.45) / tanHalfH;
  const distForD = (((lotDepth / 2) * 0.68 + 1.8) * 1.45) / tanHalfV;
  const dist = Math.max(32, distForW, distForD);
  return {
    dist,
    yOffset: dist * 0.633,
    zOffset: dist * 0.774,
    maxDistance: Math.max(96, dist * 2.8),
  };
}

function resolveConfiguredCamera3D(
  pose: { dist: number; yOffset: number; zOffset: number; maxDistance: number },
  elevationY: number,
  config?: Floorplan3DConfig,
): {
  position: [number, number, number];
  target: [number, number, number];
  dist: number;
} {
  const scale = config?.distanceScale ?? 1;
  const dist = Math.max(5, Math.min(pose.maxDistance, pose.dist * scale));
  const azimuthRad = ((config?.azimuthDeg ?? 0) * Math.PI) / 180;
  const isTopPreset =
    config?.cameraPreset === "top" && config?.polarDeg === undefined;

  if (isTopPreset) {
    const eps = 0.01;
    return {
      position: [
        Math.sin(azimuthRad) * eps,
        elevationY + dist,
        Math.cos(azimuthRad) * eps,
      ],
      target: [0, elevationY, 0],
      dist,
    };
  }

  if (config?.polarDeg !== undefined) {
    const clampedPolarDeg = Math.max(0.5, Math.min(86, config.polarDeg));
    const polarRad = (clampedPolarDeg * Math.PI) / 180;
    const horiz = Math.sin(polarRad) * dist;
    return {
      position: [
        Math.sin(azimuthRad) * horiz,
        elevationY + Math.cos(polarRad) * dist,
        Math.cos(azimuthRad) * horiz,
      ],
      target: [0, elevationY, 0],
      dist,
    };
  }

  if (config?.azimuthDeg !== undefined) {
    const horiz = pose.zOffset * scale;
    return {
      position: [
        Math.sin(azimuthRad) * horiz,
        elevationY + pose.yOffset * scale,
        Math.cos(azimuthRad) * horiz,
      ],
      target: [0, elevationY + 0.8, 0],
      dist,
    };
  }

  return {
    position: [0, elevationY + pose.yOffset * scale, pose.zOffset * scale],
    target: [0, elevationY + 0.8, 0],
    dist,
  };
}

export const Floorplan3DView = (props: Floorplan3DViewProps) => {
  // Props
  const {
    floors,
    activeFloorId,
    objects,
    catalog,
    selectedObjectId,
    activePlacementType,
    editableObjects,
    gridSnapStep = DEFAULT_GRID_SNAP_STEP,
    isSnapEnabled = true,
    // onSelectFloor,
    onSelectObject,
    onPlaceObject,
    onMoveObject,
    onCancelPlacement,
    editableStructure = false,
    onFloorChange,
    activeTool = "select",
    onSelectTool,
    selectedStructure = null,
    onSelectStructure,
    openingWidth = 0.9,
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
    initialCameraState = null,
    onCameraStateChange,
    default3DConfig,
    wallVisibility: controlledWallVisibility,
    onWallVisibilityChange,
  } = props;

  // Stores & Hooks
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const primaryColorHex = useThemeStore((s) => s.theme.primaryColorHex);
  const radii = useThemeStore((s) => s.theme.radii);
  const {
    eyedropperBlockTemplate,
    eyedropperOpeningWidth,
    eyedropperObjectTemplate,
    eyedropperStairTemplate,
    pickEyedropperTarget,
  } = useFloorplanContext();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  // Refs
  const mountRef = useRef<HTMLDivElement | null>(null);
  const prevElevationRef = useRef<number | null>(null);
  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    structureRoot: THREE.Group;
    objectsRoot: THREE.Group;
    ghostRoot: THREE.Group;
    guidesRoot: THREE.Group;
    upperWallMaterials: THREE.MeshStandardMaterial[];
    upperWallMeshes: THREE.Mesh[];
    objectHitboxes: THREE.Mesh[];
    objectGroups: Map<string, THREE.Group>;
    dragIndicator: THREE.Group;
    requestRender: () => void;
    setTopDownView: () => void;
    resetView: () => void;
    cancelDrawing: () => void;
  } | null>(null);

  // States
  const setSelectedStructure = (item: SelectedStructureItem | null) =>
    onSelectStructure?.(item);
  const [cameraAzimuthDeg, setCameraAzimuthDeg] = useState(() => {
    if (!initialCameraState) return Math.round(default3DConfig?.azimuthDeg ?? 0);
    return Math.round(
      (Math.atan2(
        initialCameraState.position[0] - initialCameraState.target[0],
        initialCameraState.position[2] - initialCameraState.target[2],
      ) *
        180) /
        Math.PI,
    );
  });
  const [isCameraMoved, setIsCameraMoved] = useState(() =>
    Boolean(initialCameraState?.isCameraMoved),
  );
  const [internalWallVisibility, setInternalWallVisibility] = useState<
    "full" | "transparent" | "none"
  >("full");
  const resolvedWallVisibility =
    controlledWallVisibility ?? internalWallVisibility;
  const setWallVisibility = (next: "full" | "transparent" | "none") => {
    if (controlledWallVisibility === undefined) {
      setInternalWallVisibility(next);
    }
    onWallVisibilityChange?.(next);
  };
  const wallOpacity =
    resolvedWallVisibility === "full"
      ? 1
      : resolvedWallVisibility === "transparent"
        ? 0.35
        : 0;
  const [webglError] = useState(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) return true;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return false;
    } catch {
      return true;
    }
  });

  // Derived Values
  const activeFloor = useMemo(
    () => floors.find((f) => f.id === activeFloorId) || floors[0],
    [floors, activeFloorId],
  );

  const isStructureTool =
    Boolean(editableStructure) &&
    activeTool !== "select" &&
    !activePlacementType &&
    !isHammerMode &&
    !isMoveBuildingMode;

  const selectedSegment = useMemo(() => {
    if (selectedStructure?.kind !== "segment" || !activeFloor) return null;
    return (
      activeFloor.segments.find((s) => s.id === selectedStructure.id) ?? null
    );
  }, [activeFloor, selectedStructure]);

  const selectedOpening = useMemo(() => {
    if (selectedStructure?.kind !== "opening" || !activeFloor) return null;
    const seg = activeFloor.segments.find(
      (s) => s.id === selectedStructure.parentId,
    );
    const op = (seg?.openings ?? []).find((o) => o.id === selectedStructure.id);
    return seg && op ? { opening: op, segmentId: seg.id } : null;
  }, [activeFloor, selectedStructure]);

  const selectedStair = useMemo(() => {
    if (selectedStructure?.kind !== "stair" || !activeFloor) return null;
    return (
      (activeFloor.stairs ?? []).find((s) => s.id === selectedStructure.id) ??
      null
    );
  }, [activeFloor, selectedStructure]);

  const selectedBlock = useMemo(() => {
    if (selectedStructure?.kind !== "block" || !activeFloor) return null;
    return (
      (activeFloor.blocks ?? []).find((b) => b.id === selectedStructure.id) ??
      null
    );
  }, [activeFloor, selectedStructure]);

  const selectedLabel = useMemo(() => {
    if (selectedStructure?.kind !== "label" || !activeFloor) return null;
    return (
      (activeFloor.labels ?? []).find((l) => l.id === selectedStructure.id) ??
      null
    );
  }, [activeFloor, selectedStructure]);

  const templateMap = useMemo(() => {
    const m = new Map<string, FloorplanObjectTemplate>();
    for (const tpl of catalog) m.set(tpl.type, tpl);
    return m;
  }, [catalog]);

  const propsRef = useRef({
    floors,
    activeFloor,
    objects,
    templateMap,
    selectedObjectId,
    activePlacementType,
    editableObjects,
    gridSnapStep,
    isSnapEnabled,
    isDark,
    onSelectObject,
    onPlaceObject,
    onMoveObject,
    onCancelPlacement,
    editableStructure,
    onFloorChange,
    activeTool,
    onSelectTool,
    openingWidth,
    selectedStructure,
    onSelectStructure,
    isHammerMode,
    isEyedropperMode,
    eyedropperBlockTemplate,
    eyedropperOpeningWidth,
    eyedropperObjectTemplate,
    eyedropperStairTemplate,
    pickEyedropperTarget,
    isMoveBuildingMode,
    onMoveBuilding,
    allFloors,
    allObjects,
    onDeleteObject,
    initialCameraState,
    onCameraStateChange,
    default3DConfig,
  });

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (isHammerMode) {
      eng.renderer.domElement.style.cursor = "crosshair";
    } else {
      eng.dragIndicator.visible = false;
      eng.requestRender();
      if (editableStructure && activeTool !== "select") {
        eng.renderer.domElement.style.cursor = "crosshair";
      } else {
        eng.renderer.domElement.style.cursor = "grab";
      }
    }
  }, [isHammerMode, editableStructure, activeTool]);

  useEffect(() => {
    propsRef.current = {
      floors,
      activeFloor,
      objects,
      templateMap,
      selectedObjectId,
      activePlacementType,
      editableObjects,
      gridSnapStep,
      isSnapEnabled,
      isDark,
      onSelectObject,
      onPlaceObject,
      onMoveObject,
      onCancelPlacement,
      editableStructure,
      onFloorChange,
      activeTool,
      onSelectTool,
      openingWidth,
      selectedStructure,
      onSelectStructure,
      isHammerMode,
      isEyedropperMode,
      eyedropperBlockTemplate,
      eyedropperOpeningWidth,
      eyedropperObjectTemplate,
      eyedropperStairTemplate,
      pickEyedropperTarget,
      isMoveBuildingMode,
      onMoveBuilding,
      allFloors,
      allObjects,
      onDeleteObject,
      initialCameraState,
      onCameraStateChange,
      default3DConfig,
    };
  });

  // Effect 1: Mount WebGLRenderer & Scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = getFloorplanSceneBgHex(propsRef.current.isDark);
    scene.background = null;
    scene.fog = new THREE.Fog(bgHex, 52, 130);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(30, 26, 12);
    keyLight.castShadow = false;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -24;
    keyLight.shadow.camera.right = 24;
    keyLight.shadow.camera.top = 24;
    keyLight.shadow.camera.bottom = -24;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.45);
    fillLight.position.set(-22, 10, -18);
    scene.add(fillLight);

    const structureRoot = new THREE.Group();
    const objectsRoot = new THREE.Group();
    const ghostRoot = new THREE.Group();
    const guidesRoot = new THREE.Group();
    scene.add(structureRoot, objectsRoot, ghostRoot, guidesRoot);

    const initFloor = propsRef.current.activeFloor;
    const initY = initFloor?.elevationY ?? 0;
    const initPose = computeDefaultCameraOffsets(
      initFloor?.width ?? 16,
      initFloor?.depth ?? 12,
      width / height,
    );
    const camera = new THREE.PerspectiveCamera(
      40,
      width / height,
      0.2,
      Math.max(220, initPose.maxDistance * 3),
    );
    const savedCam = propsRef.current.initialCameraState;
    const configuredPose = resolveConfiguredCamera3D(
      initPose,
      initY,
      propsRef.current.default3DConfig,
    );
    if (savedCam) {
      const elevDelta = initY - savedCam.elevationY;
      const zoomScale =
        savedCam.defaultDist > 1e-4 ? initPose.dist / savedCam.defaultDist : 1;
      const targetX = savedCam.target[0];
      const targetY = savedCam.target[1] + elevDelta;
      const targetZ = savedCam.target[2];
      const dx = (savedCam.position[0] - savedCam.target[0]) * zoomScale;
      const dy = (savedCam.position[1] - savedCam.target[1]) * zoomScale;
      const dz = (savedCam.position[2] - savedCam.target[2]) * zoomScale;
      camera.position.set(targetX + dx, targetY + dy, targetZ + dz);
    } else {
      camera.position.set(...configuredPose.position);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 5;
    controls.maxDistance = initPose.maxDistance;
    controls.screenSpacePanning = false;
    controls.zoomToCursor = true;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    if (savedCam) {
      const elevDelta = initY - savedCam.elevationY;
      controls.target.set(
        savedCam.target[0],
        savedCam.target[1] + elevDelta,
        savedCam.target[2],
      );
    } else {
      controls.target.set(...configuredPose.target);
    }
    controls.update();

    let frameId = 0;
    let disposed = false;
    let renderQueued = false;

    const requestRender = () => {
      if (disposed || renderQueued) return;
      renderQueued = true;
      frameId = requestAnimationFrame(() => {
        renderQueued = false;
        if (disposed) return;
        controls.update();
        updateLabelSpritesPixelScale(
          scene,
          Math.max(container.clientHeight, 260),
          camera.fov,
        );
        renderer.render(scene, camera);
      });
    };

    let lastAzimuthDeg = savedCam
      ? Math.round(
          (Math.atan2(
            savedCam.position[0] - savedCam.target[0],
            savedCam.position[2] - savedCam.target[2],
          ) *
            180) /
            Math.PI,
        )
      : Math.round(propsRef.current.default3DConfig?.azimuthDeg ?? 0);
    let lastCameraMoved = Boolean(savedCam?.isCameraMoved);
    let dirtyCamera3D = false;
    let currentDefaultDist = configuredPose.dist;
    let saveCameraTimer: number | null = null;
    const clearSaveCameraTimer = () => {
      if (saveCameraTimer !== null) {
        window.clearTimeout(saveCameraTimer);
        saveCameraTimer = null;
      }
    };
    const saveCameraState = () => {
      clearSaveCameraTimer();
      dirtyCamera3D = false;
      const cur = propsRef.current;
      if (!lastCameraMoved) {
        cur.onCameraStateChange?.(null);
        return;
      }
      const fl = cur.activeFloor;
      const currentPose = computeDefaultCameraOffsets(
        fl?.width ?? 16,
        fl?.depth ?? 12,
        camera.aspect,
      );
      currentDefaultDist = currentPose.dist;
      cur.onCameraStateChange?.({
        position: [camera.position.x, camera.position.y, camera.position.z],
        target: [controls.target.x, controls.target.y, controls.target.z],
        elevationY: fl?.elevationY ?? 0,
        defaultDist: currentPose.dist,
        isCameraMoved: true,
        viewportWidth: Math.max(container.clientWidth, 280),
        viewportHeight: Math.max(container.clientHeight, 260),
      });
    };
    const scheduleSaveCameraState = () => {
      clearSaveCameraTimer();
      saveCameraTimer = window.setTimeout(() => {
        saveCameraTimer = null;
        if (!disposed && dirtyCamera3D) {
          saveCameraState();
        }
      }, 120);
    };
    const markCameraMoved = () => {
      dirtyCamera3D = true;
      if (!lastCameraMoved) {
        lastCameraMoved = true;
        setIsCameraMoved(true);
      }
    };
    const handleControlsChange = () => {
      requestRender();
      if (lastCameraMoved) {
        // OrbitControls wheel damping keeps moving camera.position after `end` fires,
        // so mark dirty and debounce-save until damping settles.
        dirtyCamera3D = true;
        scheduleSaveCameraState();
      }
      const azDeg = Math.round(
        (Math.atan2(
          camera.position.x - controls.target.x,
          camera.position.z - controls.target.z,
        ) *
          180) /
          Math.PI,
      );
      if (azDeg !== lastAzimuthDeg) {
        lastAzimuthDeg = azDeg;
        setCameraAzimuthDeg(azDeg);
      }
    };
    controls.addEventListener("start", markCameraMoved);
    controls.addEventListener("change", handleControlsChange);
    controls.addEventListener("end", saveCameraState);

    // Raycasting & Sims-lite direct drag state
    const raycaster = new THREE.Raycaster();
    let pointerDownXY = { x: 0, y: 0 };
    let draggingObj: {
      object: PlacedFloorplanObject;
      template: FloorplanObjectTemplate;
      lastSnap: SnapSurfaceResult;
      grabOffsetX: number;
      grabOffsetZ: number;
    } | null = null;
    let lastGhostSnap: SnapSurfaceResult | null = null;
    let lastGhostType: string | null = null;
    let floorPolygonDraft: Array<{ x: number; z: number }> = [];
    let draggingBuilding: {
      startX: number;
      startZ: number;
      bounds: ReturnType<typeof computeBuildingBounds>;
      lastDx: number;
      lastDz: number;
      savedMats: Map<THREE.Material, { opacity: number; transparent: boolean }>;
    } | null = null;

    const applyBuildingGhost = (
      savedMats: Map<THREE.Material, { opacity: number; transparent: boolean }>,
    ) => {
      const visit = (root: THREE.Object3D) => {
        root.traverse((child) => {
          if (!(child as THREE.Mesh).isMesh) return;
          const mesh = child as THREE.Mesh;
          if (mesh.userData?.isFloorSurface) return;
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          for (const mat of mats) {
            if (!mat || savedMats.has(mat)) continue;
            savedMats.set(mat, {
              opacity: mat.opacity,
              transparent: mat.transparent,
            });
            mat.transparent = true;
            mat.opacity = Math.min(mat.opacity, 0.45);
            mat.needsUpdate = true;
          }
        });
      };
      visit(structureRoot);
      visit(objectsRoot);
    };

    const restoreBuildingGhost = (
      savedMats: Map<THREE.Material, { opacity: number; transparent: boolean }>,
    ) => {
      savedMats.forEach((orig, mat) => {
        mat.opacity = orig.opacity;
        mat.transparent = orig.transparent;
        mat.needsUpdate = true;
      });
      savedMats.clear();
    };

    // Sims 4-style square floor drag indicator + filled caret pointing toward object/structure face (+Z)
    const dragIndicator = createFloorDragIndicator();
    scene.add(dragIndicator);

    const updateMouseNDC = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const raycastFloorPlane = (floorY: number) => {
      raycaster.setFromCamera(_rayMouse, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floorY);
      return raycaster.ray.intersectPlane(plane, _hitPoint);
    };

    const updateAlignmentGuides = (
      guides: { axis: "x" | "z"; value: number }[],
      floor: FloorPlanData,
    ) => {
      while (guidesRoot.children.length > 0) {
        guidesRoot.remove(guidesRoot.children[0]);
      }
      if (guides.length === 0) return;
      const mat = new THREE.LineBasicMaterial({
        color: 0xea580c,
        transparent: true,
        opacity: 0.75,
      });
      for (const g of guides) {
        const pts =
          g.axis === "x"
            ? [
                new THREE.Vector3(
                  g.value,
                  floor.elevationY + 0.04,
                  -floor.depth / 2,
                ),
                new THREE.Vector3(
                  g.value,
                  floor.elevationY + 0.04,
                  floor.depth / 2,
                ),
              ]
            : [
                new THREE.Vector3(
                  -floor.width / 2,
                  floor.elevationY + 0.04,
                  g.value,
                ),
                new THREE.Vector3(
                  floor.width / 2,
                  floor.elevationY + 0.04,
                  g.value,
                ),
              ];
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          mat,
        );
        guidesRoot.add(line);
      }
    };

    let drawingStructure: {
      kind: "wall" | "fence" | "glass-wall";
      x1: number;
      z1: number;
      x2: number;
      z2: number;
    } | null = null;
    let draggingStair: {
      stair: FloorStair2D;
      movedStair: FloorStair2D;
      startX: number;
      startZ: number;
      lastDx: number;
      lastDz: number;
    } | null = null;
    let draggingBlock: {
      block: FloorDecorativeBlock2D;
      movedBlock: FloorDecorativeBlock2D;
      startX: number;
      startZ: number;
      lastDx: number;
      lastDz: number;
    } | null = null;
    let draggingLabel: {
      label: FloorRoomLabel2D;
      movedLabel: FloorRoomLabel2D;
      startX: number;
      startZ: number;
      lastDx: number;
      lastDz: number;
    } | null = null;
    let draggingOpening: {
      kind: "door" | "window";
      openingId: string;
      origSegId: string;
      targetSegId: string;
      offsetRatio: number;
      width: number;
      moved: boolean;
    } | null = null;
    const _planeHit = new THREE.Vector3();
    const raycastFloorPt = (e: PointerEvent) => {
      const cur = propsRef.current;
      if (!cur.activeFloor) return null;
      updateMouseNDC(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const plane = new THREE.Plane(
        new THREE.Vector3(0, 1, 0),
        -cur.activeFloor.elevationY,
      );
      if (!raycaster.ray.intersectPlane(plane, _planeHit)) return null;
      const step = cur.isSnapEnabled ? cur.gridSnapStep || 0.5 : 0;
      const hw = cur.activeFloor.width / 2;
      const hd = cur.activeFloor.depth / 2;
      const snappedX =
        step > 0
          ? Math.round(_planeHit.x / step) * step
          : Number(_planeHit.x.toFixed(3));
      const snappedZ =
        step > 0
          ? Math.round(_planeHit.z / step) * step
          : Number(_planeHit.z.toFixed(3));
      return {
        x: Math.max(-hw, Math.min(hw, snappedX)),
        z: Math.max(-hd, Math.min(hd, snappedZ)),
        rawX: _planeHit.x,
        rawZ: _planeHit.z,
      };
    };

    const resolveOpeningTargetAtPointer = (
      e: PointerEvent,
      floor: FloorPlanData,
      structureRootObj: THREE.Object3D,
    ) => {
      updateMouseNDC(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const wallHit = raycastWallPointFromMeshes(
        raycaster,
        structureRootObj,
        floor,
      );
      if (wallHit) {
        return {
          rawX: wallHit.x,
          rawZ: wallHit.z,
          preferredSegId: wallHit.segId,
        };
      }
      const floorPt = raycastFloorPt(e);
      return floorPt ? { rawX: floorPt.rawX, rawZ: floorPt.rawZ } : null;
    };

    const pickStructureAtEvent = (
      e: PointerEvent,
      floor: FloorPlanData,
      structureRootObj: THREE.Object3D,
    ) => {
      const pt = raycastFloorPt(e);
      const meshHit = raycastStructureFromMeshes(
        raycaster,
        structureRootObj,
        floor.id,
      );
      const hit =
        meshHit ?? (pt ? findStructureAtPoint(floor, pt.rawX, pt.rawZ) : null);
      return { hit, pt };
    };

    const offsetLotGrid = (dx: number, dz: number) => {
      structureRoot.traverse((child) => {
        if (child.userData?.isLotGrid) {
          child.position.set(-dx, 0, -dz);
        }
      });
    };

    const isPointerOverBuilding = (
      e: PointerEvent,
      bounds: ReturnType<typeof computeBuildingBounds>,
      floorY: number,
    ) => {
      updateMouseNDC(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(
        [structureRoot, objectsRoot],
        true,
      );
      if (
        hits.some(
          (h) =>
            (h.object as THREE.Mesh).isMesh &&
            !h.object.userData?.isFloorSurface,
        )
      ) {
        return true;
      }
      if (!bounds) return false;
      const pt = raycastFloorPlane(floorY);
      if (!pt) return false;
      return (
        pt.x >= bounds.minX - 0.4 &&
        pt.x <= bounds.maxX + 0.4 &&
        pt.z >= bounds.minZ - 0.4 &&
        pt.z <= bounds.maxZ + 0.4
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDownXY = { x: e.clientX, y: e.clientY };

      const cur = propsRef.current;
      const eng = engineRef.current;
      if (!eng) return;

      if (cur.isHammerMode) return;

      if (cur.isMoveBuildingMode && cur.activeFloor) {
        const bounds = computeBuildingBounds(
          cur.allFloors ?? cur.floors,
          cur.allObjects ?? cur.objects,
        );
        const isInside = isPointerOverBuilding(
          e,
          bounds,
          cur.activeFloor.elevationY,
        );
        updateMouseNDC(e);
        const pt = raycastFloorPlane(cur.activeFloor.elevationY);
        if (isInside && bounds && pt) {
          e.stopPropagation();
          e.preventDefault();
          const savedMats = new Map<
            THREE.Material,
            { opacity: number; transparent: boolean }
          >();
          applyBuildingGhost(savedMats);
          draggingBuilding = {
            startX: pt.x,
            startZ: pt.z,
            bounds,
            lastDx: 0,
            lastDz: 0,
            savedMats,
          };
          controls.enabled = false;
          renderer.domElement.style.cursor = "grabbing";
          requestRender();
        }
        return;
      }

      // 3D Structure editing (draw wall/fence, place door/window/stair, drag stair)
      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeFloor
      ) {
        // Wall, fence, door, window, wall-box, and stair placement happen on pointerUp (click)
        if (
          cur.activeTool === "floor" ||
          cur.activeTool === "wall" ||
          cur.activeTool === "fence" ||
          cur.activeTool === "glass-wall" ||
          cur.activeTool === "wall-box" ||
          cur.activeTool === "door" ||
          cur.activeTool === "window" ||
          cur.activeTool === "stair" ||
          cur.activeTool === "stair-l" ||
          cur.activeTool === "stair-u" ||
          toolToBlockKind(cur.activeTool) !== null
        ) {
          return;
        }

        if (cur.activeTool === "select") {
          const { hit, pt } = pickStructureAtEvent(
            e,
            cur.activeFloor,
            eng.structureRoot,
          );
          const isAlreadySelected =
            hit !== null &&
            cur.selectedStructure?.kind === hit.kind &&
            cur.selectedStructure.id === hit.id;
          if (!isAlreadySelected || !hit) {
            return;
          }
          if (hit.kind === "stair" && pt) {
            const hitStair = (cur.activeFloor.stairs ?? []).find(
              (s) => s.id === hit.id,
            );
            if (hitStair) {
              controls.enabled = false;
              renderer.domElement.style.cursor = "grabbing";
              draggingStair = {
                stair: hitStair,
                movedStair: hitStair,
                startX: pt.rawX,
                startZ: pt.rawZ,
                lastDx: 0,
                lastDz: 0,
              };
            }
          } else if (hit.kind === "block" && pt) {
            const hitBlock = (cur.activeFloor.blocks ?? []).find(
              (b) => b.id === hit.id,
            );
            if (hitBlock) {
              controls.enabled = false;
              renderer.domElement.style.cursor = "grabbing";
              draggingBlock = {
                block: hitBlock,
                movedBlock: hitBlock,
                startX: pt.rawX,
                startZ: pt.rawZ,
                lastDx: 0,
                lastDz: 0,
              };
            }
          } else if (hit.kind === "label" && pt) {
            const hitLabel = (cur.activeFloor.labels ?? []).find(
              (l) => l.id === hit.id,
            );
            if (hitLabel) {
              controls.enabled = false;
              renderer.domElement.style.cursor = "grabbing";
              draggingLabel = {
                label: hitLabel,
                movedLabel: hitLabel,
                startX: pt.rawX,
                startZ: pt.rawZ,
                lastDx: 0,
                lastDz: 0,
              };
            }
          } else if (hit.kind === "opening") {
            const seg = cur.activeFloor.segments.find(
              (s) => s.id === hit.parentId,
            );
            const op = (seg?.openings ?? []).find((o) => o.id === hit.id);
            if (seg && op) {
              controls.enabled = false;
              renderer.domElement.style.cursor = "grabbing";
              draggingOpening = {
                kind: op.kind,
                openingId: op.id,
                origSegId: seg.id,
                targetSegId: seg.id,
                offsetRatio: op.offsetRatio,
                width: op.width,
                moved: false,
              };
            }
          }
          return;
        }
      }

      if (!cur.editableObjects || cur.activePlacementType) return;

      updateMouseNDC(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(eng.objectHitboxes, false);
      if (hits.length > 0) {
        const objId = hits[0].object.userData.objectId as string;
        const foundObj = cur.objects.find((o) => o.id === objId);
        const tpl = foundObj ? cur.templateMap.get(foundObj.type) : undefined;
        if (foundObj && tpl && cur.selectedObjectId === objId) {
          controls.enabled = false;
          renderer.domElement.style.cursor = "grabbing";
          cur.onSelectObject(foundObj.id);
          const floorHit = raycastFloorPlane(cur.activeFloor.elevationY);
          draggingObj = {
            object: foundObj,
            template: tpl,
            grabOffsetX: floorHit ? foundObj.x - floorHit.x : 0,
            grabOffsetZ: floorHit ? foundObj.z - floorHit.z : 0,
            lastSnap: {
              valid: true,
              x: foundObj.x,
              y: foundObj.y,
              z: foundObj.z,
              rotationY: foundObj.rotationY ?? 0,
              attachedTo: foundObj.attachedTo,
              mountMode:
                tpl.mountSurface === "ceiling"
                  ? "ceiling"
                  : foundObj.attachedTo
                    ? "wall"
                    : "floor",
            },
          };
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (drawingStructure) {
        const pt = raycastFloorPt(e);
        const cur = propsRef.current;
        if (pt && cur.activeFloor) {
          drawingStructure.x2 = pt.x;
          drawingStructure.z2 = pt.z;
          clearGroupChildren(ghostRoot);
          ghostRoot.add(
            buildSegmentDrawGhostGroup({
              ...drawingStructure,
              elevationY: cur.activeFloor.elevationY,
            }),
          );
          requestRender();
        }
        return;
      }

      if (draggingLabel) {
        const pt = raycastFloorPt(e);
        const cur = propsRef.current;
        const eng = engineRef.current;
        if (pt && cur.activeFloor && eng) {
          const dx = pt.rawX - draggingLabel.startX;
          const dz = pt.rawZ - draggingLabel.startZ;
          const { x: sx, z: sz } = snapLabelPosition(
            draggingLabel.label.x + dx,
            draggingLabel.label.z + dz,
            cur.activeFloor.width,
            cur.activeFloor.depth,
            cur.isSnapEnabled ? cur.gridSnapStep || 0.5 : 0,
          );
          draggingLabel.lastDx = sx - draggingLabel.label.x;
          draggingLabel.lastDz = sz - draggingLabel.label.z;
          draggingLabel.movedLabel = {
            ...draggingLabel.label,
            x: sx,
            z: sz,
          };
          setStructureItemVisible(
            eng.structureRoot,
            "labelId",
            draggingLabel.label.id,
            false,
          );
          const res = buildLabelDragGhostGroup(
            draggingLabel.movedLabel,
            cur.activeFloor.elevationY,
            cur.isDark,
          );
          clearGroupChildren(ghostRoot);
          ghostRoot.add(res.group);
          updateFloorDragIndicator(dragIndicator, res.indicator);
          requestRender();
        }
        return;
      }

      if (draggingBlock) {
        const pt = raycastFloorPt(e);
        const cur = propsRef.current;
        const eng = engineRef.current;
        if (pt && cur.activeFloor && eng) {
          const dx = pt.rawX - draggingBlock.startX;
          const dz = pt.rawZ - draggingBlock.startZ;
          const snappedPos = snapBlockToLotAndGrid(
            draggingBlock.block,
            draggingBlock.block.x + dx,
            draggingBlock.block.z + dz,
            cur.activeFloor.width,
            cur.activeFloor.depth,
            cur.isSnapEnabled ? STRUCTURE_GRID_SNAP_STEP : 0,
          );
          draggingBlock.lastDx = snappedPos.x - draggingBlock.block.x;
          draggingBlock.lastDz = snappedPos.z - draggingBlock.block.z;
          draggingBlock.movedBlock = {
            ...draggingBlock.block,
            x: snappedPos.x,
            z: snappedPos.z,
          };
          setStructureItemVisible(
            eng.structureRoot,
            "blockId",
            draggingBlock.block.id,
            false,
          );
          const res = buildBlockDragGhostGroup(
            draggingBlock.movedBlock,
            cur.activeFloor.elevationY,
            cur.isDark,
          );
          clearGroupChildren(ghostRoot);
          ghostRoot.add(res.group);
          updateFloorDragIndicator(dragIndicator, res.indicator);
          requestRender();
        }
        return;
      }

      if (draggingOpening) {
        const cur = propsRef.current;
        const eng = engineRef.current;
        if (cur.activeFloor && eng) {
          const target = resolveOpeningTargetAtPointer(
            e,
            cur.activeFloor,
            eng.structureRoot,
          );
          const snap = target
            ? resolveWallSnap(
                cur.activeFloor,
                target.rawX,
                target.rawZ,
                1.5,
                target.preferredSegId,
                {
                  openingWidth: draggingOpening.width,
                  disableSnap: !cur.isSnapEnabled,
                },
              )
            : null;
          const targetSeg = snap
            ? cur.activeFloor.segments.find((s) => s.id === snap.segId)
            : null;
          const check =
            snap && targetSeg
              ? validateOpeningPlacement(
                  targetSeg,
                  snap.offsetRatio,
                  draggingOpening.width,
                  draggingOpening.openingId,
                )
              : null;
          if (snap && targetSeg && check?.valid) {
            const cx =
              targetSeg.x1 + check.clampedRatio * (targetSeg.x2 - targetSeg.x1);
            const cz =
              targetSeg.z1 + check.clampedRatio * (targetSeg.z2 - targetSeg.z1);
            draggingOpening.targetSegId = snap.segId;
            draggingOpening.offsetRatio = check.clampedRatio;
            draggingOpening.moved = true;
            setStructureItemVisible(
              eng.structureRoot,
              "openingId",
              draggingOpening.openingId,
              false,
            );
            const res = buildOpeningDragGhostGroup({
              kind: draggingOpening.kind,
              x: cx,
              elevationY: cur.activeFloor.elevationY,
              z: cz,
              rotY: snap.rotY,
              width: draggingOpening.width,
              isDark: cur.isDark,
            });
            clearGroupChildren(ghostRoot);
            ghostRoot.add(res.group);
            updateFloorDragIndicator(dragIndicator, res.indicator);
            requestRender();
          }
        }
        return;
      }

      if (draggingStair) {
        const pt = raycastFloorPt(e);
        const cur = propsRef.current;
        if (pt && cur.activeFloor) {
          const dx = pt.rawX - draggingStair.startX;
          const dz = pt.rawZ - draggingStair.startZ;
          if (dx !== draggingStair.lastDx || dz !== draggingStair.lastDz) {
            draggingStair.lastDx = dx;
            draggingStair.lastDz = dz;
            const moved = translateStair(
              draggingStair.stair,
              dx,
              dz,
              !cur.isSnapEnabled,
            );
            draggingStair.movedStair = moved;
            const eng = engineRef.current;
            if (eng) {
              setStructureItemVisible(
                eng.structureRoot,
                "stairId",
                draggingStair.stair.id,
                false,
              );
            }
            const res = buildStairDragGhostGroup(moved, cur.isDark);
            clearGroupChildren(ghostRoot);
            ghostRoot.add(res.group);
            updateFloorDragIndicator(dragIndicator, res.indicator);
            requestRender();
          }
        }
        return;
      }

      const cur = propsRef.current;
      const eng = engineRef.current;
      if (!eng || !cur.activeFloor) return;

      updateMouseNDC(e);

      if (cur.isHammerMode) {
        renderer.domElement.style.cursor = "crosshair";
        raycaster.setFromCamera(_rayMouse, camera);
        const objHits = raycaster.intersectObjects(eng.objectHitboxes, false);
        if (objHits.length > 0) {
          const objId = objHits[0].object.userData.objectId as string;
          const obj = cur.objects.find((o) => o.id === objId);
          if (obj) {
            updateFloorDragIndicator(dragIndicator, {
              x: obj.x,
              y: cur.activeFloor.elevationY + 0.025,
              z: obj.z,
              rotY: obj.rotationY ?? 0,
            });
            requestRender();
            return;
          }
        }
        const { hit } = pickStructureAtEvent(
          e,
          cur.activeFloor,
          eng.structureRoot,
        );
        if (hit?.kind === "segment") {
          const seg = cur.activeFloor.segments.find((s) => s.id === hit.id);
          if (seg) {
            updateFloorDragIndicator(
              dragIndicator,
              getSegmentIndicatorTransform(seg, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        } else if (hit?.kind === "opening") {
          const seg = cur.activeFloor.segments.find(
            (s) => s.id === hit.parentId,
          );
          const op = (seg?.openings ?? []).find((o) => o.id === hit.id);
          if (seg && op) {
            updateFloorDragIndicator(
              dragIndicator,
              getOpeningIndicatorTransform(seg, op, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        } else if (hit?.kind === "stair") {
          const st = (cur.activeFloor.stairs ?? []).find(
            (s) => s.id === hit.id,
          );
          if (st) {
            const ind = getStairIndicatorTransform(st);
            updateFloorDragIndicator(dragIndicator, {
              x: ind.cx,
              y: st.elevationStart + 0.025,
              z: ind.cz,
              rotY: ind.rotY,
              w: ind.w,
              d: ind.d,
              showArrow: true,
            });
            requestRender();
            return;
          }
        } else if (hit?.kind === "label") {
          const lbl = (cur.activeFloor.labels ?? []).find(
            (l) => l.id === hit.id,
          );
          if (lbl) {
            updateFloorDragIndicator(
              dragIndicator,
              getLabelIndicatorTransform(lbl, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        } else if (hit?.kind === "block") {
          const blk = (cur.activeFloor.blocks ?? []).find(
            (b) => b.id === hit.id,
          );
          if (blk) {
            updateFloorDragIndicator(
              dragIndicator,
              getBlockIndicatorTransform(blk, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        }
        const pt = raycastFloorPt(e);
        if (pt) {
          const tileX = Math.floor(pt.rawX);
          const tileZ = Math.floor(pt.rawZ);
          if (
            doesTileOverlapFloorPolygons(
              tileX,
              tileZ,
              getEffectiveFloorPolygons(cur.activeFloor),
              1,
            )
          ) {
            updateFloorDragIndicator(dragIndicator, {
              x: tileX + 0.5,
              y: cur.activeFloor.elevationY + 0.025,
              z: tileZ + 0.5,
              rotY: 0,
              w: 1,
              d: 1,
              showArrow: false,
            });
            requestRender();
            return;
          }
        }
        dragIndicator.visible = false;
        requestRender();
        return;
      }

      if (cur.isMoveBuildingMode) {
        if (draggingBuilding && draggingBuilding.bounds && cur.activeFloor) {
          updateMouseNDC(e);
          const pt = raycastFloorPlane(cur.activeFloor.elevationY);
          if (pt) {
            const { dx, dz } = clampBuildingDelta(
              draggingBuilding.bounds,
              cur.activeFloor.width,
              cur.activeFloor.depth,
              pt.x - draggingBuilding.startX,
              pt.z - draggingBuilding.startZ,
              cur.isSnapEnabled ? 0.5 : 0,
            );
            draggingBuilding.lastDx = dx;
            draggingBuilding.lastDz = dz;
            structureRoot.position.set(dx, 0, dz);
            objectsRoot.position.set(dx, 0, dz);
            offsetLotGrid(dx, dz);
            updateFloorDragIndicator(dragIndicator, {
              x: draggingBuilding.bounds.cx + dx,
              y: cur.activeFloor.elevationY + 0.025,
              z: draggingBuilding.bounds.cz + dz,
              rotY: 0,
              w: draggingBuilding.bounds.width + 0.4,
              d: draggingBuilding.bounds.depth + 0.4,
              showArrow: false,
            });
            requestRender();
          }
        } else if (cur.activeFloor) {
          const bounds = computeBuildingBounds(
            cur.allFloors ?? cur.floors,
            cur.allObjects ?? cur.objects,
          );
          const over = isPointerOverBuilding(
            e,
            bounds,
            cur.activeFloor.elevationY,
          );
          renderer.domElement.style.cursor = over ? "grab" : "default";
        }
        return;
      }

      // 1. Direct Drag (Sims-lite 60fps)
      if (draggingObj) {
        const hit = raycastFloorPlane(cur.activeFloor.elevationY);
        if (!hit) return;

        const targetX = hit.x + draggingObj.grabOffsetX;
        const targetZ = hit.z + draggingObj.grabOffsetZ;

        const floorObjs = cur.objects.filter(
          (o) => o.floorId === cur.activeFloor.id,
        );
        const disableObjSnap = !cur.isSnapEnabled || e.altKey;
        const aligned = disableObjSnap
          ? { x: targetX, z: targetZ }
          : computeAlignmentSnap({
              x: targetX,
              z: targetZ,
              floorObjects: floorObjs,
              excludeObjectId: draggingObj.object.id,
            });

        const rawSnap = resolveObjectSurfacePlacement({
          x: aligned.x,
          z: aligned.z,
          floor: cur.activeFloor,
          template: draggingObj.template,
          gridSnapStep: cur.gridSnapStep,
          disableSnap: disableObjSnap,
          stairwellHoles: getStairwellHolesForFloor(
            cur.activeFloor,
            cur.floors,
          ),
        });
        const snap = resolvePreservedObjectMove(
          draggingObj.object,
          draggingObj.template,
          cur.activeFloor,
          rawSnap,
        );

        const origGrp = eng.objectGroups.get(draggingObj.object.id);
        if (origGrp) origGrp.visible = false;

        if (snap.valid) {
          draggingObj.lastSnap = snap;
        }
        const validChanged = lastGhostSnap?.valid !== snap.valid;
        lastGhostSnap = snap;

        if (
          ghostRoot.children.length === 0 ||
          lastGhostType !== draggingObj.template.type ||
          validChanged
        ) {
          clearGroupChildren(ghostRoot);
          const { group: ghostGrp } = buildPlacedObjectGroup({
            object: {
              ...draggingObj.object,
              x: snap.x,
              y: snap.y,
              z: snap.z,
              rotationY: snap.rotationY,
            },
            template: draggingObj.template,
            isSelected: false,
            isGhost: true,
            isGhostValid: snap.valid,
            isDark: cur.isDark,
          });
          ghostRoot.add(ghostGrp);
          lastGhostType = draggingObj.template.type;
        }

        const activeGhost = ghostRoot.children[0];
        if (activeGhost) {
          activeGhost.position.set(snap.x, snap.y, snap.z);
          activeGhost.rotation.y = snap.rotationY;
        }
        updateFloorDragIndicator(
          dragIndicator,
          getObjectIndicatorTransform({
            x: snap.x,
            z: snap.z,
            elevationY: cur.activeFloor.elevationY,
            rotationY: snap.rotationY,
            footprint: activeGhost?.userData?.footprint as
              | { w: number; d: number }
              | undefined,
            template: draggingObj.template,
          }),
        );
        updateAlignmentGuides([], cur.activeFloor);
        renderer.domElement.style.cursor = snap.valid
          ? "grabbing"
          : "not-allowed";
        requestRender();
        return;
      }

      // 1b. Structure Hover Ghost Preview
      if (cur.isEyedropperMode && cur.activeFloor) {
        renderer.domElement.style.cursor = "crosshair";
        clearGroupChildren(ghostRoot);
        if (cur.editableObjects) {
          updateMouseNDC(e);
          raycaster.setFromCamera(_rayMouse, camera);
          const objHits = raycaster.intersectObjects(eng.objectHitboxes, false);
          if (objHits.length > 0) {
            const objId = objHits[0].object.userData.objectId as string;
            const found = cur.objects.find((o) => o.id === objId);
            if (found) {
              const foundTpl = cur.templateMap.get(found.type);
              const foundGrp = eng.objectGroups.get(found.id);
              updateFloorDragIndicator(
                dragIndicator,
                getObjectIndicatorTransform({
                  x: found.x,
                  z: found.z,
                  elevationY: cur.activeFloor.elevationY,
                  rotationY: found.rotationY,
                  footprint: foundGrp?.userData?.footprint as
                    | { w: number; d: number }
                    | undefined,
                  template: foundTpl,
                  showArrow: false,
                }),
              );
              requestRender();
              return;
            }
          }
        }
        if (!cur.editableStructure) {
          dragIndicator.visible = false;
          requestRender();
          return;
        }
        const { hit } = pickStructureAtEvent(
          e,
          cur.activeFloor,
          eng.structureRoot,
        );
        if (hit?.kind === "block") {
          const blk = (cur.activeFloor.blocks ?? []).find(
            (b) => b.id === hit.id,
          );
          if (blk) {
            updateFloorDragIndicator(
              dragIndicator,
              getBlockIndicatorTransform(blk, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        }
        if (hit?.kind === "segment") {
          const seg = cur.activeFloor.segments.find((s) => s.id === hit.id);
          if (seg) {
            updateFloorDragIndicator(
              dragIndicator,
              getSegmentIndicatorTransform(seg, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        }
        if (hit?.kind === "opening") {
          const seg = cur.activeFloor.segments.find(
            (s) => s.id === hit.parentId,
          );
          const op = seg?.openings?.find((o) => o.id === hit.id);
          if (seg && op) {
            updateFloorDragIndicator(
              dragIndicator,
              getOpeningIndicatorTransform(seg, op, cur.activeFloor.elevationY),
            );
            requestRender();
            return;
          }
        }
        dragIndicator.visible = false;
        requestRender();
        return;
      }

      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeTool !== "select"
      ) {
        renderer.domElement.style.cursor = "crosshair";
        const isOpeningTool =
          cur.activeTool === "door" || cur.activeTool === "window";
        const openingTarget = isOpeningTool
          ? resolveOpeningTargetAtPointer(e, cur.activeFloor, eng.structureRoot)
          : null;
        const pt = isOpeningTool ? null : raycastFloorPt(e);
        const target = openingTarget
          ? {
              x: openingTarget.rawX,
              z: openingTarget.rawZ,
              rawX: openingTarget.rawX,
              rawZ: openingTarget.rawZ,
              preferredSegId: openingTarget.preferredSegId,
            }
          : pt
            ? { x: pt.x, z: pt.z, rawX: pt.rawX, rawZ: pt.rawZ }
            : null;
        if (target) {
          if (cur.activeTool === "floor" || cur.activeTool === "wall-box") {
            const hw = cur.activeFloor.width / 2;
            const hd = cur.activeFloor.depth / 2;
            const hover = {
              x: Math.max(-hw, Math.min(hw, target.x)),
              z: Math.max(-hd, Math.min(hd, target.z)),
            };
            const elev = cur.activeFloor.elevationY + 0.04;
            clearGroupChildren(ghostRoot);
            const grp = new THREE.Group();
            const pts = [...floorPolygonDraft, hover];
            const dotMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
            for (let i = 0; i < pts.length; i++) {
              const isStartSnap =
                i === 0 &&
                floorPolygonDraft.length >= 3 &&
                Math.hypot(hover.x - pts[0].x, hover.z - pts[0].z) <= 0.45;
              const dot = new THREE.Mesh(
                new THREE.CylinderGeometry(
                  isStartSnap ? 0.24 : 0.12,
                  isStartSnap ? 0.24 : 0.12,
                  0.06,
                  16,
                ),
                dotMat,
              );
              dot.position.set(pts[i].x, elev, pts[i].z);
              grp.add(dot);
            }
            if (cur.activeTool === "wall-box" && pts.length >= 2) {
              const segCount = pts.length >= 3 ? pts.length : 1;
              for (let i = 0; i < segCount; i++) {
                const a = pts[i];
                const b = pts[(i + 1) % pts.length];
                if (Math.hypot(b.x - a.x, b.z - a.z) < 0.2) continue;
                grp.add(
                  buildSegmentDrawGhostGroup({
                    kind: "wall",
                    x1: a.x,
                    z1: a.z,
                    x2: b.x,
                    z2: b.z,
                    elevationY: cur.activeFloor.elevationY,
                  }),
                );
              }
            } else if (pts.length >= 2) {
              const linePts = pts.map((p) => new THREE.Vector3(p.x, elev, p.z));
              if (pts.length >= 3) {
                linePts.push(new THREE.Vector3(pts[0].x, elev, pts[0].z));
              }
              const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
              grp.add(
                new THREE.Line(
                  lineGeo,
                  new THREE.LineBasicMaterial({ color: 0x22c55e }),
                ),
              );
            }
            if (cur.activeTool === "floor" && pts.length >= 3) {
              const shapePts = pts.map((p) => new THREE.Vector2(p.x, -p.z));
              const shape = new THREE.Shape(shapePts);
              shape.closePath();
              const fillGeo = new THREE.ShapeGeometry(shape);
              fillGeo.rotateX(-Math.PI / 2);
              const fillMesh = new THREE.Mesh(
                fillGeo,
                new THREE.MeshBasicMaterial({
                  color: 0x22c55e,
                  transparent: true,
                  opacity: 0.22,
                  side: THREE.DoubleSide,
                  depthWrite: false,
                }),
              );
              fillMesh.position.y = elev - 0.01;
              grp.add(fillMesh);
            }
            ghostRoot.add(grp);
            dragIndicator.visible = false;
            requestRender();
            return;
          }
          const res = buildStructureHoverGhostGroup({
            tool: cur.activeTool,
            floor: cur.activeFloor,
            x: target.x,
            z: target.z,
            rawX: target.rawX,
            rawZ: target.rawZ,
            preferredSegId: target.preferredSegId,
            isDark: cur.isDark,
            blockTemplate:
              cur.eyedropperBlockTemplate?.kind === cur.activeTool
                ? cur.eyedropperBlockTemplate
                : null,
            openingWidth:
              cur.eyedropperOpeningWidth ??
              (cur.activeTool === "door"
                ? DEFAULT_DOOR_WIDTH
                : cur.activeTool === "window"
                  ? DEFAULT_WINDOW_WIDTH
                  : undefined),
            stairTemplate: cur.eyedropperStairTemplate,
            snapEnabled: cur.isSnapEnabled,
          });
          clearGroupChildren(ghostRoot);
          if (res) {
            ghostRoot.add(res.group);
            if (res.indicator) {
              updateFloorDragIndicator(dragIndicator, res.indicator);
            } else {
              dragIndicator.visible = false;
            }
          } else {
            dragIndicator.visible = false;
          }
          requestRender();
        }
        return;
      }

      // 2. Ghost Preview during Placement Mode
      if (cur.editableObjects && cur.activePlacementType) {
        const tpl = cur.templateMap.get(cur.activePlacementType);
        if (!tpl) return;

        const hit = raycastFloorPlane(cur.activeFloor.elevationY);
        if (!hit) return;

        const snap = resolveObjectSurfacePlacement({
          x: hit.x,
          z: hit.z,
          floor: cur.activeFloor,
          template: tpl,
          gridSnapStep: cur.gridSnapStep,
          disableSnap: !cur.isSnapEnabled || e.altKey,
          stairwellHoles: getStairwellHolesForFloor(
            cur.activeFloor,
            cur.floors,
          ),
        });

        const copiedObj =
          cur.eyedropperObjectTemplate?.type === tpl.type
            ? cur.eyedropperObjectTemplate
            : null;
        const effectiveSnap: SnapSurfaceResult = copiedObj
          ? {
              ...snap,
              y: cur.activeFloor.elevationY + copiedObj.elevationOffset,
              rotationY: copiedObj.rotationY,
            }
          : snap;

        const validChanged = lastGhostSnap?.valid !== effectiveSnap.valid;
        lastGhostSnap = effectiveSnap;

        const ghostKey = `${tpl.type}:${copiedObj?.status ?? "normal"}:${Boolean(copiedObj)}`;
        if (
          ghostRoot.children.length === 0 ||
          lastGhostType !== ghostKey ||
          validChanged
        ) {
          while (ghostRoot.children.length > 0) {
            ghostRoot.remove(ghostRoot.children[0]);
          }
          const { group: ghostGrp } = buildPlacedObjectGroup({
            object: {
              id: "__ghost__",
              floorId: cur.activeFloor.id,
              type: tpl.type,
              label: copiedObj?.label,
              x: effectiveSnap.x,
              y: effectiveSnap.y,
              z: effectiveSnap.z,
              rotationY: effectiveSnap.rotationY,
              status: copiedObj?.status ?? "normal",
              meta: copiedObj?.meta,
            },
            template: tpl,
            isSelected: false,
            isGhost: true,
            isGhostValid: effectiveSnap.valid,
            isDark: cur.isDark,
          });
          ghostRoot.add(ghostGrp);
          lastGhostType = ghostKey;
        }

        const activeGhost = ghostRoot.children[0];
        if (activeGhost) {
          activeGhost.position.set(
            effectiveSnap.x,
            effectiveSnap.y,
            effectiveSnap.z,
          );
          activeGhost.rotation.y = effectiveSnap.rotationY;
        }
        updateFloorDragIndicator(
          dragIndicator,
          getObjectIndicatorTransform({
            x: effectiveSnap.x,
            z: effectiveSnap.z,
            elevationY: cur.activeFloor.elevationY,
            rotationY: effectiveSnap.rotationY,
            footprint: activeGhost?.userData?.footprint as
              | { w: number; d: number }
              | undefined,
            template: tpl,
          }),
        );
        renderer.domElement.style.cursor = snap.valid
          ? "crosshair"
          : "not-allowed";
        requestRender();
        return;
      }

      // Clear stale ghost if placement mode exited
      if (ghostRoot.children.length > 0) {
        while (ghostRoot.children.length > 0) {
          ghostRoot.remove(ghostRoot.children[0]);
        }
        lastGhostType = null;
        lastGhostSnap = null;
        if (!cur.selectedObjectId && !cur.selectedStructure) {
          dragIndicator.visible = false;
        }
        requestRender();
      }

      // Hover cursor feedback over structures or objects
      if (cur.editableStructure && cur.activeTool === "select") {
        const pt = raycastFloorPt(e);
        const meshHit = raycastStructureFromMeshes(
          raycaster,
          eng.structureRoot,
          cur.activeFloor.id,
        );
        const hit =
          meshHit ??
          (pt ? findStructureAtPoint(cur.activeFloor, pt.rawX, pt.rawZ) : null);
        renderer.domElement.style.cursor =
          hit?.kind === "stair" ||
          hit?.kind === "block" ||
          hit?.kind === "opening"
            ? "grab"
            : hit?.kind === "segment"
              ? "pointer"
              : "default";
        return;
      }

      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(eng.objectHitboxes, false);
      renderer.domElement.style.cursor =
        hits.length > 0 && cur.editableObjects ? "grab" : "default";
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0) return;

      if (draggingBuilding) {
        const { lastDx, lastDz, savedMats } = draggingBuilding;
        draggingBuilding = null;
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        restoreBuildingGhost(savedMats);
        structureRoot.position.set(0, 0, 0);
        objectsRoot.position.set(0, 0, 0);
        offsetLotGrid(0, 0);
        if (lastDx !== 0 || lastDz !== 0) {
          propsRef.current.onMoveBuilding?.(lastDx, lastDz);
        }
        requestRender();
        return;
      }

      if (draggingLabel) {
        const finished = draggingLabel;
        draggingLabel = null;
        clearGroupChildren(ghostRoot);
        const eng = engineRef.current;
        if (eng) {
          setStructureItemVisible(
            eng.structureRoot,
            "labelId",
            finished.label.id,
            true,
          );
        }
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        const cur = propsRef.current;
        if (
          (finished.lastDx !== 0 || finished.lastDz !== 0) &&
          cur.activeFloor &&
          cur.onFloorChange
        ) {
          cur.onFloorChange({
            ...cur.activeFloor,
            labels: (cur.activeFloor.labels ?? []).map((l) =>
              l.id === finished.movedLabel.id ? finished.movedLabel : l,
            ),
          });
        }
        requestRender();
        return;
      }

      if (draggingBlock) {
        const finished = draggingBlock;
        draggingBlock = null;
        clearGroupChildren(ghostRoot);
        const eng = engineRef.current;
        if (eng) {
          setStructureItemVisible(
            eng.structureRoot,
            "blockId",
            finished.block.id,
            true,
          );
        }
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        const cur = propsRef.current;
        if (
          (finished.lastDx !== 0 || finished.lastDz !== 0) &&
          cur.activeFloor &&
          cur.onFloorChange
        ) {
          cur.onFloorChange({
            ...cur.activeFloor,
            blocks: (cur.activeFloor.blocks ?? []).map((b) =>
              b.id === finished.movedBlock.id ? finished.movedBlock : b,
            ),
          });
        }
        requestRender();
        return;
      }

      if (draggingOpening) {
        const finished = draggingOpening;
        draggingOpening = null;
        clearGroupChildren(ghostRoot);
        const eng = engineRef.current;
        if (eng) {
          setStructureItemVisible(
            eng.structureRoot,
            "openingId",
            finished.openingId,
            true,
          );
        }
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        const cur = propsRef.current;
        if (finished.moved && cur.activeFloor && cur.onFloorChange) {
          cur.onFloorChange(
            moveOpeningOnFloor(
              cur.activeFloor,
              finished.origSegId,
              finished.openingId,
              finished.targetSegId,
              finished.offsetRatio,
            ),
          );
          cur.onSelectStructure?.({
            kind: "opening",
            id: finished.openingId,
            parentId: finished.targetSegId,
          });
        }
        requestRender();
        return;
      }

      if (draggingStair) {
        const finished = draggingStair;
        draggingStair = null;
        clearGroupChildren(ghostRoot);
        const eng = engineRef.current;
        if (eng) {
          setStructureItemVisible(
            eng.structureRoot,
            "stairId",
            finished.stair.id,
            true,
          );
        }
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        const cur = propsRef.current;
        if (
          (finished.lastDx !== 0 || finished.lastDz !== 0) &&
          cur.activeFloor &&
          cur.onFloorChange
        ) {
          cur.onFloorChange({
            ...cur.activeFloor,
            stairs: (cur.activeFloor.stairs ?? []).map((s) =>
              s.id === finished.movedStair.id ? finished.movedStair : s,
            ),
          });
        }
        requestRender();
        return;
      }

      if (draggingObj) {
        const finished = draggingObj;
        draggingObj = null;
        clearGroupChildren(ghostRoot);
        lastGhostType = null;
        lastGhostSnap = null;
        const eng = engineRef.current;
        const origGrp = eng?.objectGroups.get(finished.object.id);
        if (origGrp) origGrp.visible = true;
        if (propsRef.current.selectedObjectId !== finished.object.id) {
          dragIndicator.visible = false;
        }
        controls.enabled = true;
        renderer.domElement.style.cursor = "grab";
        updateAlignmentGuides([], propsRef.current.activeFloor);
        propsRef.current.onMoveObject(finished.object.id, finished.lastSnap);
        requestRender();
        return;
      }

      const moved = Math.hypot(
        e.clientX - pointerDownXY.x,
        e.clientY - pointerDownXY.y,
      );
      if (moved > 5) return;

      const cur = propsRef.current;
      const eng = engineRef.current;
      if (!eng || !cur.activeFloor) return;

      if (cur.isMoveBuildingMode) return;

      // Eyedropper mode: 1-click pick object or structure
      if (cur.isEyedropperMode) {
        if (cur.editableObjects) {
          updateMouseNDC(e);
          raycaster.setFromCamera(_rayMouse, camera);
          const objHits = raycaster.intersectObjects(eng.objectHitboxes, false);
          if (objHits.length > 0) {
            const objId = objHits[0].object.userData.objectId as string;
            const found = cur.objects.find((o) => o.id === objId);
            if (found) {
              cur.pickEyedropperTarget({ kind: "object", object: found });
            }
            return;
          }
        }
        if (!cur.editableStructure) return;
        const { hit } = pickStructureAtEvent(
          e,
          cur.activeFloor,
          eng.structureRoot,
        );
        if (hit) {
          cur.pickEyedropperTarget({ kind: "structure", item: hit });
        }
        return;
      }

      // Hammer mode: 1-click destroy object or structure
      if (cur.isHammerMode) {
        updateMouseNDC(e);
        raycaster.setFromCamera(_rayMouse, camera);
        const objHits = raycaster.intersectObjects(eng.objectHitboxes, false);
        if (objHits.length > 0) {
          const objId = objHits[0].object.userData.objectId as string;
          dragIndicator.visible = false;
          cur.onDeleteObject?.(objId);
          requestRender();
          return;
        }
        const { hit } = pickStructureAtEvent(
          e,
          cur.activeFloor,
          eng.structureRoot,
        );
        if (hit && cur.onFloorChange) {
          dragIndicator.visible = false;
          cur.onFloorChange(deleteStructureFromFloor(cur.activeFloor, hit));
          requestRender();
          return;
        }
        const pt = raycastFloorPt(e);
        if (pt && cur.onFloorChange) {
          const tileX = Math.floor(pt.rawX);
          const tileZ = Math.floor(pt.rawZ);
          if (
            doesTileOverlapFloorPolygons(
              tileX,
              tileZ,
              getEffectiveFloorPolygons(cur.activeFloor),
              1,
            )
          ) {
            dragIndicator.visible = false;
            cur.onFloorChange(
              cutTileFromFloorPolygons(cur.activeFloor, tileX, tileZ, 1),
            );
            requestRender();
          }
        }
        return;
      }

      // Place structure (door, window, stair) on click
      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeTool !== "select" &&
        cur.onFloorChange
      ) {
        if (
          cur.activeTool === "wall" ||
          cur.activeTool === "fence" ||
          cur.activeTool === "glass-wall"
        ) {
          const pt = raycastFloorPt(e);
          if (!pt) return;
          if (!drawingStructure) {
            drawingStructure = {
              kind: cur.activeTool,
              x1: pt.x,
              z1: pt.z,
              x2: pt.x,
              z2: pt.z,
            };
            clearGroupChildren(ghostRoot);
            ghostRoot.add(
              buildSegmentDrawGhostGroup({
                ...drawingStructure,
                elevationY: cur.activeFloor.elevationY,
              }),
            );
            requestRender();
            return;
          }
          const finished = drawingStructure;
          drawingStructure = null;
          clearGroupChildren(ghostRoot);
          const len = Math.hypot(pt.x - finished.x1, pt.z - finished.z1);
          if (len >= 0.5) {
            cur.onFloorChange(
              appendSegmentToFloor(
                cur.activeFloor,
                finished.kind,
                finished.x1,
                finished.z1,
                pt.x,
                pt.z,
              ),
            );
          }
          requestRender();
          return;
        }

        if (cur.activeTool === "floor" || cur.activeTool === "wall-box") {
          const pt = raycastFloorPt(e);
          if (pt) {
            const hw = cur.activeFloor.width / 2;
            const hd = cur.activeFloor.depth / 2;
            const snappedPt = {
              x: Math.max(-hw, Math.min(hw, pt.x)),
              z: Math.max(-hd, Math.min(hd, pt.z)),
            };
            const now = performance.now();
            const isDoubleTap =
              now - lastFloorClickTime < 320 && floorPolygonDraft.length >= 3;
            lastFloorClickTime = now;
            if (
              isDoubleTap ||
              (floorPolygonDraft.length >= 3 &&
                Math.hypot(
                  snappedPt.x - floorPolygonDraft[0].x,
                  snappedPt.z - floorPolygonDraft[0].z,
                ) <= 0.45)
            ) {
              commitFloorPolygon();
              return;
            }
            const last = floorPolygonDraft[floorPolygonDraft.length - 1];
            if (
              !last ||
              Math.hypot(snappedPt.x - last.x, snappedPt.z - last.z) >= 0.1
            ) {
              floorPolygonDraft = [...floorPolygonDraft, snappedPt];
            }
          }
          requestRender();
          return;
        }

        if (cur.activeTool === "door" || cur.activeTool === "window") {
          const target = resolveOpeningTargetAtPointer(
            e,
            cur.activeFloor,
            eng.structureRoot,
          );
          const activeW =
            cur.eyedropperOpeningWidth ??
            (cur.activeTool === "door"
              ? DEFAULT_DOOR_WIDTH
              : DEFAULT_WINDOW_WIDTH);
          const snap = target
            ? resolveWallSnap(
                cur.activeFloor,
                target.rawX,
                target.rawZ,
                0.6,
                target.preferredSegId,
                {
                  openingWidth: activeW,
                  disableSnap: !cur.isSnapEnabled,
                },
              )
            : null;
          const targetSeg = snap
            ? cur.activeFloor.segments.find((s) => s.id === snap.segId)
            : null;
          if (
            snap &&
            targetSeg &&
            validateOpeningPlacement(targetSeg, snap.offsetRatio, activeW).valid
          ) {
            cur.onFloorChange(
              appendOpeningToFloor(
                cur.activeFloor,
                cur.activeTool,
                snap.segId,
                snap.offsetRatio,
                cur.eyedropperOpeningWidth ?? undefined,
              ),
            );
          }
          return;
        }

        if (cur.activeTool === "label") {
          const pt = raycastFloorPt(e);
          if (pt) {
            const { nextFloor } = appendLabelToFloor(
              cur.activeFloor,
              pt.rawX,
              pt.rawZ,
              t["floorplan.default_label_prefix"](),
              !cur.isSnapEnabled,
            );
            cur.onFloorChange(nextFloor);
          }
          return;
        }

        const blockKindToPlace = toolToBlockKind(cur.activeTool);
        if (blockKindToPlace) {
          const pt = raycastFloorPt(e);
          if (pt) {
            const { nextFloor } = appendBlockToFloor(
              cur.activeFloor,
              blockKindToPlace,
              pt.rawX,
              pt.rawZ,
              cur.eyedropperBlockTemplate?.kind === blockKindToPlace
                ? cur.eyedropperBlockTemplate
                : null,
              !cur.isSnapEnabled,
            );
            cur.onFloorChange(nextFloor);
          }
          return;
        }

        const stairShapeToPlace = toolToStairShape(cur.activeTool);
        if (stairShapeToPlace) {
          const pt = raycastFloorPt(e);
          if (pt) {
            const { nextFloor } = appendStairToFloor(
              cur.activeFloor,
              stairShapeToPlace,
              pt.x,
              pt.z,
              !cur.isSnapEnabled,
              cur.eyedropperStairTemplate,
            );
            cur.onFloorChange(nextFloor);
          }
          return;
        }
      }

      // Place object on click
      if (
        cur.editableObjects &&
        cur.activePlacementType &&
        lastGhostSnap?.valid
      ) {
        cur.onPlaceObject(cur.activePlacementType, lastGhostSnap, true);
        return;
      }

      // Select or deselect structure on clean tap/click (must select first before dragging)
      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeTool === "select"
      ) {
        const { hit } = pickStructureAtEvent(
          e,
          cur.activeFloor,
          eng.structureRoot,
        );
        cur.onSelectStructure?.(hit);
        return;
      }

      // Select object or deselect on empty floor (locked when in Structure mode)
      if (cur.editableStructure) return;
      updateMouseNDC(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(eng.objectHitboxes, false);
      if (hits.length > 0) {
        cur.onSelectObject(hits[0].object.userData.objectId as string);
      } else {
        cur.onSelectObject(null);
      }
    };

    let lastFloorClickTime = 0;

    const commitFloorPolygon = () => {
      const cur = propsRef.current;
      if (
        !cur.activeFloor ||
        !cur.onFloorChange ||
        floorPolygonDraft.length < 3
      ) {
        return;
      }
      cur.onFloorChange(
        cur.activeTool === "wall-box"
          ? appendWallPolygonToFloor(cur.activeFloor, floorPolygonDraft)
          : appendFloorPolygonToFloor(cur.activeFloor, floorPolygonDraft),
      );
      floorPolygonDraft = [];
      clearGroupChildren(ghostRoot);
      requestRender();
    };

    const cancelDrawing = () => {
      floorPolygonDraft = [];
      drawingStructure = null;
      if (draggingBuilding) {
        restoreBuildingGhost(draggingBuilding.savedMats);
        draggingBuilding = null;
        structureRoot.position.set(0, 0, 0);
        objectsRoot.position.set(0, 0, 0);
        offsetLotGrid(0, 0);
      }
      controls.enabled = true;
      clearGroupChildren(ghostRoot);
      clearGroupChildren(guidesRoot);
      dragIndicator.visible = false;
      requestRender();
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      if (isTextEditingTarget(ev.target)) return;
      if (ev.key === "Escape") {
        cancelDrawing();
      } else if (ev.key === "Enter") {
        const cur = propsRef.current;
        if (
          cur.editableStructure &&
          (cur.activeTool === "floor" || cur.activeTool === "wall-box") &&
          floorPolygonDraft.length >= 3
        ) {
          commitFloorPolygon();
        }
      }
    };

    const onDoubleClick = () => {
      const cur = propsRef.current;
      if (
        cur.editableStructure &&
        (cur.activeTool === "floor" || cur.activeTool === "wall-box") &&
        floorPolygonDraft.length >= 3
      ) {
        commitFloorPolygon();
      }
    };

    const el = renderer.domElement;
    const preventMiddleScroll = (ev: MouseEvent) => {
      if (ev.button === 1) ev.preventDefault();
    };
    container.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("dblclick", onDoubleClick);
    el.addEventListener("mousedown", preventMiddleScroll);
    el.addEventListener("contextmenu", (ev) => ev.preventDefault());
    window.addEventListener("keydown", onKeyDown);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      const fl = propsRef.current.activeFloor;
      const y = fl?.elevationY ?? 0;
      const nextPose = computeDefaultCameraOffsets(
        fl?.width ?? 16,
        fl?.depth ?? 12,
        camera.aspect,
      );
      controls.maxDistance = nextPose.maxDistance;
      camera.far = Math.max(220, nextPose.maxDistance * 3);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (!lastCameraMoved) {
        const resolved = resolveConfiguredCamera3D(
          nextPose,
          y,
          propsRef.current.default3DConfig,
        );
        currentDefaultDist = resolved.dist;
        controls.target.set(...resolved.target);
        camera.position.set(...resolved.position);
        controls.update();
      } else {
        const ratio =
          currentDefaultDist > 1e-4 ? nextPose.dist / currentDefaultDist : 1;
        currentDefaultDist = nextPose.dist;
        if (Math.abs(ratio - 1) > 1e-3) {
          const offset = camera.position.clone().sub(controls.target);
          const nextDist = Math.max(
            controls.minDistance,
            Math.min(nextPose.maxDistance, offset.length() * ratio),
          );
          if (offset.lengthSq() > 1e-6) {
            offset.setLength(nextDist);
            camera.position.copy(controls.target).add(offset);
            controls.update();
          }
        }
        saveCameraState();
      }
      requestRender();
    });
    resizeObserver.observe(container);

    const setTopDownView = () => {
      const y = propsRef.current.activeFloor?.elevationY ?? 0;
      const dx = camera.position.x - controls.target.x;
      const dz = camera.position.z - controls.target.z;
      const theta =
        Math.hypot(dx, dz) > 1e-5
          ? Math.atan2(dx, dz)
          : (lastAzimuthDeg * Math.PI) / 180;
      const eps = 0.01;
      const dist = Math.max(8, camera.position.distanceTo(controls.target));
      controls.target.y = y;
      camera.position.set(
        controls.target.x + Math.sin(theta) * eps,
        y + dist,
        controls.target.z + Math.cos(theta) * eps,
      );
      controls.update();
      markCameraMoved();
      saveCameraState();
      requestRender();
    };

    const resetView = () => {
      const fl = propsRef.current.activeFloor;
      const y = fl?.elevationY ?? 0;
      const pose = computeDefaultCameraOffsets(
        fl?.width ?? 16,
        fl?.depth ?? 12,
        camera.aspect,
      );
      const resolved = resolveConfiguredCamera3D(
        pose,
        y,
        propsRef.current.default3DConfig,
      );
      controls.maxDistance = pose.maxDistance;
      camera.far = Math.max(220, pose.maxDistance * 3);
      camera.updateProjectionMatrix();
      controls.target.set(...resolved.target);
      camera.position.set(...resolved.position);
      controls.update();
      clearSaveCameraTimer();
      currentDefaultDist = resolved.dist;
      lastCameraMoved = false;
      dirtyCamera3D = false;
      setIsCameraMoved(false);
      propsRef.current.onCameraStateChange?.(null);
      requestRender();
    };

    engineRef.current = {
      renderer,
      scene,
      camera,
      controls,
      structureRoot,
      objectsRoot,
      ghostRoot,
      guidesRoot,
      upperWallMaterials: [],
      upperWallMeshes: [],
      objectHitboxes: [],
      objectGroups: new Map(),
      dragIndicator,
      requestRender,
      setTopDownView,
      resetView,
      cancelDrawing,
    };

    requestRender();
    const floorCache = floorCacheRef.current;

    return () => {
      clearSaveCameraTimer();
      if (dirtyCamera3D || lastCameraMoved) saveCameraState();
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", markCameraMoved);
      controls.removeEventListener("change", handleControlsChange);
      controls.removeEventListener("end", saveCameraState);
      container.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("dblclick", onDoubleClick);
      el.removeEventListener("mousedown", preventMiddleScroll);
      window.removeEventListener("keydown", onKeyDown);
      clearGroupChildren(ghostRoot);
      clearGroupChildren(guidesRoot);
      clearGroupChildren(objectsRoot);
      disposeObject3D(dragIndicator);
      scene.remove(dragIndicator);
      for (const entry of floorCache.values()) {
        disposeObject3D(entry.group);
      }
      floorCache.clear();
      while (structureRoot.children.length > 0) {
        structureRoot.remove(structureRoot.children[0]);
      }
      controls.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  // Effect 2: Sync Theme Background
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const bgHex = getFloorplanSceneBgHex(isDark);
    eng.scene.background = null;
    eng.scene.fog = new THREE.Fog(bgHex, 52, 130);
    eng.requestRender();
  }, [isDark, primaryColorHex]);

  const floorCacheRef = useRef<
    Map<
      string,
      {
        fl: FloorPlanData;
        holesKey: string;
        isActive: boolean;
        isDark: boolean;
        primaryColorHex: string;
        wallOpacity: number;
        showLabels: boolean;
        group: THREE.Group;
        upperWallMaterials: THREE.MeshStandardMaterial[];
        upperWallMeshes: THREE.Mesh[];
      }
    >
  >(new Map());

  // Effect 3: Rebuild Structure ONLY when floors/displayMode/darkMode change
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    while (eng.structureRoot.children.length > 0) {
      eng.structureRoot.remove(eng.structureRoot.children[0]);
    }
    eng.upperWallMaterials = [];
    eng.upperWallMeshes = [];

    const maxAniso = eng.renderer.capabilities.getMaxAnisotropy();
    const visibleFloors = activeFloor
      ? floors.filter((fl) => fl.level <= activeFloor.level)
      : [];
    const cache = floorCacheRef.current;
    const validFloorIds = new Set(floors.map((fl) => fl.id));
    for (const [id, entry] of cache.entries()) {
      if (!validFloorIds.has(id)) {
        disposeObject3D(entry.group);
        cache.delete(id);
      }
    }

    for (const fl of visibleFloors) {
      const isActive = fl.id === activeFloor?.id;
      const targetOpacity = isActive ? wallOpacity : 1;
      const holes = getStairwellHolesForFloor(fl, floors);
      const holesKey = holes
        .map(
          (h) =>
            `${h.id}:${h.shape ?? "stair"}:${h.width}:${h.elevationStart}-${h.elevationEnd}:${h.x1},${h.z1},${h.x2},${h.z2}:${(h.points ?? []).map((p) => `${p.x},${p.z}`).join(";")}`,
        )
        .join("|");
      const cached = cache.get(fl.id);

      let entry = cached;
      if (
        !entry ||
        entry.fl !== fl ||
        entry.holesKey !== holesKey ||
        entry.isActive !== isActive ||
        entry.isDark !== isDark ||
        entry.primaryColorHex !== primaryColorHex ||
        entry.wallOpacity !== targetOpacity ||
        entry.showLabels !== showLabels
      ) {
        const floorData = isActive
          ? fl
          : {
              ...fl,
              zones: [],
              labels: [],
            };
        const built = buildFloorStructureGroup(floorData, {
          wallOpacity: targetOpacity,
          maxAnisotropy: maxAniso,
          isDark,
          stairwellHoles: holes,
          showLotGrid: isActive && (editableStructure || editableObjects),
          showLabels,
        });
        built.group.position.y = fl.elevationY;
        if (!isActive) {
          built.group.scale.y = 0.97;
          built.group.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              obj.castShadow = false;
            }
          });
        }
        if (cached) {
          disposeObject3D(cached.group);
        }
        entry = {
          fl,
          holesKey,
          isActive,
          isDark,
          primaryColorHex,
          wallOpacity: targetOpacity,
          showLabels,
          group: built.group,
          upperWallMaterials: built.upperWallMaterials,
          upperWallMeshes: built.upperWallMeshes,
        };
        cache.set(fl.id, entry);
      }

      eng.structureRoot.add(entry.group);
      if (isActive) {
        eng.upperWallMaterials.push(...entry.upperWallMaterials);
        eng.upperWallMeshes.push(...entry.upperWallMeshes);
      }
    }

    eng.requestRender();
  }, [
    floors,
    activeFloor,
    isDark,
    primaryColorHex,
    wallOpacity,
    editableStructure,
    editableObjects,
    showLabels,
  ]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || !focusRequest || !activeFloor) return;
    if (focusRequest.floorId !== activeFloor.id) return;
    const dx = focusRequest.x - eng.controls.target.x;
    const dz = focusRequest.z - eng.controls.target.z;
    eng.controls.target.set(
      focusRequest.x,
      activeFloor.elevationY,
      focusRequest.z,
    );
    eng.camera.position.x += dx;
    eng.camera.position.z += dz;
    eng.controls.update();
    eng.requestRender();
  }, [focusRequest, activeFloor]);

  // Clear active drawing drafts & ghost meshes whenever tool, floor, or edit mode changes
  useEffect(() => {
    engineRef.current?.cancelDrawing();
  }, [
    activeTool,
    activeFloor?.id,
    activePlacementType,
    editableStructure,
    isHammerMode,
    isEyedropperMode,
    isMoveBuildingMode,
  ]);

  // Effect 3b: Smoothly transition camera & orbit target vertically when active floor changes
  useEffect(() => {
    const eng = engineRef.current;
    const nextY = activeFloor?.elevationY ?? 0;
    if (prevElevationRef.current === null) {
      prevElevationRef.current = nextY;
      return;
    }
    const deltaY = nextY - prevElevationRef.current;
    prevElevationRef.current = nextY;
    if (!eng || deltaY === 0) return;

    const startCamY = eng.camera.position.y;
    const startTargetY = eng.controls.target.y;
    const targetCamY = startCamY + deltaY;
    const targetCtrlY = startTargetY + deltaY;
    const startTime = performance.now();
    const duration = 240;
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      eng.camera.position.y = startCamY + (targetCamY - startCamY) * ease;
      eng.controls.target.y =
        startTargetY + (targetCtrlY - startTargetY) * ease;
      eng.controls.update();
      eng.requestRender();
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeFloor?.elevationY]);

  // Effect 4: Update Cutaway Wall Opacity in-place
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const hidden = wallOpacity <= 0.02;
    eng.upperWallMaterials.forEach((mat) => {
      Object.assign(mat, {
        opacity: wallOpacity,
        transparent: wallOpacity < 0.99,
        needsUpdate: true,
      });
    });
    eng.upperWallMeshes.forEach((mesh) => {
      Object.assign(mesh, {
        visible: !hidden,
        castShadow: !hidden,
      });
    });
    eng.requestRender();
  }, [wallOpacity]);

  // Effect 5: Sync Placed Objects independently from Structure
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    while (eng.objectsRoot.children.length > 0) {
      eng.objectsRoot.remove(eng.objectsRoot.children[0]);
    }
    eng.objectHitboxes = [];
    eng.objectGroups.clear();

    for (const obj of objects) {
      if (obj.floorId !== activeFloor?.id) continue;
      const tpl = templateMap.get(obj.type);
      if (!tpl) continue;

      const { group, hitMesh } = buildPlacedObjectGroup({
        object: obj,
        template: tpl,
        isSelected: obj.id === selectedObjectId,
        isDark,
      });
      group.position.set(obj.x, obj.y, obj.z);
      group.rotation.y = obj.rotationY ?? 0;
      eng.objectsRoot.add(group);
      eng.objectHitboxes.push(hitMesh);
      eng.objectGroups.set(obj.id, group);
    }

    const selectedObj = selectedObjectId
      ? objects.find((o) => o.id === selectedObjectId)
      : undefined;
    if (isMoveBuildingMode && activeFloor) {
      const bounds = computeBuildingBounds(
        allFloors ?? floors,
        allObjects ?? objects,
      );
      if (bounds) {
        updateFloorDragIndicator(eng.dragIndicator, {
          x: bounds.cx,
          y: activeFloor.elevationY + 0.025,
          z: bounds.cz,
          rotY: 0,
          w: bounds.width + 0.4,
          d: bounds.depth + 0.4,
          showArrow: false,
        });
      } else {
        eng.dragIndicator.visible = false;
      }
    } else if (selectedObj && activeFloor) {
      const selectedTpl = templateMap.get(selectedObj.type);
      const selectedGrp = eng.objectGroups.get(selectedObj.id);
      updateFloorDragIndicator(
        eng.dragIndicator,
        getObjectIndicatorTransform({
          x: selectedObj.x,
          z: selectedObj.z,
          elevationY: activeFloor.elevationY,
          rotationY: selectedObj.rotationY,
          footprint: selectedGrp?.userData?.footprint as
            | { w: number; d: number }
            | undefined,
          template: selectedTpl,
        }),
      );
    } else if (editableStructure && selectedBlock && activeFloor) {
      updateFloorDragIndicator(
        eng.dragIndicator,
        getBlockIndicatorTransform(selectedBlock, activeFloor.elevationY),
      );
    } else if (editableStructure && selectedLabel && activeFloor) {
      updateFloorDragIndicator(
        eng.dragIndicator,
        getLabelIndicatorTransform(selectedLabel, activeFloor.elevationY),
      );
    } else if (
      focusRequest &&
      activeFloor &&
      focusRequest.floorId === activeFloor.id
    ) {
      const focusedLabel = (activeFloor.labels ?? []).find(
        (l) => l.id === focusRequest.labelId,
      );
      if (focusedLabel) {
        updateFloorDragIndicator(
          eng.dragIndicator,
          getLabelIndicatorTransform(focusedLabel, activeFloor.elevationY),
        );
      } else {
        eng.dragIndicator.visible = false;
      }
    } else if (editableStructure && selectedStair && activeFloor) {
      const ind = getStairIndicatorTransform(selectedStair);
      updateFloorDragIndicator(eng.dragIndicator, {
        x: ind.cx,
        y: activeFloor.elevationY + 0.025,
        z: ind.cz,
        rotY: ind.rotY,
        w: ind.w,
        d: ind.d,
      });
    } else if (editableStructure && selectedOpening && activeFloor) {
      const seg = activeFloor.segments.find(
        (s) => s.id === selectedOpening.segmentId,
      );
      if (seg) {
        updateFloorDragIndicator(
          eng.dragIndicator,
          getOpeningIndicatorTransform(
            seg,
            selectedOpening.opening,
            activeFloor.elevationY,
          ),
        );
      } else {
        eng.dragIndicator.visible = false;
      }
    } else if (editableStructure && selectedSegment && activeFloor) {
      updateFloorDragIndicator(
        eng.dragIndicator,
        getSegmentIndicatorTransform(selectedSegment, activeFloor.elevationY),
      );
    } else if (
      !(
        (propsRef.current.activePlacementType ||
          (editableStructure && propsRef.current.activeTool !== "select")) &&
        eng.ghostRoot.children.length > 0
      )
    ) {
      eng.dragIndicator.visible = false;
    }

    eng.requestRender();
  }, [
    objects,
    activeFloor,
    selectedObjectId,
    editableStructure,
    selectedStair,
    selectedBlock,
    selectedLabel,
    selectedOpening,
    selectedSegment,
    focusRequest,
    templateMap,
    isDark,
    colorPalette,
    selectedStructure?.id,
    selectedStructure?.kind,
    isMoveBuildingMode,
    floors,
    allFloors,
    allObjects,
  ]);

  if (webglError) {
    return (
      <Box
        w={"full"}
        h={"full"}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"center"}
        bg={isDark ? "an2" : "bg.canvas"}
        rounded={radii.container}
        p={6}
      >
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["floorplan.webgl_unavailable"]()}
        </P>
      </Box>
    );
  }

  return (
    <VStack
      pos={"relative"}
      justify={"space-between"}
      w={"full"}
      h={"full"}
      overflow={"hidden"}
      bg={isDark ? "an2" : "bg.canvas"}
      rounded={radii.container}
    >
      <Box
        ref={mountRef}
        w={"full"}
        h={"full"}
        pos={"absolute"}
        left={0}
        top={0}
      />

      {/* Top section */}
      <HStack align={"start"} justify={"space-between"} gap={2} p={2}>
        {/* Compass & Reset Camera */}
        <HStack zIndex={10} gap={1} align={"center"}>
          <FloorplanCompass
            northAngleDeg={northAngleDeg}
            cameraAzimuthDeg={cameraAzimuthDeg}
            onNorthAngleChange={onNorthAngleChange}
          />

          {isCameraMoved && (
            <Box layerStyle={"glass"} p={1} rounded={"full"}>
              <IconButton
                size={"xs"}
                layerStyle={"glassGhost"}
                rounded={"full"}
                aria-label={t["floorplan.reset_camera"]()}
                tooltip={t["floorplan.reset_camera"]()}
                onClick={() => engineRef.current?.resetView()}
              >
                <AppIcon icon={ArrowCounterClockwiseIcon} />
              </IconButton>
            </Box>
          )}
        </HStack>

        {/* Placement Hint & Structure Toolbar */}
        <VStack zIndex={15} align={"end"} gap={2} pointerEvents={"none"}>
          {isMoveBuildingMode && (
            <Box
              bg={"bg.panel"}
              color={"fg"}
              borderWidth={"1px"}
              borderColor={"border.subtle"}
              shadow={"sm"}
              px={2.5}
              py={1}
              rounded={"md"}
              pointerEvents={"none"}
            >
              <P fontSize={"xs"} fontWeight={"medium"}>
                {t["floorplan.move_building_hint"]()}
              </P>
            </Box>
          )}

          {!isMoveBuildingMode &&
            !isHammerMode &&
            editableObjects &&
            activePlacementType && (
              <Box
                bg={"bg.panel"}
                color={"fg"}
                borderWidth={"1px"}
                borderColor={"border.subtle"}
                px={2.5}
                py={1}
                rounded={"md"}
                pointerEvents={"none"}
              >
                <P fontSize={"xs"} fontWeight={"medium"}>
                  {t["floorplan.placement_hint"]({
                    label:
                      FLOORPLAN_OBJECTS[activePlacementType]?.label ??
                      templateMap.get(activePlacementType)?.label ??
                      activePlacementType,
                  })}
                </P>
              </Box>
            )}

          {isStructureTool && (
            <Box
              bg={"bg.panel"}
              color={"fg"}
              borderWidth={"1px"}
              borderColor={"border.subtle"}
              shadow={"sm"}
              px={2.5}
              py={1}
              rounded={"md"}
              pointerEvents={"none"}
            >
              <P fontSize={"xs"} fontWeight={"medium"}>
                {getStructureToolHint(activeTool, "3d")}
              </P>
            </Box>
          )}

          {!isMoveBuildingMode &&
            !isHammerMode &&
            !activePlacementType &&
            !isStructureTool &&
            editableStructure &&
            selectedStructure &&
            activeFloor && (
              <Box
                pointerEvents={"auto"}
                maxH={"calc(100vh - 200px)"}
                overflowY={"auto"}
                overflowX={"hidden"}
              >
                <FloorplanStructurePanel
                  selectedSegment={selectedSegment}
                  selectedOpening={selectedOpening}
                  selectedStair={selectedStair}
                  selectedBlock={selectedBlock}
                  selectedLabel={selectedLabel}
                  onUpdateStair={(nextStair) => {
                    if (!onFloorChange || !activeFloor) return;
                    onFloorChange({
                      ...activeFloor,
                      stairs: (activeFloor.stairs ?? []).map((s) =>
                        s.id === nextStair.id ? nextStair : s,
                      ),
                    });
                  }}
                  onUpdateBlock={(nextBlock) => {
                    if (!onFloorChange || !activeFloor) return;
                    const snappedPos = snapBlockToLotAndGrid(
                      nextBlock,
                      nextBlock.x,
                      nextBlock.z,
                      activeFloor.width,
                      activeFloor.depth,
                      isSnapEnabled ? STRUCTURE_GRID_SNAP_STEP : 0,
                    );
                    const alignedBlock = {
                      ...nextBlock,
                      x: snappedPos.x,
                      z: snappedPos.z,
                    };
                    onFloorChange({
                      ...activeFloor,
                      blocks: (activeFloor.blocks ?? []).map((b) =>
                        b.id === alignedBlock.id ? alignedBlock : b,
                      ),
                    });
                  }}
                  onUpdateLabel={(nextLabel) => {
                    if (!onFloorChange || !activeFloor) return;
                    onFloorChange({
                      ...activeFloor,
                      labels: (activeFloor.labels ?? []).map((l) =>
                        l.id === nextLabel.id ? nextLabel : l,
                      ),
                    });
                  }}
                  onUpdateOpening={(nextOpening, segmentId) => {
                    if (!onFloorChange || !activeFloor) return;
                    onFloorChange({
                      ...activeFloor,
                      segments: activeFloor.segments.map((s) =>
                        s.id === segmentId
                          ? {
                              ...s,
                              openings: (s.openings ?? []).map((o) =>
                                o.id === nextOpening.id ? nextOpening : o,
                              ),
                            }
                          : s,
                      ),
                    });
                  }}
                  onDelete={() => {
                    if (!onFloorChange || !activeFloor || !selectedStructure) {
                      return;
                    }
                    onFloorChange(
                      deleteStructureFromFloor(activeFloor, selectedStructure),
                    );
                    setSelectedStructure(null);
                  }}
                  onClose={() => setSelectedStructure(null)}
                />
              </Box>
            )}
        </VStack>
      </HStack>

      {/* Bottom section */}
      <HStack
        align={"center"}
        justify={"center"}
        gap={2}
        zIndex={10}
        pointerEvents={"none"}
        p={2}
      >
        <SegmentGroupInput
          variant={"glass"}
          size={"sm"}
          options={[
            {
              value: "full",
              leftIcon: WallIcon,
            },
            {
              value: "transparent",
              leftIcon: SquareHalfIcon,
            },
            {
              value: "none",
              leftIcon: MinusSquareIcon,
            },
          ]}
          value={resolvedWallVisibility}
          pointerEvents={"auto"}
          onValueChange={(e) => {
            if (e.value) {
              setWallVisibility(e.value as "full" | "transparent" | "none");
            }
          }}
        />

        <HStack
          align={"center"}
          gap={0.5}
          layerStyle={"glass"}
          p={1}
          rounded={radii.container}
          pointerEvents={"auto"}
        >
          <IconButton
            size={"xs"}
            layerStyle={"glassGhost"}
            aria-label={t["floorplan.top_down"]()}
            tooltip={t["floorplan.top_down"]()}
            onClick={() => engineRef.current?.setTopDownView()}
          >
            <AppIcon icon={GridFourIcon} />
          </IconButton>
        </HStack>
      </HStack>
    </VStack>
  );
};
