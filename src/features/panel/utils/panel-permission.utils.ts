// src/features/panel/utils/panel-permission.utils.ts

import type { Permission } from "@/features/panel/types/panel.type";
import { getUserSession } from "@/shared/utils/user/user-session.utils";

/**
 * Checks whether the current user session satisfies a required panel permission.
 * Omitting permission means the panel is accessible to all users.
 */
export function can(permission?: Permission): boolean {
  if (!permission) return true;
  const user = getUserSession();
  return user?.role === permission;
}

