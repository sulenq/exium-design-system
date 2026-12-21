// src/design-system/components/overlay/hooks/use-pop-disclosure.ts

import type {
  UsePopDisclosureOptions,
  UsePopDisclosureReturn,
} from "@/design-system/components/overlay/modal/modal.type";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const OVERLAY_SEARCH_PARAM_KEY = "overlay";

// Defer URL mutations until enter/exit animations finish so router re-renders
// never compete with CSS/WAAPI animation frames.
const URL_SYNC_DELAY_OPEN_MS = 260;
const URL_SYNC_DELAY_CLOSE_MS = 190;

// Module-level tracking for overlays opened through open() in this session
const openedByApp = new Set<string>();
// Tracks open() calls whose URL push timer has not fired yet
const scheduledOpenTimers = new Map<string, number>();
// Per-key guard to prevent duplicate rapid closing of the same key
const keysCurrentlyClosing = new Set<string>();
// Shared close sync timer so rapid back-to-back calls replace cleanly
let pendingCloseTimer: number | null = null;

function cancelPendingOpenTimer(key: string) {
  const timerId = scheduledOpenTimers.get(key);
  if (timerId !== undefined) {
    window.clearTimeout(timerId);
    scheduledOpenTimers.delete(key);
  }
}

function cancelPendingCloseTimer() {
  if (pendingCloseTimer !== null) {
    window.clearTimeout(pendingCloseTimer);
    pendingCloseTimer = null;
  }
}

export function usePopDisclosure(
  options: UsePopDisclosureOptions,
): UsePopDisclosureReturn {
  // Options
  const { modalKey, depth, clearSearchKeys } = options;

  // Refs — stable references so callbacks have zero unstable dependencies
  const modalKeyRef = useRef(modalKey);
  const depthRef = useRef(depth);
  const clearSearchKeysRef = useRef(clearSearchKeys);

  useEffect(() => {
    modalKeyRef.current = modalKey;
    depthRef.current = depth;
    clearSearchKeysRef.current = clearSearchKeys;
  }, [modalKey, depth, clearSearchKeys]);

  // Select only overlay (with activeModalKey fallback for legacy links)
  const activeOverlayKey = useSearch({
    strict: false,
    select: (s) => {
      const state = s as Record<string, unknown> | undefined;
      return (state?.overlay ?? state?.activeModalKey) as string | undefined;
    },
  });

  const navigate = useNavigate();

  // Local state drives instant open/close animations; URL stays synced after animations settle
  const [localOverlayKey, setLocalOverlayKey] = useState<string | undefined>(
    activeOverlayKey,
  );
  const [prevUrlOverlayKey, setPrevUrlOverlayKey] = useState<
    string | undefined
  >(activeOverlayKey);

  // Track the active URL key in a ref for deferred callbacks without stale closures
  const activeOverlayKeyRef = useRef(activeOverlayKey);
  useEffect(() => {
    activeOverlayKeyRef.current = activeOverlayKey;
  }, [activeOverlayKey]);

  // Sync URL -> local state during render when URL changes externally (deep-link, popstate back/forward)
  if (prevUrlOverlayKey !== activeOverlayKey) {
    setPrevUrlOverlayKey(activeOverlayKey);
    const hasPendingForSelf =
      scheduledOpenTimers.has(modalKey) ||
      keysCurrentlyClosing.has(modalKey) ||
      pendingCloseTimer !== null;
    if (!hasPendingForSelf) {
      setLocalOverlayKey(activeOverlayKey);
    } else if (activeOverlayKey === undefined && !scheduledOpenTimers.has(modalKey)) {
      setLocalOverlayKey(undefined);
    }
  }

  const isOpen = useMemo(() => {
    if (typeof localOverlayKey !== "string") return false;

    return (
      localOverlayKey === modalKey || localOverlayKey.startsWith(`${modalKey}.`)
    );
  }, [modalKey, localOverlayKey]);

  // Manage body scroll/pointer cleanup safely per-instance
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      document.body.style.overflow = "";
      document.body.style.pointerEvents = "";
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current) {
        document.body.style.overflow = "";
        document.body.style.pointerEvents = "";
      }
    };
  }, []);

  // Clear closing guard once URL actually catches up
  useEffect(() => {
    keysCurrentlyClosing.clear();
  }, [activeOverlayKey]);

  // Helper function to check if any specific key is currently active
  const isKeyOpen = useCallback(
    (checkKey: string): boolean => {
      if (typeof localOverlayKey !== "string") return false;
      return (
        localOverlayKey === checkKey || localOverlayKey.startsWith(`${checkKey}.`)
      );
    },
    [localOverlayKey],
  );

  const open = useCallback(
    (subKey?: string) => {
      const targetKey = subKey
        ? `${modalKeyRef.current}.${subKey}`
        : modalKeyRef.current;

      // Cancel any queued close or duplicate open timer for smooth rapid toggling
      cancelPendingCloseTimer();
      cancelPendingOpenTimer(targetKey);
      keysCurrentlyClosing.delete(modalKeyRef.current);

      // Update local state immediately so the open animation starts on the very next frame
      setLocalOverlayKey(targetKey);

      const timerId = window.setTimeout(() => {
        scheduledOpenTimers.delete(targetKey);
        openedByApp.add(targetKey);

        // Skip redundant push if URL already matches (e.g. deep-link)
        if (activeOverlayKeyRef.current === targetKey) {
          return;
        }

        startTransition(() => {
          void navigate({
            to: ".",
            resetScroll: false,
            search: (old) => {
              const next = { ...old, [OVERLAY_SEARCH_PARAM_KEY]: targetKey };
              delete (next as Record<string, unknown>).activeModalKey;
              for (const key of clearSearchKeysRef.current ?? []) {
                delete (next as Record<string, unknown>)[key];
              }
              return next;
            },
          });
        });
      }, URL_SYNC_DELAY_OPEN_MS);

      scheduledOpenTimers.set(targetKey, timerId);
    },
    [navigate],
  );

  const close = useCallback(() => {
    const currentKey = modalKeyRef.current;
    if (keysCurrentlyClosing.has(currentKey)) {
      return;
    }

    keysCurrentlyClosing.add(currentKey);

    // Determine effective current key (prefer local state when close races open)
    const effectiveCurrentUrlKey = activeOverlayKeyRef.current;
    const isScheduledOnly =
      scheduledOpenTimers.has(currentKey) &&
      effectiveCurrentUrlKey !== currentKey;

    // Compute the next overlay key immediately for instant local exit animation
    const baseKey = effectiveCurrentUrlKey ?? localOverlayKey;
    let nextOverlayKey: string | undefined;
    if (typeof baseKey === "string") {
      if (baseKey.startsWith(`${currentKey}.`)) {
        nextOverlayKey = undefined;
      } else if (currentKey.includes(".")) {
        const lastDot = currentKey.lastIndexOf(".");
        nextOverlayKey = currentKey.substring(0, lastDot);
      } else {
        nextOverlayKey = undefined;
      }
    }

    setLocalOverlayKey(nextOverlayKey);

    // If open() never finished pushing to history yet, just cancel it without calling history.back()
    if (isScheduledOnly) {
      cancelPendingOpenTimer(currentKey);
      openedByApp.delete(currentKey);
      keysCurrentlyClosing.delete(currentKey);
      return;
    }

    // Also cancel any pending child open timers under this key
    for (const [scheduledKey] of scheduledOpenTimers) {
      if (
        scheduledKey === currentKey ||
        scheduledKey.startsWith(`${currentKey}.`)
      ) {
        cancelPendingOpenTimer(scheduledKey);
      }
    }

    const d = depthRef.current;
    const effectiveDepth = d && d > 1 ? d : 1;
    const clearKeys = clearSearchKeysRef.current;

    cancelPendingCloseTimer();
    pendingCloseTimer = window.setTimeout(() => {
      pendingCloseTimer = null;

      const latestUrlKey = activeOverlayKeyRef.current;
      const isTargetOpenedByApp =
        typeof latestUrlKey === "string" && openedByApp.has(latestUrlKey);

      if (isTargetOpenedByApp) {
        openedByApp.delete(latestUrlKey);
        keysCurrentlyClosing.delete(currentKey);
        if (effectiveDepth > 1) {
          window.history.go(-effectiveDepth);
        } else {
          window.history.back();
        }
        return;
      }

      // If URL already matches target (e.g. user pressed browser Back during exit animation), stop here
      if (latestUrlKey === nextOverlayKey) {
        keysCurrentlyClosing.delete(currentKey);
        return;
      }

      if (typeof latestUrlKey === "string") {
        openedByApp.delete(latestUrlKey);
      }

      startTransition(() => {
        void navigate({
          to: ".",
          replace: true,
          resetScroll: false,
          search: (old) => {
            const next = { ...old };
            if (nextOverlayKey) {
              next[OVERLAY_SEARCH_PARAM_KEY] = nextOverlayKey;
            } else {
              delete (next as Record<string, unknown>)[
                OVERLAY_SEARCH_PARAM_KEY
              ];
            }
            delete (next as Record<string, unknown>).activeModalKey;
            for (const key of clearKeys ?? []) {
              delete (next as Record<string, unknown>)[key];
            }
            return next;
          },
        }).finally(() => {
          keysCurrentlyClosing.delete(currentKey);
        });
      });
    }, URL_SYNC_DELAY_CLOSE_MS);
  }, [localOverlayKey, navigate]);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
      return;
    }
    open();
  }, [isOpen, close, open]);

  return {
    modalKey,
    isOpen,
    activeKey: localOverlayKey,
    open,
    toggle,
    close,
    isKeyOpen,
    depth,
  };
}

// Deprecated alias for backwards compatibility
export const usePopModal = usePopDisclosure;
