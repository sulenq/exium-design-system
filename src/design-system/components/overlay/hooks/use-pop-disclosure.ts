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

// Module-level tracking for overlays opened through open() in this session
const openedByApp = new Set<string>();
// Per-key guard to prevent duplicate rapid closing of the same key
const keysCurrentlyClosing = new Set<string>();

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

  // Local state for instant open/close; URL stays synced for deep-linking & browser back
  const [localOverlayKey, setLocalOverlayKey] = useState<string | undefined>(
    activeOverlayKey,
  );
  const [prevUrlOverlayKey, setPrevUrlOverlayKey] = useState<
    string | undefined
  >(activeOverlayKey);

  if (prevUrlOverlayKey !== activeOverlayKey) {
    setPrevUrlOverlayKey(activeOverlayKey);
    setLocalOverlayKey(activeOverlayKey);
  }

  const isOpen = useMemo(() => {
    if (typeof localOverlayKey !== "string") return false;

    return (
      localOverlayKey === modalKey || localOverlayKey.startsWith(`${modalKey}.`)
    );
  }, [modalKey, localOverlayKey]);

  // Item 4: Manage body scroll/pointer cleanup safely per-instance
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

  // Clear keysCurrentlyClosing on activeOverlayKey change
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

      openedByApp.add(targetKey);
      setLocalOverlayKey(targetKey);

      startTransition(() => {
        navigate({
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
    },
    [navigate],
  );

  const close = useCallback(() => {
    const currentKey = modalKeyRef.current;
    if (keysCurrentlyClosing.has(currentKey)) {
      return;
    }

    keysCurrentlyClosing.add(currentKey);

    const d = depthRef.current;
    const effectiveDepth = d && d > 1 ? d : 1;

    // Check if every key being closed is tracked in openedByApp
    // If activeOverlayKey matches currentKey or is a child of currentKey
    const targetKey = activeOverlayKey;
    const isTargetOpenedByApp =
      typeof targetKey === "string" && openedByApp.has(targetKey);

    // Compute the next overlay key immediately for instant local close
    let nextOverlayKey: string | undefined;
    if (typeof targetKey === "string") {
      if (targetKey.startsWith(`${currentKey}.`)) {
        nextOverlayKey = undefined;
      } else if (currentKey.includes(".")) {
        const lastDot = currentKey.lastIndexOf(".");
        nextOverlayKey = currentKey.substring(0, lastDot);
      } else {
        nextOverlayKey = undefined;
      }
    }
    setLocalOverlayKey(nextOverlayKey);

    if (isTargetOpenedByApp) {
      if (typeof targetKey === "string") {
        openedByApp.delete(targetKey);
      }
      if (effectiveDepth > 1) {
        window.history.go(-effectiveDepth);
      } else {
        window.history.back();
      }
      return;
    }

    // Otherwise (deep link, refresh, direct URL, or not opened via open()):
    // Navigate with overlay param removed (or reduced to parent key if nested)
    if (typeof activeOverlayKey === "string") {
      openedByApp.delete(activeOverlayKey);
    }

    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (old) => {
        const next = { ...old };
        if (nextOverlayKey) {
          next[OVERLAY_SEARCH_PARAM_KEY] = nextOverlayKey;
        } else {
          delete (next as Record<string, unknown>)[OVERLAY_SEARCH_PARAM_KEY];
        }
        delete (next as Record<string, unknown>).activeModalKey;
        for (const key of clearSearchKeysRef.current ?? []) {
          delete (next as Record<string, unknown>)[key];
        }
        return next;
      },
    }).finally(() => {
      keysCurrentlyClosing.delete(currentKey);
    });
  }, [activeOverlayKey, navigate]);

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
