// src/design-system/components/typography/utils/middle-clamp.test.tsx

import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { Url } from "@/design-system/components/typography/url/url";
import { splitMiddleClampText } from "@/design-system/components/typography/utils/middle-clamp.utils";
import { renderWithSystem } from "@/test/render";
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("splitMiddleClampText", () => {
  it("splits string keeping N trailing characters in tail", () => {
    expect(splitMiddleClampText("Laporan_Keuangan.pdf", 3)).toEqual({
      isMiddleClamped: true,
      head: "Laporan_Keuangan.",
      tail: "pdf",
    });
  });

  it("handles strings shorter than or equal to middleClamp", () => {
    expect(splitMiddleClampText("pdf", 3)).toEqual({
      isMiddleClamped: true,
      head: "",
      tail: "pdf",
    });
    expect(splitMiddleClampText("ab", 5)).toEqual({
      isMiddleClamped: true,
      head: "",
      tail: "ab",
    });
  });

  it("normalizes newlines and preserves unicode codepoints", () => {
    expect(splitMiddleClampText("Hello\nWorld🎉!", 2)).toEqual({
      isMiddleClamped: true,
      head: "Hello World",
      tail: "🎉!",
    });
  });

  it("disables middle clamping for invalid, zero, negative, or non-primitive values", () => {
    expect(splitMiddleClampText("test", undefined).isMiddleClamped).toBe(false);
    expect(splitMiddleClampText("test", 0).isMiddleClamped).toBe(false);
    expect(splitMiddleClampText("test", -3).isMiddleClamped).toBe(false);
    expect(splitMiddleClampText("test", Number.NaN).isMiddleClamped).toBe(
      false,
    );
    expect(splitMiddleClampText("", 3).isMiddleClamped).toBe(false);
    expect(splitMiddleClampText(<span>{"node"}</span>, 3).isMiddleClamped).toBe(
      false,
    );
  });
});

describe("Typography middleClamp prop", () => {
  it("renders P with truncatable head span and non-shrinking tail span", () => {
    renderWithSystem(
      <P middleClamp={3}>{"Laporan_Keuangan_2026_Final.pdf"}</P>,
    );

    const head = screen.getByText("Laporan_Keuangan_2026_Final.");
    const tail = screen.getByText("pdf");

    expect(head).toHaveStyle({
      overflow: "hidden",
      textOverflow: "ellipsis",
    });
    expect(tail).toHaveStyle({
      flexShrink: "0",
    });
    expect(head.parentElement).toHaveAttribute("data-state", "closed");
  });

  it("omits Tooltip wrapper when noTooltip is true on P", () => {
    renderWithSystem(
      <P middleClamp={3} noTooltip={true}>
        {"Laporan_Keuangan_2026_Final.pdf"}
      </P>,
    );

    const head = screen.getByText("Laporan_Keuangan_2026_Final.");
    expect(head.parentElement).not.toHaveAttribute("data-state");
  });

  it("renders Heading with middleClamp", () => {
    renderWithSystem(
      <Heading middleClamp={4}>{"Dokumen_Perencanaan_2026.docx"}</Heading>,
    );

    const head = screen.getByText("Dokumen_Perencanaan_2026.");
    const tail = screen.getByText("docx");

    expect(head).toHaveStyle({
      overflow: "hidden",
      textOverflow: "ellipsis",
    });
    expect(tail).toHaveStyle({
      flexShrink: "0",
    });
  });

  it("forwards middleClamp in Url", () => {
    renderWithSystem(
      <Url url={"https://ternaqin.com/q/7KX9M2QH"} middleClamp={8} />,
    );

    const head = screen.getByText("https://ternaqin.com/q/");
    const tail = screen.getByText("7KX9M2QH");

    expect(head).toHaveStyle({
      overflow: "hidden",
      textOverflow: "ellipsis",
    });
    expect(tail).toHaveStyle({
      flexShrink: "0",
    });
  });
});
