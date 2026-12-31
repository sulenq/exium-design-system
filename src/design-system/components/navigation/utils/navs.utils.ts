// src/design-system/components/navigation/utils/navs.utils.ts

import type { NavGroup, NavItem, NavNode } from "@/shared/types/nav.type";

export function filterNavNodesByPermission<TNavKey extends string>(
  nodes: NavNode<TNavKey>[],
  navs: Record<TNavKey, NavItem>,
  hasPermission?: (permission?: string) => boolean,
): NavNode<TNavKey>[] {
  if (!hasPermission) return nodes;

  const result: NavNode<TNavKey>[] = [];
  for (const node of nodes) {
    const nav = navs[node.key];
    if (!nav) continue;
    if (nav.permission && !hasPermission(nav.permission)) continue;

    if (node.children && node.children.length > 0) {
      const filteredChildren = filterNavNodesByPermission(
        node.children,
        navs,
        hasPermission,
      );
      if (filteredChildren.length === 0) continue;
      result.push({ ...node, children: filteredChildren });
      continue;
    }

    result.push(node);
  }
  return result;
}

export function filterNavGroupsByPermission<TNavKey extends string>(
  groups: NavGroup<TNavKey>[],
  navs: Record<TNavKey, NavItem>,
  hasPermission?: (permission?: string) => boolean,
): NavGroup<TNavKey>[] {
  if (!hasPermission) return groups;

  return groups
    .map((group) => ({
      ...group,
      items: filterNavNodesByPermission(group.items, navs, hasPermission),
    }))
    .filter((group) => group.items.length > 0);
}

export function findActivePath<TNavKey extends string>(
  nodes: NavNode<TNavKey>[],
  activeKey: TNavKey | undefined,
): TNavKey[] | null {
  if (!activeKey) return null;

  for (const node of nodes) {
    if (node.key === activeKey) return [node.key];

    if (node.children) {
      const childPath = findActivePath(node.children, activeKey);
      if (childPath) return [node.key, ...childPath];
    }
  }

  return null;
}

export function getNavKeyFromPathname<TNavKey extends string>(
  navs: Record<TNavKey, NavItem>,
  pathname: string,
): TNavKey | undefined {
  const entries = Object.entries(navs) as [TNavKey, NavItem][];

  // Exact matches first, then longest prefix match
  const exactMatch = entries.find(
    ([, item]) => item.pathname === pathname && item.pathname !== undefined,
  );
  if (exactMatch) {
    // If multiple entries share the exact same pathname (e.g. parent container vs first child),
    // find all matching keys and prefer child/sub-nav over the parent container key
    const allExactMatches = entries.filter(
      ([, item]) => item.pathname === pathname,
    );
    if (allExactMatches.length > 1) {
      const childMatch = allExactMatches.find(([key]) => key !== "integration");
      if (childMatch) return childMatch[0];
    }
    return exactMatch[0];
  }

  const matches = entries
    .filter(([, item]) => {
      if (!item.pathname) return false;
      const base = item.pathname.endsWith("/")
        ? item.pathname.slice(0, -1)
        : item.pathname;
      if (!base) return pathname === "/";
      return pathname === base || pathname.startsWith(`${base}/`);
    })
    .sort(
      ([, a], [, b]) => (b.pathname?.length ?? 0) - (a.pathname?.length ?? 0),
    );

  return matches[0]?.[0];
}

function collectGroupNavKeys<TNavKey extends string>(
  nodes: NavNode<TNavKey>[],
  out: Set<TNavKey>,
): void {
  for (const node of nodes) {
    out.add(node.key);
    if (node.children?.length) {
      collectGroupNavKeys(node.children, out);
    }
  }
}

/**
 * Resolves the active nav key constrained to keys actually rendered in `navGroups`.
 * When a route matches a hidden/secondary nav entry (e.g. `/ess/home/shift-swap` opened
 * from the Home grid), falls back to the longest matching ancestor nav in `navGroups`
 * (e.g. `/ess/home` -> `ess_home`) so the parent tab stays highlighted.
 */
export function getActiveNavKeyFromGroups<TNavKey extends string>(
  navs: Record<TNavKey, NavItem>,
  navGroups: NavGroup<TNavKey>[],
  pathname: string,
): TNavKey | undefined {
  const groupKeys = new Set<TNavKey>();
  for (const group of navGroups) {
    collectGroupNavKeys(group.items, groupKeys);
  }

  const directKey = getNavKeyFromPathname(navs, pathname);
  if (directKey && groupKeys.has(directKey)) {
    return directKey;
  }

  const entries = Object.entries(navs) as [TNavKey, NavItem][];
  const ancestorMatch = entries
    .filter(([key, item]) => {
      if (!groupKeys.has(key) || !item.pathname) return false;
      const base = item.pathname.endsWith("/")
        ? item.pathname.slice(0, -1)
        : item.pathname;
      return pathname === base || pathname.startsWith(`${base}/`);
    })
    .sort(
      ([, a], [, b]) => (b.pathname?.length ?? 0) - (a.pathname?.length ?? 0),
    );

  return ancestorMatch[0]?.[0] ?? directKey;
}
