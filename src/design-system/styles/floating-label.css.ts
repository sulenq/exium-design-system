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

  // Textarea top gradient overlay fade-in when floated
  "& > [data-part='floating-textarea-gradient']": {
    opacity: 0,
    transition: "opacity 0.18s ease",
  },
  [floatedSelector("> [data-part='floating-textarea-gradient']")]: {
    opacity: 1,
  },

  // Resting state
  "& [data-part='floating-label']": {
    top: "4px",
    transformOrigin: "left top",
    transform: "translateY(10px) scale(1)",
    transition: "transform 0.18s ease, color 0.18s ease",
  },
  "&:has(textarea) [data-part='floating-label']": {
    top: "14px",
    transform: "translateY(0) scale(1)",
  },
  "& [data-part='floating-label-text']": {
    fontSize: "md",
  },

  // Floated state
  [floatedSelector("[data-part='floating-label']")]: {
    top: "6px",
    transform: "translateY(0px) scale(0.75)",
  },

  // Centralized floating input & trigger sizing/padding
  "& :is(input:not([type='hidden']), [data-part='trigger'], [data-part='floating-trigger'])":
    {
      height: "48px",
      paddingTop: "20px",
      paddingBottom: "6px",
    },

  // Placeholder visibility: hide placeholder when resting, show when focused or floated
  "& :is(input, textarea)::placeholder": {
    color: "transparent !important",
  },
  "& :is(input, textarea):focus::placeholder": {
    color: "var(--chakra-colors-fg-subtle, inherit) !important",
  },
};
