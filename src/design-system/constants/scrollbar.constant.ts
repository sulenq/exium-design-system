// src/design-system/constants/scrollbar.constant.ts

import type { SystemStyleObject } from "@chakra-ui/react";

// Minimal auto-hide scrollbar: transparent at rest, reveals on pointer hover or focus.
export const MINIMAL_SCROLLBAR_CSS: SystemStyleObject = {
  "--scrollbar-thumb": "transparent",
  "--scrollbar-track": "transparent",
  scrollbarWidth: "thin",
  scrollbarColor: "var(--scrollbar-thumb) var(--scrollbar-track)",
  "&:hover, &:focus-within": {
    "--scrollbar-thumb": "var(--chakra-colors-an3)",
  },
  "@supports not (scrollbar-color: auto)": {
    scrollbarWidth: "auto",
    "&::-webkit-scrollbar": {
      width: "6px",
      height: "6px",
    },
    "&::-webkit-scrollbar-corner": {
      background: "transparent",
    },
    "&::-webkit-scrollbar-track": {
      background: "transparent",
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "var(--scrollbar-thumb)",
      borderRadius: "9999px",
      transition: "background-color 200ms ease",
    },
    "&::-webkit-scrollbar-thumb:hover": {
      backgroundColor: "var(--chakra-colors-an4)",
    },
  },
};

