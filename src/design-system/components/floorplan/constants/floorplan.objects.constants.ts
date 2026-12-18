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
export const FLOORPLAN_OBJECT_GROUPS: Record<
  string,
  { id: string; label: string }
> =
  {
    fire_safety: { id: "fire_safety", label: "Keselamatan Kebakaran" },
    evacuation: { id: "evacuation", label: "Evakuasi" },
    medical: { id: "medical", label: "Medis" },
  };

export const FLOORPLAN_OBJECTS: Record<string, ObjectSsotEntry> = {
  APAR: {
    type: "APAR",
    label: "APAR",
    category: "fire_safety",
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
    category: "fire_safety",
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
    category: "fire_safety",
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
    category: "fire_safety",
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
    category: "fire_safety",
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
    category: "evacuation",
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
    category: "medical",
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
    category: "evacuation",
    mountSurface: "floor",
    faceAxis: "+z",
    shape: "circle",
    color: "#15803D",
    defaultSize: { width: 0.64, height: 0.85, depth: 0.32 },
    buildModel: buildAssemblyPointObject,
  },
};

export const DEFAULT_FLOORPLAN_OBJECT_CATALOG: FloorplanObjectTemplate[] =
  Object.values(FLOORPLAN_OBJECTS).map(
    ({ buildModel: _buildModel, ...template }) => template,
  );

export const FLOORPLAN_OBJECT_BUILDERS: Record<string, FloorplanObjectBuilder> =
  Object.fromEntries(
    Object.values(FLOORPLAN_OBJECTS).map((entry) => [
      entry.type,
      entry.buildModel,
    ]),
  );
