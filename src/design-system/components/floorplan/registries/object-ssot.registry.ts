// src/design-system/components/floorplan/registries/object-ssot.registry.ts

import { buildAparObject } from "@/design-system/components/floorplan/models/objects/apar.object";
import { buildAssemblyPointObject } from "@/design-system/components/floorplan/models/objects/assembly-point.object";
import { buildEmergencyExitObject } from "@/design-system/components/floorplan/models/objects/emergency-exit.object";
import { buildFireAlarmObject } from "@/design-system/components/floorplan/models/objects/fire-alarm.object";
import { buildHydrantObject } from "@/design-system/components/floorplan/models/objects/hydrant.object";
import { buildP3kObject } from "@/design-system/components/floorplan/models/objects/p3k.object";
import { buildSmokeDetectorObject } from "@/design-system/components/floorplan/models/objects/smoke-detector.object";
import { buildSprinklerObject } from "@/design-system/components/floorplan/models/objects/sprinkler.object";
import type {
  FloorplanObjectBuilder,
  FloorplanObjectTemplate,
  ObjectSsotEntry,
} from "@/design-system/components/floorplan/types/floorplan.type";

/**
 * Single Source of Truth (SSOT) for all placeable floorplan objects.
 * Keyed by unique object `type` so metadata, 2D legend (shape & color),
 * surface mounting rules, and 3D model builder stay synchronized in one place.
 */
export const OBJECT_SSOT_REGISTRY: Record<string, ObjectSsotEntry> = {
  APAR: {
    type: "APAR",
    label: "APAR",
    category: "Pemadam",
    mountSurface: "floor_or_wall",
    mountHeight: 0.9,
    faceAxis: "+z",
    shape: "circle",
    color: "#DC2626",
    defaultSize: { width: 0.44, height: 0.85, depth: 0.44 },
    buildModel: buildAparObject,
  },
  HYDRANT: {
    type: "HYDRANT",
    label: "Hydrant Box",
    category: "Pemadam",
    mountSurface: "wall",
    mountHeight: 1.05,
    faceAxis: "+z",
    shape: "square",
    color: "#B91C1C",
    defaultSize: { width: 0.72, height: 0.85, depth: 0.34 },
    buildModel: buildHydrantObject,
  },
  SMOKE_DETECTOR: {
    type: "SMOKE_DETECTOR",
    label: "Smoke Detector",
    category: "Sensor Atap",
    mountSurface: "ceiling",
    faceAxis: "+z",
    shape: "diamond",
    color: "#0284C7",
    defaultSize: { width: 0.6, height: 0.24, depth: 0.6 },
    buildModel: buildSmokeDetectorObject,
  },
  SPRINKLER: {
    type: "SPRINKLER",
    label: "Sprinkler",
    category: "Pemadam Atap",
    mountSurface: "ceiling",
    faceAxis: "+z",
    shape: "triangle",
    color: "#D97706",
    defaultSize: { width: 0.4, height: 0.3, depth: 0.4 },
    buildModel: buildSprinklerObject,
  },
  FIRE_ALARM: {
    type: "FIRE_ALARM",
    label: "Fire Alarm",
    category: "Peringatan",
    mountSurface: "wall",
    faceAxis: "+z",
    shape: "hexagon",
    color: "#EA580C",
    defaultSize: { width: 0.36, height: 0.75, depth: 0.2 },
    buildModel: buildFireAlarmObject,
  },
  EMERGENCY_EXIT: {
    type: "EMERGENCY_EXIT",
    label: "Pintu Darurat",
    category: "Evakuasi",
    mountSurface: "wall",
    faceAxis: "+z",
    mountHeight: 2.35,
    shape: "square",
    color: "#DC2626",
    defaultSize: { width: 0.88, height: 0.34, depth: 0.16 },
    buildModel: buildEmergencyExitObject,
  },
  P3K: {
    type: "P3K",
    label: "Kotak P3K",
    category: "Medis",
    mountSurface: "floor_or_wall",
    mountHeight: 0.9,
    faceAxis: "+z",
    shape: "square",
    color: "#059669",
    defaultSize: { width: 0.58, height: 0.78, depth: 0.26 },
    buildModel: buildP3kObject,
  },
  ASSEMBLY_POINT: {
    type: "ASSEMBLY_POINT",
    label: "Titik Kumpul",
    category: "Evakuasi",
    mountSurface: "floor",
    faceAxis: "+z",
    shape: "circle",
    color: "#15803D",
    defaultSize: { width: 0.64, height: 0.85, depth: 0.32 },
    buildModel: buildAssemblyPointObject,
  },
};

export const DEFAULT_FLOORPLAN_OBJECT_CATALOG: FloorplanObjectTemplate[] =
  Object.values(OBJECT_SSOT_REGISTRY).map(
    ({ buildModel: _buildModel, ...template }) => template,
  );

export const OBJECT_BUILDER_REGISTRY: Record<string, FloorplanObjectBuilder> =
  Object.fromEntries(
    Object.values(OBJECT_SSOT_REGISTRY).map((entry) => [
      entry.type,
      entry.buildModel,
    ]),
  );

