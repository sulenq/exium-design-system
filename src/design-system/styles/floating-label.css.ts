// src/design-system/components/input/floating-label/floating-label.css.ts

/**
 * Returns a space fallback for placeholder in floating variant if not provided.
 * Native `:placeholder-shown` requires a non-empty placeholder string to work.
 */
export function getFloatingPlaceholder(placeholder?: string): string {
  return placeholder || " ";
}

const FLOATED_CONTAINERS = [
  "&[data-floated='true']",
  "&:not([data-manual-float='true']):focus-within",
  "&:not([data-manual-float='true']):has(:is(input:not([type='hidden']), textarea):focus)",
  "&:not([data-manual-float='true']):has(:is(input:not([type='hidden']), textarea):not(:placeholder-shown))",
  "&:not([data-manual-float='true']):has(:is(input:not([type='hidden']), textarea):-webkit-autofill)",
];

const floatedSelector = (childSelector: string) =>
  FLOATED_CONTAINERS.map((parent) => `${parent} ${childSelector}`).join(", ");

export const floatingLabelWrapperCss = {
  // Ensure relative positioning
  position: "relative" as const,

  // Resting state
  "& [data-part='floating-label']": {
    top: "50%",
    transformOrigin: "left center",
    transform: "translateY(-50%) scale(1)",
    transition: "top 0.18s ease, transform 0.18s ease, color 0.18s ease",
  },
  "&:has(textarea) [data-part='floating-label']": {
    top: "12px",
    transform: "translateY(0) scale(1)",
  },
  "& [data-part='floating-label-content']": {
    bg: "transparent",
    transition: "background-color 0.18s ease",
  },
  "& [data-part='floating-label-text']": {
    fontSize: "md",
  },

  // Floated state (Google Material outlined border-cut style)
  [floatedSelector("[data-part='floating-label']")]: {
    top: "0px",
    transform: "translateY(-50%) scale(0.75)",
  },
  [floatedSelector("[data-part='floating-label-content']")]: {
    bg: "var(--floating-label-bg, {colors.bg.body})",
  },

  // Placeholder visibility: hide placeholder when resting, show when focused or floated
  "& :is(input, textarea)::placeholder": {
    color: "transparent !important",
  },
  "& :is(input, textarea):focus::placeholder": {
    color: "var(--chakra-colors-fg-subtle, inherit) !important",
  },
};
