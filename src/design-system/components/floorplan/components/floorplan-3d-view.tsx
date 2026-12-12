// src/design-system/components/floorplan/components/floorplan-3d-view.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { Floorplan3DStructureToolbar } from "@/design-system/components/floorplan/components/floorplan-3d-structure-toolbar";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_GRID_SNAP_STEP,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_FENCE_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_HEIGHT,
  STANDARD_WALL_THICKNESS,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorPlanData,
  FloorStair2D,
  FloorStairShape,
  Floorplan3DViewProps,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
  SnapSurfaceResult,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { buildPlacedObjectGroup } from "@/design-system/components/floorplan/utils/floorplan-3d-object.utils";
import { buildFloorStructureGroup } from "@/design-system/components/floorplan/utils/floorplan-3d-structure.utils";
import {
  createDefaultStair,
  translateStair,
} from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import {
  computeAlignmentSnap,
  getStairwellHolesForFloor,
  resolveObjectSurfacePlacement,
} from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useColorMode } from "@/design-system/hooks/use-color-mode";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  ArrowCounterClockwiseIcon,
  ArrowDownIcon,
  MinusSquareIcon,
  SquareHalfIcon,
  WallIcon,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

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
    // onSelectFloor,
    onSelectObject,
    onPlaceObject,
    onMoveObject,
    onCancelPlacement,
    editableStructure = false,
    onFloorChange,
    activeTool = "select",
    onSelectTool,
    openingWidth = 0.9,
  } = props;

  // Stores & Hooks
  const { theme } = useThemeStore();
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
  } | null>(null);

  // States
  const [stairShape, setStairShape] = useState<FloorStairShape>("straight");
  const [selectedStairId, setSelectedStairId] = useState<string | null>(null);
  const [wallVisibility, setWallVisibility] = useState<
    "full" | "transparent" | "none"
  >("full");
  const wallOpacity =
    wallVisibility === "full" ? 1 : wallVisibility === "transparent" ? 0.35 : 0;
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

  const selectedStair = useMemo(
    () =>
      (activeFloor?.stairs ?? []).find((s) => s.id === selectedStairId) ?? null,
    [activeFloor, selectedStairId],
  );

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
    stairShape,
    selectedStairId,
  });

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
      stairShape,
      selectedStairId,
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
    renderer.shadowMap.enabled = !isSoftwareGl;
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
    const bgHex = propsRef.current.isDark ? 0x0f172a : 0xdce4ee;
    scene.background = null;
    scene.fog = new THREE.Fog(bgHex, 52, 130);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x94a3b8, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.5);
    keyLight.position.set(22, 34, 18);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -24;
    keyLight.shadow.camera.right = 24;
    keyLight.shadow.camera.top = 24;
    keyLight.shadow.camera.bottom = -24;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    rimLight.position.set(-20, 14, -18);
    scene.add(rimLight);

    const structureRoot = new THREE.Group();
    const objectsRoot = new THREE.Group();
    const ghostRoot = new THREE.Group();
    const guidesRoot = new THREE.Group();
    scene.add(structureRoot, objectsRoot, ghostRoot, guidesRoot);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 220);
    const initY = propsRef.current.activeFloor?.elevationY ?? 0;
    camera.position.set(18, initY + 17, 20);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 5;
    controls.maxDistance = 72;
    controls.screenSpacePanning = false;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    controls.target.set(0, initY + 0.8, 0);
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
        renderer.render(scene, camera);
      });
    };

    controls.addEventListener("change", requestRender);

    // Raycasting & Sims-lite direct drag state
    const raycaster = new THREE.Raycaster();
    let pointerDownXY = { x: 0, y: 0 };
    let draggingObj: {
      object: PlacedFloorplanObject;
      template: FloorplanObjectTemplate;
      lastSnap: SnapSurfaceResult;
    } | null = null;
    let lastGhostSnap: SnapSurfaceResult | null = null;
    let lastGhostType: string | null = null;

    // Sims 4-style square floor drag indicator + filled caret pointing toward object face (+Z)
    const dragIndicator = new THREE.Group();
    const outerSq = new THREE.Shape();
    outerSq.moveTo(-0.46, -0.46);
    outerSq.lineTo(0.46, -0.46);
    outerSq.lineTo(0.46, 0.46);
    outerSq.lineTo(-0.46, 0.46);
    outerSq.closePath();
    const innerHole = new THREE.Path();
    innerHole.moveTo(-0.38, -0.38);
    innerHole.lineTo(0.38, -0.38);
    innerHole.lineTo(0.38, 0.38);
    innerHole.lineTo(-0.38, 0.38);
    innerHole.closePath();
    outerSq.holes.push(innerHole);
    const dragSquareGeo = new THREE.ShapeGeometry(outerSq);
    dragSquareGeo.rotateX(-Math.PI / 2);
    const dragIndMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
      depthWrite: false,
    });
    const dragSquareMesh = new THREE.Mesh(dragSquareGeo, dragIndMat);
    dragSquareMesh.renderOrder = 999;
    const caretShape = new THREE.Shape();
    caretShape.moveTo(0, 0.78);
    caretShape.lineTo(-0.16, 0.54);
    caretShape.lineTo(0.16, 0.54);
    caretShape.closePath();
    const caretGeo = new THREE.ShapeGeometry(caretShape);
    caretGeo.rotateX(Math.PI / 2);
    const caretMesh = new THREE.Mesh(caretGeo, dragIndMat);
    dragIndicator.add(dragSquareMesh, caretMesh);
    dragIndicator.visible = false;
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
      kind: "wall" | "fence";
      x1: number;
      z1: number;
      x2: number;
      z2: number;
    } | null = null;
    let draggingStair: {
      stair: FloorStair2D;
      startX: number;
      startZ: number;
      lastDx: number;
      lastDz: number;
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
      const step = cur.gridSnapStep || 0.5;
      return {
        x: Math.round(_planeHit.x / step) * step,
        z: Math.round(_planeHit.z / step) * step,
        rawX: _planeHit.x,
        rawZ: _planeHit.z,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDownXY = { x: e.clientX, y: e.clientY };

      const cur = propsRef.current;
      const eng = engineRef.current;
      if (!eng) return;

      // 3D Structure editing (draw wall/fence, place door/window/stair, drag stair)
      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeFloor
      ) {
        if (cur.activeTool === "wall" || cur.activeTool === "fence") {
          const pt = raycastFloorPt(e);
          if (pt) {
            controls.enabled = false;
            renderer.domElement.style.cursor = "crosshair";
            drawingStructure = {
              kind: cur.activeTool,
              x1: pt.x,
              z1: pt.z,
              x2: pt.x,
              z2: pt.z,
            };
          }
          return;
        }

        // Door, window, and stair placement happen on pointerUp (click)
        if (
          cur.activeTool === "door" ||
          cur.activeTool === "window" ||
          cur.activeTool === "stair" ||
          cur.activeTool === "stair-l" ||
          cur.activeTool === "stair-u"
        ) {
          return;
        }

        if (cur.activeTool === "select") {
          const pt = raycastFloorPt(e);
          if (pt) {
            const hitStair = (cur.activeFloor.stairs ?? []).find((st) => {
              const pts = st.points ?? [
                { x: st.x1, z: st.z1 },
                { x: st.x2, z: st.z2 },
              ];
              const xs = pts.map((p) => p.x);
              const zs = pts.map((p) => p.z);
              const pad = 0.7;
              return (
                pt.rawX >= Math.min(...xs) - pad &&
                pt.rawX <= Math.max(...xs) + pad &&
                pt.rawZ >= Math.min(...zs) - pad &&
                pt.rawZ <= Math.max(...zs) + pad
              );
            });
            if (hitStair) {
              setSelectedStairId(hitStair.id);
              controls.enabled = false;
              renderer.domElement.style.cursor = "grabbing";
              draggingStair = {
                stair: hitStair,
                startX: pt.x,
                startZ: pt.z,
                lastDx: 0,
                lastDz: 0,
              };
              return;
            }
            setSelectedStairId(null);
          }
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
          draggingObj = {
            object: foundObj,
            template: tpl,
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

    const clearStructureGhost = () => {
      while (ghostRoot.children.length > 0) {
        ghostRoot.remove(ghostRoot.children[0]);
      }
    };

    const setStructureGhostGroup = (group: THREE.Group) => {
      clearStructureGhost();
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.renderOrder = 20;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          const cloned = mats.map((mat) => {
            const c = mat.clone();
            c.transparent = true;
            c.opacity = 0.55;
            c.depthWrite = false;
            return c;
          });
          m.material = Array.isArray(m.material) ? cloned : cloned[0];
        }
      });
      ghostRoot.add(group);
      requestRender();
    };

    const setStructureGhostBox = (
      cx: number,
      cy: number,
      cz: number,
      w: number,
      h: number,
      d: number,
      rotY: number,
      valid: boolean,
      linePts?: { x1: number; z1: number; x2: number; z2: number; y: number },
    ) => {
      clearStructureGhost();
      const color = valid ? 0x22c55e : 0xef4444;
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, cy, cz);
      mesh.rotation.y = rotY;
      ghostRoot.add(mesh);

      if (linePts) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(linePts.x1, linePts.y, linePts.z1),
          new THREE.Vector3(linePts.x2, linePts.y, linePts.z2),
        ]);
        const lineMat = new THREE.LineBasicMaterial({ color });
        ghostRoot.add(new THREE.Line(lineGeo, lineMat));
      }
      requestRender();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (drawingStructure) {
        const pt = raycastFloorPt(e);
        const cur = propsRef.current;
        if (pt && cur.activeFloor) {
          drawingStructure.x2 = pt.x;
          drawingStructure.z2 = pt.z;
          const dx = drawingStructure.x2 - drawingStructure.x1;
          const dz = drawingStructure.z2 - drawingStructure.z1;
          const len = Math.hypot(dx, dz);
          const h =
            drawingStructure.kind === "fence"
              ? STANDARD_FENCE_HEIGHT
              : STANDARD_WALL_HEIGHT;
          const thick =
            drawingStructure.kind === "fence"
              ? STANDARD_FENCE_THICKNESS
              : STANDARD_WALL_THICKNESS;
          setStructureGhostBox(
            (drawingStructure.x1 + drawingStructure.x2) / 2,
            cur.activeFloor.elevationY + h / 2,
            (drawingStructure.z1 + drawingStructure.z2) / 2,
            Math.max(0.2, len),
            h,
            thick,
            -Math.atan2(dz, dx),
            len >= 0.5,
            {
              x1: drawingStructure.x1,
              z1: drawingStructure.z1,
              x2: drawingStructure.x2,
              z2: drawingStructure.z2,
              y: cur.activeFloor.elevationY + 0.04,
            },
          );
        }
        return;
      }

      if (draggingStair) {
        const pt = raycastFloorPt(e);
        const cur = propsRef.current;
        if (pt && cur.activeFloor && cur.onFloorChange) {
          const dx = pt.x - draggingStair.startX;
          const dz = pt.z - draggingStair.startZ;
          if (dx !== draggingStair.lastDx || dz !== draggingStair.lastDz) {
            draggingStair.lastDx = dx;
            draggingStair.lastDz = dz;
            const moved = translateStair(draggingStair.stair, dx, dz);
            cur.onFloorChange({
              ...cur.activeFloor,
              stairs: (cur.activeFloor.stairs ?? []).map((s) =>
                s.id === moved.id ? moved : s,
              ),
            });
          }
        }
        return;
      }

      const cur = propsRef.current;
      const eng = engineRef.current;
      if (!eng || !cur.activeFloor) return;

      updateMouseNDC(e);

      // 1. Direct Drag (Sims-lite 60fps)
      if (draggingObj) {
        const hit = raycastFloorPlane(cur.activeFloor.elevationY);
        if (!hit) return;

        const floorObjs = cur.objects.filter(
          (o) => o.floorId === cur.activeFloor.id,
        );
        const aligned = computeAlignmentSnap({
          x: hit.x,
          z: hit.z,
          floorObjects: floorObjs,
          excludeObjectId: draggingObj.object.id,
        });

        const snap = resolveObjectSurfacePlacement({
          x: aligned.x,
          z: aligned.z,
          floor: cur.activeFloor,
          template: draggingObj.template,
          gridSnapStep: cur.gridSnapStep,
          disableSnap: e.altKey,
          stairwellHoles: getStairwellHolesForFloor(
            cur.activeFloor,
            cur.floors,
          ),
        });

        if (snap.valid) {
          draggingObj.lastSnap = snap;
          const grp = eng.objectGroups.get(draggingObj.object.id);
          if (grp) {
            grp.position.set(snap.x, snap.y, snap.z);
            grp.rotation.y = snap.rotationY;
          }
          dragIndicator.visible = true;
          dragIndicator.position.set(
            snap.x,
            cur.activeFloor.elevationY + 0.025,
            snap.z,
          );
          dragIndicator.rotation.y = snap.rotationY;
          updateAlignmentGuides([], cur.activeFloor);
          requestRender();
        }
        return;
      }

      // 1b. Structure Hover Ghost Preview
      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeTool !== "select"
      ) {
        renderer.domElement.style.cursor = "crosshair";
        const pt = raycastFloorPt(e);
        if (pt) {
          const elev = cur.activeFloor.elevationY;
          if (cur.activeTool === "wall" || cur.activeTool === "fence") {
            const h =
              cur.activeTool === "fence"
                ? STANDARD_FENCE_HEIGHT
                : STANDARD_WALL_HEIGHT;
            setStructureGhostBox(
              pt.x,
              elev + h / 2,
              pt.z,
              0.24,
              h,
              0.24,
              0,
              true,
            );
          } else if (cur.activeTool === "door" || cur.activeTool === "window") {
            let bestSeg: (typeof cur.activeFloor.segments)[number] | null =
              null;
            let bestDist = 0.6;
            let bestPx = pt.rawX;
            let bestPz = pt.rawZ;
            for (const seg of cur.activeFloor.segments) {
              if (seg.kind !== "wall") continue;
              const dx = seg.x2 - seg.x1;
              const dz = seg.z2 - seg.z1;
              const lenSq = dx * dx + dz * dz;
              if (lenSq < 0.01) continue;
              const tRatio = Math.max(
                0.1,
                Math.min(
                  0.9,
                  ((pt.rawX - seg.x1) * dx + (pt.rawZ - seg.z1) * dz) / lenSq,
                ),
              );
              const px = seg.x1 + dx * tRatio;
              const pz = seg.z1 + dz * tRatio;
              const d = Math.hypot(pt.rawX - px, pt.rawZ - pz);
              if (d < bestDist) {
                bestDist = d;
                bestSeg = seg;
                bestPx = px;
                bestPz = pz;
              }
            }
            const w =
              cur.activeTool === "door"
                ? DEFAULT_DOOR_WIDTH
                : DEFAULT_WINDOW_WIDTH;
            const rotY = bestSeg
              ? -Math.atan2(bestSeg.z2 - bestSeg.z1, bestSeg.x2 - bestSeg.x1)
              : 0;
            const previewSegFloor: FloorPlanData = {
              ...cur.activeFloor,
              width: 0,
              depth: 0,
              segments: [
                {
                  id: "preview-seg",
                  kind: "wall",
                  x1: -w / 2 - 0.1,
                  z1: 0,
                  x2: w / 2 + 0.1,
                  z2: 0,
                  openings: [
                    {
                      id: "preview-op",
                      kind: cur.activeTool,
                      offsetRatio: 0.5,
                      width: w,
                    },
                  ],
                },
              ],
              stairs: [],
            };
            const { group } = buildFloorStructureGroup(previewSegFloor, {
              wallOpacity: 0.65,
              maxAnisotropy: 1,
              isDark: cur.isDark,
            });
            group.position.set(bestPx, 0, bestPz);
            group.rotation.y = rotY;
            setStructureGhostGroup(group);
          } else if (
            cur.activeTool === "stair" ||
            cur.activeTool === "stair-l" ||
            cur.activeTool === "stair-u"
          ) {
            const shape: FloorStairShape =
              cur.activeTool === "stair-l"
                ? "l-shape"
                : cur.activeTool === "stair-u"
                  ? "u-shape"
                  : "straight";
            const previewStair = createDefaultStair(
              shape,
              pt.x,
              pt.z,
              elev,
              elev + 3.0,
            );
            const { group } = buildFloorStructureGroup(
              {
                ...cur.activeFloor,
                width: 0,
                depth: 0,
                segments: [],
                stairs: [previewStair],
              },
              {
                wallOpacity: 0.55,
                maxAnisotropy: 1,
                isDark: cur.isDark,
              },
            );
            setStructureGhostGroup(group);
          }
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
          disableSnap: e.altKey,
          stairwellHoles: getStairwellHolesForFloor(
            cur.activeFloor,
            cur.floors,
          ),
        });

        const validChanged = lastGhostSnap?.valid !== snap.valid;
        lastGhostSnap = snap;

        if (
          ghostRoot.children.length === 0 ||
          lastGhostType !== tpl.type ||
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
              x: snap.x,
              y: snap.y,
              z: snap.z,
              rotationY: snap.rotationY,
            },
            template: tpl,
            isSelected: false,
            isGhost: true,
            isGhostValid: snap.valid,
            isDark: cur.isDark,
          });
          ghostRoot.add(ghostGrp);
          lastGhostType = tpl.type;
        }

        const activeGhost = ghostRoot.children[0];
        if (activeGhost) {
          activeGhost.position.set(snap.x, snap.y, snap.z);
          activeGhost.rotation.y = snap.rotationY;
        }
        dragIndicator.visible = true;
        dragIndicator.position.set(
          snap.x,
          cur.activeFloor.elevationY + 0.025,
          snap.z,
        );
        dragIndicator.rotation.y = snap.rotationY;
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
        if (!cur.selectedObjectId) {
          dragIndicator.visible = false;
        }
        requestRender();
      }

      // Hover cursor feedback over objects
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(eng.objectHitboxes, false);
      renderer.domElement.style.cursor =
        hits.length > 0 && cur.editableObjects ? "grab" : "default";
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0) return;

      if (drawingStructure) {
        const finished = drawingStructure;
        drawingStructure = null;
        clearStructureGhost();
        controls.enabled = true;
        renderer.domElement.style.cursor = "crosshair";
        const cur = propsRef.current;
        const len = Math.hypot(
          finished.x2 - finished.x1,
          finished.z2 - finished.z1,
        );
        if (len >= 0.5 && cur.activeFloor && cur.onFloorChange) {
          cur.onFloorChange({
            ...cur.activeFloor,
            segments: [
              ...cur.activeFloor.segments,
              {
                id: `${finished.kind}-${crypto.randomUUID().slice(0, 8)}`,
                kind: finished.kind,
                x1: finished.x1,
                z1: finished.z1,
                x2: finished.x2,
                z2: finished.z2,
              },
            ],
          });
        }
        return;
      }

      if (draggingStair) {
        draggingStair = null;
        controls.enabled = true;
        renderer.domElement.style.cursor = "default";
        return;
      }

      if (draggingObj) {
        const finished = draggingObj;
        draggingObj = null;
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

      // Place structure (door, window, stair) on click
      if (
        cur.editableStructure &&
        !cur.activePlacementType &&
        cur.activeTool !== "select" &&
        cur.onFloorChange
      ) {
        if (cur.activeTool === "door" || cur.activeTool === "window") {
          const pt = raycastFloorPt(e);
          if (pt) {
            let bestSegId: string | null = null;
            let bestDist = 0.6;
            let bestRatio = 0.5;
            for (const seg of cur.activeFloor.segments) {
              if (seg.kind !== "wall") continue;
              const dx = seg.x2 - seg.x1;
              const dz = seg.z2 - seg.z1;
              const lenSq = dx * dx + dz * dz;
              if (lenSq < 0.01) continue;
              const tRatio = Math.max(
                0.1,
                Math.min(
                  0.9,
                  ((pt.rawX - seg.x1) * dx + (pt.rawZ - seg.z1) * dz) / lenSq,
                ),
              );
              const px = seg.x1 + dx * tRatio;
              const pz = seg.z1 + dz * tRatio;
              const d = Math.hypot(pt.rawX - px, pt.rawZ - pz);
              if (d < bestDist) {
                bestDist = d;
                bestSegId = seg.id;
                bestRatio = Number(tRatio.toFixed(3));
              }
            }
            if (bestSegId) {
              const kind = cur.activeTool;
              const w =
                kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH;
              cur.onFloorChange({
                ...cur.activeFloor,
                segments: cur.activeFloor.segments.map((seg) =>
                  seg.id === bestSegId
                    ? {
                        ...seg,
                        openings: [
                          ...(seg.openings ?? []),
                          {
                            id: `${kind}-${crypto.randomUUID().slice(0, 8)}`,
                            kind,
                            offsetRatio: bestRatio,
                            width: w,
                          },
                        ],
                      }
                    : seg,
                ),
              });
            }
          }
          return;
        }

        if (
          cur.activeTool === "stair" ||
          cur.activeTool === "stair-l" ||
          cur.activeTool === "stair-u"
        ) {
          const pt = raycastFloorPt(e);
          if (pt) {
            const shape: FloorStairShape =
              cur.activeTool === "stair-l"
                ? "l-shape"
                : cur.activeTool === "stair-u"
                  ? "u-shape"
                  : "straight";
            const nextStair = createDefaultStair(
              shape,
              pt.x,
              pt.z,
              cur.activeFloor.elevationY,
              cur.activeFloor.elevationY + 3.0,
            );
            cur.onFloorChange({
              ...cur.activeFloor,
              stairs: [...(cur.activeFloor.stairs ?? []), nextStair],
            });
            setSelectedStairId(nextStair.id);
            clearStructureGhost();
            cur.onSelectTool?.("select");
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
        cur.onPlaceObject(cur.activePlacementType, lastGhostSnap, e.shiftKey);
        return;
      }

      // Select object or deselect on empty floor
      updateMouseNDC(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(eng.objectHitboxes, false);
      if (hits.length > 0) {
        cur.onSelectObject(hits[0].object.userData.objectId as string);
      } else {
        cur.onSelectObject(null);
      }
    };

    const el = renderer.domElement;
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("contextmenu", (ev) => ev.preventDefault());

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    const setTopDownView = () => {
      const y = propsRef.current.activeFloor?.elevationY ?? 0;
      controls.target.set(0, y, 0);
      camera.position.set(0, y + 26, 0.01);
      controls.update();
      requestRender();
    };

    const resetView = () => {
      const y = propsRef.current.activeFloor?.elevationY ?? 0;
      controls.target.set(0, y + 0.8, 0);
      camera.position.set(18, y + 17, 20);
      controls.update();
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
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener("change", requestRender);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  // Effect 2: Sync Theme Background
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const bgHex = isDark ? 0x0f172a : 0xdce4ee;
    eng.scene.background = null;
    eng.scene.fog = new THREE.Fog(bgHex, 52, 130);
    eng.requestRender();
  }, [isDark]);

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

    for (const fl of visibleFloors) {
      const isActive = fl.id === activeFloor?.id;
      const isOneBelow =
        activeFloor !== undefined && fl.level === activeFloor.level - 1;
      const hw = fl.width / 2 - 0.25;
      const hd = fl.depth / 2 - 0.25;
      const floorData = isActive
        ? fl
        : {
            ...fl,
            segments: fl.segments.filter(
              (seg) =>
                (Math.abs(seg.x1) >= hw && Math.abs(seg.x2) >= hw) ||
                (Math.abs(seg.z1) >= hd && Math.abs(seg.z2) >= hd),
            ),
            stairs: isOneBelow ? fl.stairs : [],
            zones: [],
          };
      const { group, upperWallMaterials, upperWallMeshes } =
        buildFloorStructureGroup(floorData, {
          wallOpacity: isActive ? wallOpacity : 1,
          maxAnisotropy: maxAniso,
          isDark,
          stairwellHoles:
            isActive || isOneBelow ? getStairwellHolesForFloor(fl, floors) : [],
        });
      if (!isActive && !isOneBelow) {
        const roofGeo = new THREE.PlaneGeometry(fl.width, fl.depth);
        roofGeo.rotateX(-Math.PI / 2);
        const roofMat = new THREE.MeshStandardMaterial({
          color: isDark ? 0x6a717a : 0xe2e8f0,
          roughness: 0.78,
          metalness: 0.06,
          side: THREE.DoubleSide,
        });
        const roofMesh = new THREE.Mesh(roofGeo, roofMat);
        roofMesh.position.y = 2.98;
        group.add(roofMesh);
      }
      group.position.y = fl.elevationY;
      if (!isActive) {
        group.scale.y = 0.97;
      }
      eng.structureRoot.add(group);
      if (isActive) {
        eng.upperWallMaterials.push(...upperWallMaterials);
        eng.upperWallMeshes.push(...upperWallMeshes);
      }
    }

    eng.requestRender();
  }, [floors, activeFloor, isDark, wallOpacity]);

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
    if (selectedObj && activeFloor) {
      eng.dragIndicator.visible = true;
      eng.dragIndicator.position.set(
        selectedObj.x,
        activeFloor.elevationY + 0.025,
        selectedObj.z,
      );
      eng.dragIndicator.rotation.y = selectedObj.rotationY ?? 0;
    } else {
      eng.dragIndicator.visible = false;
    }

    eng.requestRender();
  }, [objects, activeFloor, selectedObjectId, templateMap, isDark]);

  if (webglError) {
    return (
      <Box
        w={"full"}
        h={"full"}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"center"}
        bg={"bg.subtle"}
        rounded={theme.radii.container}
        p={6}
      >
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["floorplan.webgl_unavailable"]()}
        </P>
      </Box>
    );
  }

  return (
    <Box
      pos={"relative"}
      w={"full"}
      h={"full"}
      overflow={"hidden"}
      bg={"bg.subtle"}
      rounded={theme.radii.container}
    >
      <Box ref={mountRef} w={"full"} h={"full"} />

      {/* Placement Mode Banner */}
      {editableObjects && activePlacementType && (
        <Box
          pos={"absolute"}
          top={3}
          left={3}
          zIndex={10}
          bg={`${theme.colorPalette}.solid`}
          color={"white"}
          px={2.5}
          py={1}
          rounded={"md"}
        >
          <P fontSize={"xs"} fontWeight={"medium"}>
            {t["floorplan.placement_hint"]({
              label:
                templateMap.get(activePlacementType)?.label ??
                activePlacementType,
            })}
          </P>
        </Box>
      )}

      {/* 3D Structure Toolbar */}
      {editableStructure && !activePlacementType && (
        <Box
          pos={"absolute"}
          top={3}
          left={3}
          zIndex={12}
          pointerEvents={"none"}
        >
          <Floorplan3DStructureToolbar
            activeTool={activeTool}
            stairShape={stairShape}
            selectedStair={selectedStair}
            onSelectTool={(tool) => {
              onSelectTool?.(tool);
              if (tool !== "select") setSelectedStairId(null);
            }}
            onSelectStairShape={setStairShape}
            onUpdateStair={(nextStair) => {
              if (!onFloorChange || !activeFloor) return;
              onFloorChange({
                ...activeFloor,
                stairs: (activeFloor.stairs ?? []).map((s) =>
                  s.id === nextStair.id ? nextStair : s,
                ),
              });
            }}
            onDeleteStair={(stairId) => {
              if (!onFloorChange || !activeFloor) return;
              onFloorChange({
                ...activeFloor,
                stairs: (activeFloor.stairs ?? []).filter(
                  (s) => s.id !== stairId,
                ),
              });
              setSelectedStairId(null);
            }}
            onCloseStairSelection={() => setSelectedStairId(null)}
          />
        </Box>
      )}

      {/* Bottom Floating 3D Control Dock (Separated Glass Containers) */}
      <HStack
        pos={"absolute"}
        bottom={3}
        left={"50%"}
        transform={"translateX(-50%)"}
        zIndex={10}
        gap={2}
        pointerEvents={"none"}
      >
        <HStack
          gap={0.5}
          p={1}
          bg={"bg.body/80"}
          backdropFilter={"blur(12px)"}
          border={"1px solid"}
          borderColor={"border.subtle"}
          rounded={theme.radii.container}
          shadow={"sm"}
          align={"center"}
          pointerEvents={"auto"}
        >
          {(
            [
              {
                id: "full",
                label: t["floorplan.wall_full"](),
                icon: WallIcon,
              },
              {
                id: "transparent",
                label: t["floorplan.wall_transparent"](),
                icon: SquareHalfIcon,
              },
              {
                id: "none",
                label: t["floorplan.wall_none"](),
                icon: MinusSquareIcon,
              },
            ] as const
          ).map((mode) => (
            <IconButton
              key={mode.id}
              size={"xs"}
              variant={wallVisibility === mode.id ? "solid" : "ghost"}
              primary={wallVisibility === mode.id}
              aria-label={mode.label}
              tooltip={mode.label}
              onClick={() => setWallVisibility(mode.id)}
            >
              <AppIcon icon={mode.icon} />
            </IconButton>
          ))}
        </HStack>

        <HStack
          gap={0.5}
          p={1}
          bg={"bg.body/80"}
          backdropFilter={"blur(12px)"}
          border={"1px solid"}
          borderColor={"border.subtle"}
          rounded={theme.radii.container}
          shadow={"sm"}
          align={"center"}
          pointerEvents={"auto"}
        >
          <IconButton
            size={"xs"}
            variant={"ghost"}
            aria-label={t["floorplan.top_down"]()}
            tooltip={t["floorplan.top_down"]()}
            onClick={() => engineRef.current?.setTopDownView()}
          >
            <AppIcon icon={ArrowDownIcon} />
          </IconButton>

          <IconButton
            size={"xs"}
            variant={"ghost"}
            aria-label={t["floorplan.reset_camera"]()}
            tooltip={t["floorplan.reset_camera"]()}
            onClick={() => engineRef.current?.resetView()}
          >
            <AppIcon icon={ArrowCounterClockwiseIcon} />
          </IconButton>
        </HStack>
      </HStack>
    </Box>
  );
};
