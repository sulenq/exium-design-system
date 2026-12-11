// src/design-system/components/floorplan/objects/object-registry.ts

import { buildAparObject } from "@/design-system/components/floorplan/objects/apar.object";
import { buildAssemblyPointObject } from "@/design-system/components/floorplan/objects/assembly-point.object";
import { buildEmergencyExitObject } from "@/design-system/components/floorplan/objects/emergency-exit.object";
import { buildFireAlarmObject } from "@/design-system/components/floorplan/objects/fire-alarm.object";
import { buildHydrantObject } from "@/design-system/components/floorplan/objects/hydrant.object";
import { buildP3kObject } from "@/design-system/components/floorplan/objects/p3k.object";
import { buildSmokeDetectorObject } from "@/design-system/components/floorplan/objects/smoke-detector.object";
import { buildSprinklerObject } from "@/design-system/components/floorplan/objects/sprinkler.object";
import type {
  FloorplanObjectBuilder,
  FloorplanObjectTemplate,
} from "@/design-system/components/floorplan/types/floorplan.type";

export const OBJECT_BUILDER_REGISTRY: Record<string, FloorplanObjectBuilder> = {
  APAR: buildAparObject,
  HYDRANT: buildHydrantObject,
  SMOKE_DETECTOR: buildSmokeDetectorObject,
  SPRINKLER: buildSprinklerObject,
  FIRE_ALARM: buildFireAlarmObject,
  EMERGENCY_EXIT: buildEmergencyExitObject,
  P3K: buildP3kObject,
  ASSEMBLY_POINT: buildAssemblyPointObject,
};

export const DEFAULT_FLOORPLAN_OBJECT_CATALOG: FloorplanObjectTemplate[] = [
  {
    type: "APAR",
    label: "APAR",
    category: "Pemadam",
    mountSurface: "floor_or_wall",
    mountHeight: 0.9,
    faceAxis: "+z",
    shape: "circle",
    color: "#DC2626",
    defaultSize: { width: 0.44, height: 0.85, depth: 0.44 },
  },
  {
    type: "HYDRANT",
    label: "Hydrant Box",
    category: "Pemadam",
    mountSurface: "wall",
    mountHeight: 1.05,
    faceAxis: "+z",
    shape: "square",
    color: "#B91C1C",
    defaultSize: { width: 0.72, height: 0.85, depth: 0.34 },
  },
  {
    type: "SMOKE_DETECTOR",
    label: "Smoke Detector",
    category: "Sensor Atap",
    mountSurface: "ceiling",
    faceAxis: "+z",
    shape: "diamond",
    color: "#0284C7",
    defaultSize: { width: 0.6, height: 0.24, depth: 0.6 },
  },
  {
    type: "SPRINKLER",
    label: "Sprinkler",
    category: "Pemadam Atap",
    mountSurface: "ceiling",
    faceAxis: "+z",
    shape: "triangle",
    color: "#D97706",
    defaultSize: { width: 0.4, height: 0.3, depth: 0.4 },
  },
  {
    type: "FIRE_ALARM",
    label: "Fire Alarm",
    category: "Peringatan",
    mountSurface: "wall",
    faceAxis: "+z",
    shape: "hexagon",
    color: "#EA580C",
    defaultSize: { width: 0.36, height: 0.75, depth: 0.2 },
  },
  {
    type: "EMERGENCY_EXIT",
    label: "Pintu Darurat",
    category: "Evakuasi",
    mountSurface: "wall",
    faceAxis: "+z",
    mountHeight: 2.35,
    shape: "square",
    color: "#DC2626",
    defaultSize: { width: 0.88, height: 0.34, depth: 0.16 },
  },
  {
    type: "P3K",
    label: "Kotak P3K",
    category: "Medis",
    mountSurface: "floor_or_wall",
    mountHeight: 0.9,
    faceAxis: "+z",
    shape: "square",
    color: "#059669",
    defaultSize: { width: 0.58, height: 0.78, depth: 0.26 },
  },
  {
    type: "ASSEMBLY_POINT",
    label: "Titik Kumpul",
    category: "Evakuasi",
    mountSurface: "floor",
    faceAxis: "+z",
    shape: "circle",
    color: "#15803D",
    defaultSize: { width: 0.64, height: 0.85, depth: 0.32 },
  },
];
