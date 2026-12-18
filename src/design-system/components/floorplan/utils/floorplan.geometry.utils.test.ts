// src/design-system/components/floorplan/utils/floorplan-geometry.utils.test.ts

import {
  STANDARD_CEILING_MOUNT_HEIGHT,
  STANDARD_WALL_MOUNT_HEIGHT,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorPlanData,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  clusterObjects2D,
  computeAlignmentSnap,
  computeWallExtrusionMetrics,
  getStairwellHolesForFloor,
  isPointInsideStairFootprint,
  resolveObjectSurfacePlacement,
  resolvePreservedObjectMove,
  resolvePreservedObjectY,
  validateOpeningPlacement,
} from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import { describe, expect, it } from "vitest";

const SAMPLE_FLOOR: FloorPlanData = {
  id: "fl-1",
  name: "Lantai 1",
  level: 1,
  elevationY: 0,
  width: 20,
  depth: 16,
  segments: [
    {
      id: "w-1",
      kind: "wall",
      x1: -6,
      z1: 0,
      x2: 6,
      z2: 0,
      openings: [{ id: "op-1", kind: "window", offsetRatio: 0.5, width: 1.6 }],
    },
    { id: "f-1", kind: "fence", x1: -6, z1: 4, x2: 6, z2: 4 },
  ],
  stairs: [
    {
      id: "st-1",
      x1: 2,
      z1: -4,
      x2: 6,
      z2: -4,
      width: 1.2,
      elevationStart: 0,
      elevationEnd: 3.0,
    },
  ],
};

const WALL_TEMPLATE: FloorplanObjectTemplate = {
  type: "hydrant",
  label: "Hydrant",
  mountSurface: "wall",
  faceAxis: "+z",
  shape: "square",
  defaultSize: { width: 0.8, height: 0.85, depth: 0.34 },
};

const FLOOR_TEMPLATE: FloorplanObjectTemplate = {
  type: "apar",
  label: "APAR",
  mountSurface: "floor",
  shape: "circle",
};

const CEILING_TEMPLATE: FloorplanObjectTemplate = {
  type: "sprinkler",
  label: "Sprinkler",
  mountSurface: "ceiling",
  shape: "triangle",
};

describe("floorplan-geometry.utils", () => {
  it("computes wall extrusion metrics", () => {
    const metrics = computeWallExtrusionMetrics({
      x1: 0,
      z1: 0,
      x2: 4,
      z2: 0,
    });
    expect(metrics.length).toBe(4);
    expect(metrics.centerX).toBe(2);
    expect(metrics.angleY).toBeCloseTo(0);
  });

  it("validates openings on walls and rejects overlaps or fences", () => {
    const wall = SAMPLE_FLOOR.segments[0];
    const fence = SAMPLE_FLOOR.segments[1];

    expect(validateOpeningPlacement(fence, 0.5, 1.2).valid).toBe(false);
    expect(validateOpeningPlacement(wall, 0.5, 1.2).valid).toBe(false);
    expect(validateOpeningPlacement(wall, 0.2, 1.2).valid).toBe(true);
  });

  it("requires a wall or stair side-wall for wall-mounted objects and ignores windows", () => {
    const invalid = resolveObjectSurfacePlacement({
      x: 0,
      z: 6,
      floor: SAMPLE_FLOOR,
      template: WALL_TEMPLATE,
    });
    expect(invalid.valid).toBe(false);

    // Placed right at the window position (x=0, z=0.2) — still valid & snapped to wall
    const valid = resolveObjectSurfacePlacement({
      x: 0,
      z: 0.25,
      floor: SAMPLE_FLOOR,
      template: WALL_TEMPLATE,
    });
    expect(valid.valid).toBe(true);
    expect(valid.attachedTo?.id).toBe("w-1");
    expect(valid.y).toBe(STANDARD_WALL_MOUNT_HEIGHT);
    expect(valid.z).toBeGreaterThan(0);
  });

  it("snaps wall-mounted objects onto stair side walls with interpolated Y", () => {
    const onStair = resolveObjectSurfacePlacement({
      x: 4,
      z: -3.25,
      floor: SAMPLE_FLOOR,
      template: WALL_TEMPLATE,
    });
    expect(onStair.valid).toBe(true);
    expect(onStair.attachedTo?.kind).toBe("stair");
    expect(onStair.y).toBeGreaterThan(1.5);
  });

  it("places floor and ceiling objects freely at uniform elevations", () => {
    const floorRes = resolveObjectSurfacePlacement({
      x: 1.12,
      z: -2.14,
      floor: SAMPLE_FLOOR,
      template: FLOOR_TEMPLATE,
    });
    expect(floorRes.valid).toBe(true);
    expect(floorRes.y).toBe(0);
    expect(floorRes.x).toBe(1);
    expect(floorRes.z).toBe(-2.25);

    const ceilRes = resolveObjectSurfacePlacement({
      x: 1.12,
      z: -2.14,
      floor: SAMPLE_FLOOR,
      template: CEILING_TEMPLATE,
    });
    expect(ceilRes.valid).toBe(true);
    expect(ceilRes.y).toBe(STANDARD_CEILING_MOUNT_HEIGHT);
  });

  it("clusters nearby 2D objects and computes alignment guides", () => {
    const objs: PlacedFloorplanObject[] = [
      { id: "1", floorId: "fl-1", type: "apar", x: 2, y: 0, z: 2 },
      { id: "2", floorId: "fl-1", type: "sprinkler", x: 2.1, y: 2.9, z: 2.05 },
      { id: "3", floorId: "fl-1", type: "hydrant", x: 6, y: 1.45, z: 2 },
    ];
    const clusters = clusterObjects2D(objs);
    expect(clusters).toHaveLength(2);
    expect(clusters[0].objects).toHaveLength(2);

    const aligned = computeAlignmentSnap({
      x: 6.08,
      z: 4,
      floorObjects: objs,
    });
    expect(aligned.x).toBe(6);
    expect(aligned.guides[0]).toEqual({ axis: "x", value: 6 });
  });

  it("blocks floor objects inside stairwell holes while allowing ceiling/wall objects", () => {
    const upperFloor: FloorPlanData = {
      id: "fl-2",
      name: "Lantai 2",
      level: 2,
      elevationY: 3.0,
      width: 20,
      depth: 16,
      segments: [],
    };
    const holes = getStairwellHolesForFloor(upperFloor, [
      SAMPLE_FLOOR,
      upperFloor,
    ]);
    expect(holes).toHaveLength(1);

    const floorInHole = resolveObjectSurfacePlacement({
      x: 4,
      z: -4,
      floor: upperFloor,
      template: FLOOR_TEMPLATE,
      stairwellHoles: holes,
    });
    expect(floorInHole.valid).toBe(false);

    const ceilingAboveHole = resolveObjectSurfacePlacement({
      x: 4,
      z: -4,
      floor: upperFloor,
      template: CEILING_TEMPLATE,
      stairwellHoles: holes,
    });
    expect(ceilingAboveHole.valid).toBe(true);
  });

  it("covers full U-stair dimensions in stairwell hole footprint", () => {
    const uStair = {
      id: "st-u-1",
      shape: "stair-u" as const,
      x1: 0,
      z1: 0,
      x2: 0,
      z2: 1,
      points: [
        { x: 0, z: 0 },
        { x: 2.5, z: 0 },
        { x: 2.5, z: 1 },
        { x: 0, z: 1 },
      ],
      width: 1,
      elevationStart: 0,
      elevationEnd: 3,
    };

    // Flight 1 area
    expect(isPointInsideStairFootprint(1, 0, uStair)).toBe(true);
    // Landing area
    expect(isPointInsideStairFootprint(2.5, 0.5, uStair)).toBe(true);
    // Flight 2 area
    expect(isPointInsideStairFootprint(1, 1, uStair)).toBe(true);
    // Outside footprint
    expect(isPointInsideStairFootprint(1, 2, uStair)).toBe(false);
    expect(isPointInsideStairFootprint(3.5, 0.5, uStair)).toBe(false);
  });

  it("preserves manually edited object elevation when moving across floor, wall, and ceiling", () => {
    const floorSnap = resolveObjectSurfacePlacement({
      x: 2,
      z: 2,
      floor: SAMPLE_FLOOR,
      template: FLOOR_TEMPLATE,
    });
    expect(
      resolvePreservedObjectY(
        { y: 1.35 },
        FLOOR_TEMPLATE,
        SAMPLE_FLOOR,
        floorSnap,
      ),
    ).toBe(1.35);

    const wallSnap = resolveObjectSurfacePlacement({
      x: 1,
      z: 0.1,
      floor: SAMPLE_FLOOR,
      template: WALL_TEMPLATE,
    });
    expect(
      resolvePreservedObjectY(
        {
          y: 2.1,
          attachedTo: {
            kind: "wall",
            id: "w-1",
            offsetRatio: 0.3,
            side: 1,
          },
        },
        WALL_TEMPLATE,
        SAMPLE_FLOOR,
        wallSnap,
      ),
    ).toBe(2.1);

    const hybridTemplate: FloorplanObjectTemplate = {
      type: "SIGN",
      label: "Sign",
      mountSurface: "floor_or_wall",
      shape: "square",
    };
    // Unedited floor_or_wall transitions smoothly between wall and floor heights
    expect(
      resolvePreservedObjectY(
        {
          y: STANDARD_WALL_MOUNT_HEIGHT,
          attachedTo: {
            kind: "wall",
            id: "w-1",
            offsetRatio: 0.3,
            side: 1,
          },
        },
        hybridTemplate,
        SAMPLE_FLOOR,
        floorSnap,
      ),
    ).toBe(0);
    // Edited floor_or_wall keeps its custom elevation even when moved
    expect(
      resolvePreservedObjectY(
        { y: 0.75 },
        hybridTemplate,
        SAMPLE_FLOOR,
        wallSnap,
      ),
    ).toBe(0.75);
  });

  it("preserves manually edited object rotation and elevation together on move", () => {
    const floorSnap = resolveObjectSurfacePlacement({
      x: 3,
      z: 3,
      floor: SAMPLE_FLOOR,
      template: FLOOR_TEMPLATE,
    });
    const movedFloor = resolvePreservedObjectMove(
      { y: 0.65, rotationY: -Math.PI / 2 },
      FLOOR_TEMPLATE,
      SAMPLE_FLOOR,
      floorSnap,
    );
    expect(movedFloor.y).toBe(0.65);
    expect(movedFloor.rotationY).toBeCloseTo(-Math.PI / 2, 5);

    const wallSnap = resolveObjectSurfacePlacement({
      x: 1,
      z: 0.1,
      floor: SAMPLE_FLOOR,
      template: WALL_TEMPLATE,
    });
    const movedWall = resolvePreservedObjectMove(
      {
        y: 1.9,
        rotationY: Math.PI / 4,
        attachedTo: { kind: "wall", id: "w-other", offsetRatio: 0.5, side: 1 },
      },
      WALL_TEMPLATE,
      {
        ...SAMPLE_FLOOR,
        segments: [
          ...SAMPLE_FLOOR.segments,
          { id: "w-other", kind: "wall", x1: 0, z1: -4, x2: 0, z2: 4 },
        ],
      },
      wallSnap,
    );
    expect(movedWall.y).toBe(1.9);
    expect(movedWall.rotationY).toBeCloseTo(Math.PI / 4, 5);
  });
});
