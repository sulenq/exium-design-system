// src/design-system/components/overlay/hooks/use-context-panel-disclosure.test.ts

import {
  CONTEXT_PANEL_SEARCH_PARAM_KEY,
  useContextPanelDisclosure,
} from "@/design-system/components/overlay/hooks/use-context-panel-disclosure";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let mockSearch: Record<string, unknown> = {};
const mockHistoryBack = vi.fn();
const mockNavigate = vi.fn(
  (opts: {
    replace?: boolean;
    search: (old: Record<string, unknown>) => Record<string, unknown>;
  }) => {
    mockSearch = opts.search(mockSearch);
    return Promise.resolve();
  },
);

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
  useRouter: () => ({ history: { back: mockHistoryBack } }),
  useSearch: (opts?: { select?: (s: Record<string, unknown>) => unknown }) =>
    opts?.select ? opts.select(mockSearch) : mockSearch,
}));

describe("useContextPanelDisclosure", () => {
  beforeEach(() => {
    mockSearch = {};
    mockNavigate.mockClear();
    mockHistoryBack.mockClear();
  });

  it("pushes when opening from closed and replaces when switching root while open", () => {
    const { result, rerender } = renderHook(() =>
      useContextPanelDisclosure({ panelKey: "employee" }),
    );

    expect(result.current.isOpen).toBe(false);
    expect(result.current.segments).toEqual([]);

    act(() => {
      result.current.open("EMP-001");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({ replace: false, resetScroll: false }),
    );
    expect(mockSearch[CONTEXT_PANEL_SEARCH_PARAM_KEY]).toBe("employee.EMP-001");

    rerender();
    expect(result.current.isOpen).toBe(true);
    expect(result.current.segments).toEqual(["EMP-001"]);

    act(() => {
      result.current.open("EMP-002");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({ replace: true, resetScroll: false }),
    );
    expect(mockSearch[CONTEXT_PANEL_SEARCH_PARAM_KEY]).toBe("employee.EMP-002");
  });

  it("pushes nested dot segments and replaces siblings cleanly", () => {
    mockSearch = { [CONTEXT_PANEL_SEARCH_PARAM_KEY]: "employee.EMP-002" };
    const { result, rerender } = renderHook(() =>
      useContextPanelDisclosure({ panelKey: "employee" }),
    );

    act(() => {
      result.current.push("profile");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({ replace: false }),
    );
    expect(mockSearch[CONTEXT_PANEL_SEARCH_PARAM_KEY]).toBe(
      "employee.EMP-002.profile",
    );

    rerender();
    expect(result.current.segments).toEqual(["EMP-002", "profile"]);

    act(() => {
      result.current.replaceSibling("payroll");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({ replace: true }),
    );
    expect(mockSearch[CONTEXT_PANEL_SEARCH_PARAM_KEY]).toBe(
      "employee.EMP-002.payroll",
    );
  });

  it("uses native history.back when pushed in session and replace fallback on deep-link", () => {
    mockSearch = {
      [CONTEXT_PANEL_SEARCH_PARAM_KEY]: "employee.EMP-999.documents",
      overlay: "confirm-delete-999",
    };
    const { result, rerender } = renderHook(() =>
      useContextPanelDisclosure({ panelKey: "employee" }),
    );

    // Deep-linked: back() replaces to parent without leaving app or touching ?overlay
    act(() => {
      result.current.back();
    });

    expect(mockHistoryBack).not.toHaveBeenCalled();
    expect(mockSearch[CONTEXT_PANEL_SEARCH_PARAM_KEY]).toBe("employee.EMP-999");
    expect(mockSearch.overlay).toBe("confirm-delete-999");

    rerender();
    // Push a nested view inside session, then back() uses history.back()
    act(() => {
      result.current.push("licenses");
    });
    rerender();
    act(() => {
      result.current.back();
    });

    expect(mockHistoryBack).toHaveBeenCalledTimes(1);
  });

  it("removes only the panel param on close while preserving overlay param", () => {
    mockSearch = {
      [CONTEXT_PANEL_SEARCH_PARAM_KEY]: "employee.EMP-001.profile",
      overlay: "edit-modal",
    };
    const { result } = renderHook(() =>
      useContextPanelDisclosure({ panelKey: "employee" }),
    );

    act(() => {
      result.current.close();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      expect.objectContaining({ replace: true }),
    );
    expect(mockSearch[CONTEXT_PANEL_SEARCH_PARAM_KEY]).toBeUndefined();
    expect(mockSearch.overlay).toBe("edit-modal");
  });
});
