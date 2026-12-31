// src/design-system/components/overlay/hooks/use-context-panel-disclosure.ts

import type {
  UseContextPanelDisclosureOptions,
  UseContextPanelDisclosureReturn,
} from "@/design-system/components/overlay/hooks/types/context-panel-disclosure.type";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef } from "react";

export const CONTEXT_PANEL_SEARCH_PARAM_KEY = "panel";

// Module-level tracker for panel keys pushed within the current browser session
// so back() can safely use native history.back() instead of leaving the app.
const pushedByApp = new Set<string>();

function getParentKey(key: string): string | undefined {
  const lastDot = key.lastIndexOf(".");
  return lastDot > 0 ? key.substring(0, lastDot) : undefined;
}

export function useContextPanelDisclosure(
  options: UseContextPanelDisclosureOptions,
): UseContextPanelDisclosureReturn {
  // Options
  const { panelKey, clearSearchKeys } = options;

  // Hooks
  const navigate = useNavigate();
  const router = useRouter();

  // Select only panel values matching this panelKey so unrelated panels never trigger re-renders
  const activePanelKey = useSearch({
    strict: false,
    select: (s) => {
      const state = s as Record<string, unknown> | undefined;
      const key = state?.[CONTEXT_PANEL_SEARCH_PARAM_KEY];
      if (typeof key !== "string") return undefined;
      return key === panelKey || key.startsWith(`${panelKey}.`)
        ? key
        : undefined;
    },
  });

  // Refs — stable references so navigation callbacks keep stable identity
  const panelKeyRef = useRef(panelKey);
  const activePanelKeyRef = useRef(activePanelKey);
  const clearSearchKeysRef = useRef(clearSearchKeys);

  useEffect(() => {
    panelKeyRef.current = panelKey;
    activePanelKeyRef.current = activePanelKey;
    clearSearchKeysRef.current = clearSearchKeys;
  }, [panelKey, activePanelKey, clearSearchKeys]);

  // Derived Values — pure SSOT from URL search param
  const isOpen = typeof activePanelKey === "string";

  const segments = useMemo<string[]>(() => {
    if (!activePanelKey || activePanelKey === panelKey) return [];
    const prefix = `${panelKey}.`;
    if (!activePanelKey.startsWith(prefix)) return [];
    return activePanelKey.slice(prefix.length).split(".").filter(Boolean);
  }, [activePanelKey, panelKey]);

  const isKeyOpen = useCallback(
    (checkKey: string): boolean => {
      if (typeof activePanelKey !== "string") return false;
      return (
        activePanelKey === checkKey || activePanelKey.startsWith(`${checkKey}.`)
      );
    },
    [activePanelKey],
  );

  // Handlers
  const updatePanelParam = useCallback(
    (nextKey: string | undefined, replace: boolean) => {
      void navigate({
        to: ".",
        replace,
        resetScroll: false,
        search: (old) => {
          const next = { ...old } as Record<string, unknown>;
          if (nextKey) {
            next[CONTEXT_PANEL_SEARCH_PARAM_KEY] = nextKey;
          } else {
            delete next[CONTEXT_PANEL_SEARCH_PARAM_KEY];
          }
          for (const key of clearSearchKeysRef.current ?? []) {
            delete next[key];
          }
          return next;
        },
      });
    },
    [navigate],
  );

  const open = useCallback(
    (subKey?: string) => {
      const rootKey = panelKeyRef.current;
      const targetKey = subKey ? `${rootKey}.${subKey}` : rootKey;
      const wasOpen = typeof activePanelKeyRef.current === "string";

      if (wasOpen && activePanelKeyRef.current) {
        pushedByApp.delete(activePanelKeyRef.current);
      }
      pushedByApp.add(targetKey);
      // Push when opening from closed; replace when switching root record while already open
      updatePanelParam(targetKey, wasOpen);
    },
    [updatePanelParam],
  );

  const push = useCallback(
    (subKey: string) => {
      const currentKey = activePanelKeyRef.current ?? panelKeyRef.current;
      const targetKey = `${currentKey}.${subKey}`;
      pushedByApp.add(targetKey);
      updatePanelParam(targetKey, false);
    },
    [updatePanelParam],
  );

  const replaceSibling = useCallback(
    (subKey: string) => {
      const currentKey = activePanelKeyRef.current;
      if (!currentKey) {
        open(subKey);
        return;
      }
      const parentKey = getParentKey(currentKey);
      const targetKey = parentKey ? `${parentKey}.${subKey}` : subKey;
      pushedByApp.delete(currentKey);
      pushedByApp.add(targetKey);
      updatePanelParam(targetKey, true);
    },
    [open, updatePanelParam],
  );

  const back = useCallback(() => {
    const currentKey = activePanelKeyRef.current;
    if (!currentKey) return;

    const rootKey = panelKeyRef.current;
    const isAtRoot =
      currentKey === rootKey || getParentKey(currentKey) === rootKey;
    const parentKey = isAtRoot ? undefined : getParentKey(currentKey);

    if (pushedByApp.has(currentKey)) {
      pushedByApp.delete(currentKey);
      if (router?.history) router.history.back();
      else window.history.back();
      return;
    }

    // Deep-link / refresh fallback: replace directly to parent (or remove ?panel)
    updatePanelParam(parentKey, true);
  }, [router, updatePanelParam]);

  const close = useCallback(() => {
    const currentKey = activePanelKeyRef.current;
    if (currentKey) {
      pushedByApp.delete(currentKey);
    }
    updatePanelParam(undefined, true);
  }, [updatePanelParam]);

  const toggle = useCallback(
    (subKey?: string) => {
      if (typeof activePanelKeyRef.current === "string") {
        close();
        return;
      }
      open(subKey);
    },
    [close, open],
  );

  return {
    panelKey,
    activeKey: activePanelKey,
    segments,
    isOpen,
    open,
    push,
    replaceSibling,
    back,
    close,
    toggle,
    isKeyOpen,
  };
}
