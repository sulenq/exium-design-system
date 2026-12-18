// src/design-system/components/shell/common-app-shell/common-app-shell.test.tsx

import { CommonAppShell } from "@/design-system/components/shell/common-app-shell/common-app-shell";
import { renderWithSystem } from "@/test/render";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ children, ...rest }: { children?: React.ReactNode }) => (
      <a {...rest}>{children}</a>
    ),
    useLocation: () => ({ pathname: "/" }),
    useNavigate: () => vi.fn(),
    useSearch: () => undefined,
    Outlet: () => null,
  };
});

function setViewportWidth(width: number) {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  });
  window.dispatchEvent(new Event("resize"));
}

afterEach(() => {
  setViewportWidth(1024);
});

describe("CommonAppShell", () => {
  it("renders shell children on desktop", () => {
    setViewportWidth(1280);
    renderWithSystem(
      <QueryClientProvider client={new QueryClient()}>
        <CommonAppShell>
          <p>{"isi halaman"}</p>
        </CommonAppShell>
      </QueryClientProvider>,
    );

    expect(screen.getByText("isi halaman")).toBeInTheDocument();
  });

  it("renders shell children on mobile", () => {
    setViewportWidth(375);
    renderWithSystem(
      <QueryClientProvider client={new QueryClient()}>
        <CommonAppShell>
          <p>{"isi halaman"}</p>
        </CommonAppShell>
      </QueryClientProvider>,
    );

    expect(screen.getByText("isi halaman")).toBeInTheDocument();
  });
});
