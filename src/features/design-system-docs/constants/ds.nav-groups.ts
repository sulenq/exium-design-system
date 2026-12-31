// src/features/design-system-docs/constants/ds.nav-groups.ts

import type { DsNavKey } from "@/features/design-system-docs/types/ds-docs-navs.type";
import type { NavGroup } from "@/shared/types/nav.type";

export const DS_NAV_GROUPS_LIST: NavGroup<DsNavKey>[] = [
  {
    title: "Getting Started",
    items: [
      {
        key: "overview",
      },
    ],
  },
  {
    title: "Foundation",
    items: [
      {
        key: "cat_design_tokens",
        children: [
          { key: "colors" },
          { key: "dark_mode" },
          { key: "design_tokens" },
          { key: "iconography" },
          { key: "principles" },
          { key: "theming" },
          { key: "typography_foundation" },
        ],
      },
      {
        key: "cat_spatial_layout",
        children: [
          { key: "breakpoints_layout" },
          { key: "elevation_shadows" },
          { key: "radius_borders" },
          { key: "spacing_sizing" },
          { key: "z_index" },
        ],
      },
      {
        key: "cat_standards",
        children: [
          { key: "accessibility" },
          { key: "internationalization" },
          { key: "motion" },
        ],
      },
    ],
  },
  {
    title: "Components",
    items: [
      {
        key: "cat_branding",
        children: [{ key: "brand_watermark" }, { key: "logo" }],
      },
      {
        key: "cat_buttons",
        children: [
          { key: "back_button" },
          { key: "button" },
          { key: "button_group" },
          { key: "clipboard" },
          { key: "close_button" },
          { key: "header_close_button" },
          { key: "color_mode" },
        ],
      },
      {
        key: "cat_chart",
        children: [
          { key: "area_chart" },
          { key: "bar_chart" },
          { key: "bar_list" },
          { key: "chart_tooltip" },
          { key: "donut_chart" },
          { key: "line_chart" },
          { key: "pie_chart" },
          { key: "radar_chart" },
          { key: "scatter_chart" },
          { key: "sparkline" },
        ],
      },
      {
        key: "cat_data_display",
        children: [
          { key: "countdown" },
          { key: "data_table" },
          { key: "file_item" },
          { key: "masked_text" },
          { key: "stat_grid" },
          { key: "timeline" },
          { key: "schedule_calendar" },
        ],
      },
      {
        key: "cat_disclosure",
        children: [
          { key: "accordion" },
          { key: "carousel" },
          { key: "collapsible" },
          { key: "steps" },
          { key: "tabs" },
          { key: "hierarchy_view" },
        ],
      },
      {
        key: "cat_feedback",
        children: [
          { key: "alert" },
          { key: "confirmation_trigger" },
          { key: "emoji" },
          { key: "empty_state" },
          { key: "focus_alert" },
          { key: "indicator" },
          { key: "loader" },
          { key: "offline_alert" },
          { key: "progress" },
          { key: "skeleton" },
          { key: "toast" },
          { key: "top_bar_loader" },
        ],
      },
      {
        key: "cat_floorplan",
        children: [{ key: "floorplan_builder" }, { key: "floorplan_viewer" }],
      },
      {
        key: "cat_icons",
        children: [{ key: "app_icon" }],
      },
      {
        key: "cat_inputs",
        children: [
          { key: "checkbox" },
          { key: "currency_input" },
          { key: "date_input" },
          { key: "date_picker" },
          { key: "field" },
          { key: "fieldset" },
          { key: "file_input" },
          { key: "focus_select" },
          { key: "focus_search" },
          { key: "formula_builder" },
          { key: "formula_lookup_table_editor" },
          { key: "input" },
          { key: "number_input" },
          { key: "password_input" },
          { key: "phone_input" },
          { key: "pin_input" },
          { key: "radio_card" },
          { key: "radio_input" },
          { key: "search_input" },
          { key: "segment_group" },
          { key: "select" },
          { key: "slider" },
          { key: "string_array_input" },
          { key: "signature_pad" },
          { key: "star_rating" },
          { key: "switch" },
          { key: "textarea" },
          { key: "time_input" },
          { key: "unit_input" },
          { key: "version_input" },
        ],
      },
      {
        key: "cat_layout",
        children: [
          { key: "action_header_scroll_container" },
          { key: "aspect_ratio" },
          { key: "box" },
          { key: "center" },
          { key: "label_container" },
          { key: "constrained_container" },
          { key: "container" },
          { key: "float" },
          { key: "group" },
          { key: "flex_box" },
          { key: "masked_container" },
          { key: "page_container" },
          { key: "scroll_container" },
          { key: "separator" },
          { key: "grid" },
          { key: "splitter" },
        ],
      },
      {
        key: "cat_map",
        children: [
          { key: "map" },
          { key: "map_draw_controls" },
          { key: "map_feature_info_panel" },
        ],
      },
      {
        key: "cat_media",
        children: [
          { key: "avatar" },
          { key: "camera_capture" },
          { key: "code_scanner" },
          { key: "image" },
          { key: "image_viewer" },
          { key: "video_player" },
          { key: "video_viewer" },
          { key: "qr_code" },
        ],
      },
      {
        key: "cat_navigation",
        children: [
          { key: "breadcrumb" },
          { key: "h_navs" },
          { key: "link" },
          { key: "nav" },
          { key: "sidebar" },
          { key: "snackbar" },
          { key: "v_navs" },
        ],
      },
      {
        key: "cat_overlay",
        children: [
          { key: "action_bar" },
          { key: "cursor_tooltip" },
          { key: "dialog" },
          { key: "drawer" },
          { key: "menu" },
          { key: "modal" },
          { key: "overlay_with_navs" },
          { key: "popover" },
          { key: "toggle_tip" },
          { key: "tooltip" },
        ],
      },
      {
        key: "cat_shell",
        children: [
          { key: "app_nav_title" },
          { key: "common_app_shell" },
          { key: "common_app_shell_2" },
          { key: "context_panel" },
          { key: "gis_app_shell" },
          { key: "header_container" },
        ],
      },
      {
        key: "cat_typography",
        children: [
          { key: "badge" },
          { key: "count_badge" },
          { key: "heading" },
          { key: "kbd" },
          { key: "list" },
          { key: "typography" },
          { key: "rich_text_editor" },
          { key: "url" },
        ],
      },
      {
        key: "cat_utilities",
        children: [
          { key: "utilities" },
          { key: "download_trigger" },
          { key: "format_number" },
          { key: "print_layout" },
        ],
      },
    ],
  },
  {
    title: "Hooks",
    items: [
      {
        key: "cat_viewport_dom_hooks",
        children: [
          { key: "use_click_outside" },
          { key: "use_is_small_viewport" },
          { key: "use_merged_refs" },
          { key: "use_ref_dimension" },
          { key: "use_viewport" },
        ],
      },
      {
        key: "cat_inputs_search_hooks",
        children: [
          { key: "use_debounced_value" },
          { key: "use_focus_search" },
          { key: "use_search_input" },
          { key: "use_search_param" },
        ],
      },
      {
        key: "cat_state_disclosure_hooks",
        children: [
          { key: "use_color_mode" },
          { key: "use_disclosure" },
          { key: "use_is_mounted" },
          { key: "use_locale" },
          { key: "use_persisted_state" },
          { key: "use_pop_disclosure" },
        ],
      },
    ],
  },
  {
    title: "Utils",
    items: [
      {
        key: "cat_core_utils",
        children: [
          { key: "a11y_helpers" },
          { key: "common_zod_schemas" },
          { key: "formatters" },
        ],
      },
    ],
  },
];
