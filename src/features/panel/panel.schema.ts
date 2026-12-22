// src/features/panel/panel.schema.ts

import { z } from "zod";

export const panelKindSchema = z.enum(["table", "order"]);

export const panelSearchParamsSchema = z.object({
  panel: panelKindSchema.optional(),
  panelId: z.string().min(1).optional(),
});

