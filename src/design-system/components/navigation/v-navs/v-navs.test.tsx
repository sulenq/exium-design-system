// src/design-system/components/navigation/v-navs/v-navs.test.tsx

import { VNavs } from "@/design-system/components/navigation/v-navs/v-navs";
import type { NavGroup, NavItem } from "@/shared/types/nav.type";
import { renderWithSystem } from "@/test/render";
import { FolderIcon, ListIcon } from "@phosphor-icons/react";
import { act, fireEvent, screen } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

beforeAll(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const NAVS: Record<string, NavItem> = {
  master: {
    title: "Master Data",
    pathname: "/",
    icon: FolderIcon,
  },
  master_users: {
    title: "Users",
    pathname: "/",
    icon: ListIcon,
  },
  master_roles: {
    title: "Roles",
    pathname: "/",
    icon: ListIcon,
  },
};

const GROUPS: NavGroup[] = [
  {
    items: [
      {
        key: "master",
        children: [{ key: "master_users" }, { key: "master_roles" }],
      },
    ],
  },
];

describe("VNavs in rail mode", () => {
  it("anchors the children Menu to the rail trigger button and triggers onNavClick", async () => {
    const onNavClick = vi.fn();
    renderWithSystem(
      <VNavs
        groups={GROUPS}
        navs={NAVS}
        expanded={false}
        onNavClick={onNavClick}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Master Data" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger.id).not.toBe("");

    const rectSpy = vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      x: 12,
      y: 120,
      top: 120,
      left: 12,
      right: 52,
      bottom: 160,
      width: 40,
      height: 40,
      toJSON: () => ({}),
    });

    fireEvent.click(trigger);

    const usersItem = await screen.findByRole("menuitem", { name: "Users" });
    expect(usersItem).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
    });

    // Ensure Zag/Floating UI resolved the DOM trigger element via its shared ID
    expect(rectSpy).toHaveBeenCalled();

    fireEvent.click(usersItem);
    expect(onNavClick).toHaveBeenCalledWith("master_users");
  });
});
