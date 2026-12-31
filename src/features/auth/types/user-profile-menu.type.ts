// src/features/auth/types/user-profile-menu.type.ts

import type { ReactNode } from "react";

export type UserProfileSwitchAppConfig = {
  label: string;
  to: string;
};

export type UserProfileMenuTriggerProps = {
  children?: ReactNode;
  profilePath?: string;
  switchApp?: UserProfileSwitchAppConfig;
};
