// src/shared/utils/navigation/nav-flag.utils.test.ts

import type { NavItem } from "@/shared/types/nav.type";
import {
  applyDevModeNavFlags,
  getBlockedNavItem,
  isNavFlagBlocked,
} from "@/shared/utils/navigation/nav-flag.utils";
import { afterEach, describe, expect, it, vi } from "vitest";

const SAMPLE_NAVS: Record<string, NavItem> = {
  home: { title: "Beranda", pathname: "/hr/dashboard" },
  reports: { title: "Laporan", pathname: "/hr/reports" },
  billing: {
    title: "Rekap Penagihan Klien",
    pathname: "/hr/reports/client-billing",
    flag: { label: "P1", colorPalette: "orange" },
  },
  training: {
    title: "Diklat",
    pathname: "/hr/training",
    flag: { label: "P2", colorPalette: "neutral" },
  },
  training_internal: {
    title: "Program Internal",
    pathname: "/hr/training/internal",
    flag: { label: "P2", colorPalette: "neutral" },
  },
  beta: {
    title: "Beta Feature",
    pathname: "/hr/beta",
    flag: { label: "New", colorPalette: "themeColorPalette" },
  },
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("nav-flag.utils", () => {
  it("blocks P1 and P2 items when dev mode is false", () => {
    vi.stubEnv("VITE_ENABLE_DEV_MODE", "false");

    expect(isNavFlagBlocked(SAMPLE_NAVS.home.flag)).toBe(false);
    expect(isNavFlagBlocked(SAMPLE_NAVS.billing.flag)).toBe(true);
    expect(isNavFlagBlocked(SAMPLE_NAVS.training.flag)).toBe(true);
    expect(isNavFlagBlocked(SAMPLE_NAVS.beta.flag)).toBe(false);

    const resolved = applyDevModeNavFlags(SAMPLE_NAVS);
    expect(resolved.home.disabled).toBeUndefined();
    expect(resolved.billing.disabled).toBe(true);
    expect(resolved.training.disabled).toBe(true);
    expect(resolved.beta.disabled).toBeUndefined();

    expect(getBlockedNavItem(SAMPLE_NAVS, "/hr/dashboard")).toBeNull();
    expect(getBlockedNavItem(SAMPLE_NAVS, "/hr/reports")).toBeNull();
    expect(
      getBlockedNavItem(SAMPLE_NAVS, "/hr/reports/client-billing")?.title,
    ).toBe("Rekap Penagihan Klien");
    expect(getBlockedNavItem(SAMPLE_NAVS, "/hr/training/internal")?.title).toBe(
      "Program Internal",
    );
  });

  it("allows P1 and P2 items when dev mode is true", () => {
    vi.stubEnv("VITE_ENABLE_DEV_MODE", "true");

    expect(isNavFlagBlocked(SAMPLE_NAVS.billing.flag)).toBe(false);
    expect(isNavFlagBlocked(SAMPLE_NAVS.training.flag)).toBe(false);

    const resolved = applyDevModeNavFlags(SAMPLE_NAVS);
    expect(resolved.billing.disabled).toBeUndefined();
    expect(resolved.training.disabled).toBeUndefined();
    expect(
      getBlockedNavItem(SAMPLE_NAVS, "/hr/reports/client-billing"),
    ).toBeNull();
  });
});

