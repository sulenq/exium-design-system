import {
  createDefaultStair,
  getStairWorldBounds,
  resizeStairThickness,
  translateStair,
} from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import { describe, expect, it } from "vitest";

const isOnHalfGrid = (val: number): boolean => {
  const snapped = Math.round(val * 2) / 2;
  return Math.abs(val - snapped) < 1e-6;
};

describe("floorplan.stair-3d.utils", () => {
  it("snaps straight stair outer footprint edges onto 0.5m grid when width > 1", () => {
    const stair = {
      ...createDefaultStair("stair", 0, 0, 0, 3),
      width: 1.5,
    };

    const moved = translateStair(stair, 0.1, 0.25);
    const bounds = getStairWorldBounds(moved)!;

    expect(isOnHalfGrid(bounds.minX)).toBe(true);
    expect(isOnHalfGrid(bounds.maxX)).toBe(true);
    expect(isOnHalfGrid(bounds.minZ)).toBe(true);
    expect(isOnHalfGrid(bounds.maxZ)).toBe(true);
  });

  it("snaps straight stair nearest outer edge flush onto 0.5m grid for non-0.5 width (1.2m)", () => {
    const stair = {
      ...createDefaultStair("stair", 0, 0, 0, 3),
      width: 1.2,
    };

    const moved = translateStair(stair, 0, 0.1);
    const bounds = getStairWorldBounds(moved)!;

    expect(isOnHalfGrid(bounds.minZ) || isOnHalfGrid(bounds.maxZ)).toBe(true);
  });

  it("snaps L-stair outer footprint onto 0.5m grid after increasing thickness", () => {
    const base = createDefaultStair("stair-l", 0, 0, 0, 3);
    const thick = resizeStairThickness(base, 1.5);
    const moved = translateStair(thick, 0.25, 0.25);
    const bounds = getStairWorldBounds(moved)!;

    expect(isOnHalfGrid(bounds.minX) || isOnHalfGrid(bounds.maxX)).toBe(true);
    expect(isOnHalfGrid(bounds.minZ) || isOnHalfGrid(bounds.maxZ)).toBe(true);
  });

  it("snaps U-stair outer footprint onto 0.5m grid after increasing thickness", () => {
    const base = createDefaultStair("stair-u", 0, 0, 0, 3);
    const thick = resizeStairThickness(base, 1.5);
    const moved = translateStair(thick, 0.25, 0.25);
    const bounds = getStairWorldBounds(moved)!;

    expect(isOnHalfGrid(bounds.minX) || isOnHalfGrid(bounds.maxX)).toBe(true);
    expect(isOnHalfGrid(bounds.minZ) || isOnHalfGrid(bounds.maxZ)).toBe(true);
  });

  it("places and moves stairs freely when disableSnap is true", () => {
    const stair = createDefaultStair("stair", 0.37, 0.62, 0, 3, true);
    expect(stair.x1).toBeCloseTo(0.37, 3);
    expect(stair.z1).toBeCloseTo(0.62, 3);

    const moved = translateStair(stair, 0.13, 0.11, true);
    expect(moved.x1).toBeCloseTo(0.5, 3);
    expect(moved.z1).toBeCloseTo(0.73, 3);
  });
});
