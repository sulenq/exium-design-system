// src/shared/utils/navigation/recent-nav.utils.ts

import type {
  RecentNavItem,
  RecordRecentNavInput,
} from "@/shared/types/recent-nav.type";
import { getStorage, setStorage } from "@/shared/utils/client/client.storage";

const RECENT_NAVS_STORAGE_KEY = "exium_recent_navs";
const MAX_RECENT_NAVS = 3;

export const getRecentNavs = (): RecentNavItem[] => {
  const raw = getStorage(RECENT_NAVS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
};

export const recordRecentNav = (item: RecordRecentNavInput): void => {
  if (!item.pathname || item.pathname.includes("/welcome")) return;
  if (!item.titleKey && !item.title) return;

  const current = getRecentNavs();
  const filtered = current.filter((nav) => nav.pathname !== item.pathname);
  const updated: RecentNavItem[] = [
    {
      pathname: item.pathname,
      titleKey: item.titleKey,
      title: item.title,
      visitedAt: Date.now(),
    },
    ...filtered,
  ].slice(0, MAX_RECENT_NAVS);

  setStorage(RECENT_NAVS_STORAGE_KEY, JSON.stringify(updated));
};

export const clearRecentNavs = (): void => {
  setStorage(RECENT_NAVS_STORAGE_KEY, JSON.stringify([]));
};
