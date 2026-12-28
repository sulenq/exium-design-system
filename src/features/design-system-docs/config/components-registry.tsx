// src/features/design-system-docs/config/components-registry.tsx

import { BRANDING_DOCS } from "@/features/design-system-docs/config/registry/branding.registry";
import { BUTTONS_DOCS } from "@/features/design-system-docs/config/registry/buttons.registry";
import { CHART_DOCS } from "@/features/design-system-docs/config/registry/chart.registry";
import { DATA_DISPLAY_DOCS } from "@/features/design-system-docs/config/registry/data-display.registry";
import { FLOORPLAN_DOCS } from "@/features/design-system-docs/config/registry/floorplan.registry";
import { FORMULA_BUILDER_DOCS } from "@/features/design-system-docs/config/registry/formula-builder.registry";
import { DISCLOSURE_DOCS } from "@/features/design-system-docs/config/registry/disclosure.registry";
import { FEEDBACK_DOCS } from "@/features/design-system-docs/config/registry/feedback.registry";
import { ICONS_DOCS } from "@/features/design-system-docs/config/registry/icons.registry";
import { INPUTS_DOCS } from "@/features/design-system-docs/config/registry/inputs.registry";
import { LAYOUT_DOCS } from "@/features/design-system-docs/config/registry/layout.registry";
import { MAP_DOCS } from "@/features/design-system-docs/config/registry/map.registry";
import { MEDIA_DOCS } from "@/features/design-system-docs/config/registry/media.registry";
import { NAVIGATION_DOCS } from "@/features/design-system-docs/config/registry/navigation.registry";
import { OVERLAY_DOCS } from "@/features/design-system-docs/config/registry/overlay.registry";
import { SHELL_DOCS } from "@/features/design-system-docs/config/registry/shell.registry";
import { TYPOGRAPHY_DOCS } from "@/features/design-system-docs/config/registry/typography.registry";
import { UTILITIES_DOCS } from "@/features/design-system-docs/config/registry/utilities.registry";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";

export const COMPONENTS_REGISTRY: Record<
  string,
  Record<string, ComponentDocSpec>
> = {
  branding: BRANDING_DOCS,
  buttons: BUTTONS_DOCS,
  chart: CHART_DOCS,
  data_display: DATA_DISPLAY_DOCS,
  floorplan: FLOORPLAN_DOCS,
  formula_builder: FORMULA_BUILDER_DOCS,
  disclosure: DISCLOSURE_DOCS,
  feedback: FEEDBACK_DOCS,
  icons: ICONS_DOCS,
  inputs: INPUTS_DOCS,
  layout: LAYOUT_DOCS,
  map: MAP_DOCS,
  media: MEDIA_DOCS,
  navigation: NAVIGATION_DOCS,
  overlay: OVERLAY_DOCS,
  shell: SHELL_DOCS,
  typography: TYPOGRAPHY_DOCS,
  utilities: UTILITIES_DOCS,
};
