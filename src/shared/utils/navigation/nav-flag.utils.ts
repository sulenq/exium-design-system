// src/shared/utils/navigation/nav-flag.utils.ts

import type { NavItem, NavItemFlag } from "@/shared/types/nav.type";
import { isDevModeEnabled } from "@/shared/utils/env/env.utils";

const BLOCKED_FLAG_LABELS = new Set(["P1", "P2"]);

/**
 * Returns true when a nav/service item carries a P1/P2 flag and dev mode is disabled.
 */
export function isNavFlagBlocked(flag?: NavItemFlag): boolean {
  if (!flag || isDevModeEnabled()) return false;
  return BLOCKED_FLAG_LABELS.has(flag.label);
}

/**
 * Marks P1/P2 nav items as disabled when dev mode is false so they stay visible
 * but cannot be clicked, expanded, searched, or navigated to.
 */
export function applyDevModeNavFlags<TNavs extends Record<string, NavItem>>(
  navs: TNavs,
): Record<string, NavItem> {
  const result: Record<string, NavItem> = {};
  for (const [key, item] of Object.entries(navs)) {
    const blocked = isNavFlagBlocked(item.flag);
    result[key] = blocked ? { ...item, disabled: true } : item;
  }
  return result;
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

/**
 * Returns the blocked NavItem matching `pathname` when dev mode is false,
 * or `null` if navigation is allowed.
 */
export function getBlockedNavItem(
  navs: Record<string, NavItem>,
  pathname: string,
): NavItem | null {
  if (isDevModeEnabled()) return null;

  const target = normalizePathname(pathname);
  const entries = Object.values(navs).filter((item) => Boolean(item.pathname));

  const exactMatches = entries.filter(
    (item) => normalizePathname(item.pathname!) === target,
  );
  if (exactMatches.length > 0) {
    return exactMatches.find((item) => isNavFlagBlocked(item.flag)) ?? null;
  }

  const prefixMatches = entries
    .filter((item) => {
      const base = normalizePathname(item.pathname!);
      return base !== "/" && target.startsWith(`${base}/`);
    })
    .sort(
      (a, b) =>
        normalizePathname(b.pathname!).length -
        normalizePathname(a.pathname!).length,
    );

  if (prefixMatches.length === 0) return null;

  const longestLength = normalizePathname(prefixMatches[0].pathname!).length;
  const bestMatches = prefixMatches.filter(
    (item) => normalizePathname(item.pathname!).length === longestLength,
  );

  return bestMatches.find((item) => isNavFlagBlocked(item.flag)) ?? null;
}

