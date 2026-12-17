import type { FloorPlanData } from "@/design-system/components/floorplan/types/floorplan.type";
import { validateOpeningPlacement } from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import { resolveWallSnap } from "@/design-system/components/floorplan/utils/floorplan.structure-actions.utils";
import { describe, expect, it } from "vitest";

const WALL_15M: FloorPlanData = {
  id: "fl-1",
  name: "Lantai 1",
  level: 1,
  elevationY: 0,
  width: 10,
  depth: 10,
  segments: [{ id: "w-15", kind: "wall", x1: 0, z1: 0, x2: 1.5, z2: 0 }],
};

describe("floorplan.structure-actions.utils", () => {
  it("snaps a 1.0m door cleanly onto the center (0.75m) of a 1.5m wall", () => {
    const snap = resolveWallSnap(WALL_15M, 0.76, 0.05, 0.6, undefined, {
      openingWidth: 1.0,
    });

    expect(snap).not.toBeNull();
    expect(snap?.offsetRatio).toBe(0.5);
    expect(snap?.x).toBeCloseTo(0.75, 4);
  });

  it("snaps a 1.5m window cleanly onto the center (1.25m) of a 2.5m wall", () => {
    const floor: FloorPlanData = {
      ...WALL_15M,
      segments: [{ id: "w-25", kind: "wall", x1: 0, z1: 0, x2: 2.5, z2: 0 }],
    };

    const snap = resolveWallSnap(floor, 1.28, 0.02, 0.6, undefined, {
      openingWidth: 1.5,
    });

    expect(snap).not.toBeNull();
    expect(snap?.offsetRatio).toBe(0.5);
    expect(snap?.x).toBeCloseTo(1.25, 4);
  });

  it("snaps to the center of a T-junction sub-span (1.5m span inside 4m wall)", () => {
    const floor: FloorPlanData = {
      ...WALL_15M,
      segments: [
        { id: "w-main", kind: "wall", x1: 0, z1: 0, x2: 4, z2: 0 },
        { id: "w-part", kind: "wall", x1: 1.5, z1: 0, x2: 1.5, z2: 3 },
      ],
    };

    const snap = resolveWallSnap(floor, 0.74, 0, 0.6, undefined, {
      openingWidth: 1.0,
    });

    expect(snap).not.toBeNull();
    expect(snap?.x).toBeCloseTo(0.75, 4);
  });

  it("places freely along wall without grid/midpoint snap when disableSnap is true", () => {
    const floor: FloorPlanData = {
      ...WALL_15M,
      segments: [{ id: "w-4", kind: "wall", x1: 0, z1: 0, x2: 4, z2: 0 }],
    };

    const snap = resolveWallSnap(floor, 1.37, 0.1, 0.6, undefined, {
      openingWidth: 1.0,
      disableSnap: true,
    });

    expect(snap).not.toBeNull();
    expect(snap?.x).toBeCloseTo(1.37, 3);
    expect(snap?.z).toBe(0);
  });

  it("ignores the dragged opening itself when validateOpeningPlacement excludes its id", () => {
    const seg: FloorPlanData["segments"][number] = {
      id: "w-3",
      kind: "wall",
      x1: 0,
      z1: 0,
      x2: 3,
      z2: 0,
      openings: [{ id: "op-1", kind: "door", offsetRatio: 0.5, width: 1.0 }],
    };

    expect(validateOpeningPlacement(seg, 0.52, 1.0).valid).toBe(false);
    expect(validateOpeningPlacement(seg, 0.52, 1.0, "op-1").valid).toBe(true);
  });
});

