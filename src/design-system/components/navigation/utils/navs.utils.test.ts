// src/design-system/components/navigation/utils/navs.utils.test.ts

import { getActiveNavKeyFromGroups } from "@/design-system/components/navigation/utils/navs.utils";
import type { NavGroup, NavItem } from "@/shared/types/nav.type";
import { describe, expect, it } from "vitest";

const TEST_NAVS = {
  home: { title: "Home", pathname: "/app/home" },
  attendance: { title: "Attendance", pathname: "/app/attendance" },
  notifications: { title: "Notifications", pathname: "/app/notifications" },
  home_detail: { title: "Detail", pathname: "/app/home/detail" },
  home_items: { title: "Items", pathname: "/app/home/items" },
} satisfies Record<string, NavItem>;

const TEST_NAV_GROUPS: NavGroup<keyof typeof TEST_NAVS>[] = [
  {
    items: [{ key: "home" }, { key: "attendance" }, { key: "notifications" }],
  },
];

describe("getActiveNavKeyFromGroups", () => {
  it("highlights exact primary nav item for top-level routes", () => {
    expect(
      getActiveNavKeyFromGroups(TEST_NAVS, TEST_NAV_GROUPS, "/app/home"),
    ).toBe("home");
    expect(
      getActiveNavKeyFromGroups(TEST_NAVS, TEST_NAV_GROUPS, "/app/attendance"),
    ).toBe("attendance");
    expect(
      getActiveNavKeyFromGroups(
        TEST_NAVS,
        TEST_NAV_GROUPS,
        "/app/notifications",
      ),
    ).toBe("notifications");
  });

  it("keeps parent nav active for nested routes outside navGroups", () => {
    expect(
      getActiveNavKeyFromGroups(TEST_NAVS, TEST_NAV_GROUPS, "/app/home/detail"),
    ).toBe("home");
    expect(
      getActiveNavKeyFromGroups(TEST_NAVS, TEST_NAV_GROUPS, "/app/home/items"),
    ).toBe("home");
  });

  it("does not falsely match sibling prefixes", () => {
    expect(
      getActiveNavKeyFromGroups(TEST_NAVS, TEST_NAV_GROUPS, "/app/home-other"),
    ).not.toBe("home");
  });
});
