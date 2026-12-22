// src/shared/schemas/root.search-params-schema.ts

import { modalSchema } from "@/design-system/components/overlay/schemas/modal.schema";
import { panelSearchParamsSchema } from "@/features/panel/panel.schema";
import { settingsNavKeySchema } from "@/features/settings/schemas/setting-nav-key.schema";
import { z } from "zod";

export const globalSearchParamsSchema = z.object({
  overlay: modalSchema.optional(),
  activeModalKey: modalSchema.optional(), // Backwards compatibility fallback
  activeSettingNavKey: settingsNavKeySchema.optional(),
  ...panelSearchParamsSchema.shape,
});
