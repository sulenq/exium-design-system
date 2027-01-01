// src/design-system/components/overlay/hooks/use-pop-disclosure.ts

import { ModalContext } from "@/design-system/components/overlay/modal/modal";
import type {
  UsePopDisclosureOptions,
  UsePopDisclosureReturn,
} from "@/design-system/components/overlay/modal/modal.type";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { useCallback, useContext, useEffect, useMemo, useRef } from "react";

export const OVERLAY_SEARCH_PARAM_KEY = "overlay";

// Module-level tracking for overlays opened through open() in this session
const openedByApp = new Set<string>();
// Per-key guard to prevent duplicate rapid closing of the same key
const keysCurrentlyClosing = new Set<string>();

export function usePopDisclosure(
  options: UsePopDisclosureOptions,
): UsePopDisclosureReturn {
  // Options
  const { modalKey: rawModalKey, depth, clearSearchKeys } = options;

  // Contexts — auto-prefix modalKey when rendered inside a parent Modal.Root
  const parentModal = useContext(ModalContext);
  const parentModalKey = parentModal?.modalKey;
  const modalKey = useMemo(() => {
    if (!rawModalKey || !parentModalKey) return rawModalKey;
    if (rawModalKey === parentModalKey) return rawModalKey;
    if (rawModalKey.includes(".")) return rawModalKey;
    return `${parentModalKey}.${rawModalKey}`;
  }, [rawModalKey, parentModalKey]);

  // Refs — stable references so callbacks have zero unstable dependencies
  const modalKeyRef = useRef(modalKey);
  const depthRef = useRef(depth);
  const clearSearchKeysRef = useRef(clearSearchKeys);

  useEffect(() => {
    modalKeyRef.current = modalKey;
    depthRef.current = depth;
    clearSearchKeysRef.current = clearSearchKeys;
  }, [modalKey, depth, clearSearchKeys]);

  // Select only overlay matching this modalKey (with activeModalKey fallback for legacy links)
  // so unrelated overlays never trigger re-renders in other usePopDisclosure consumers.
  const activeOverlayKey = useSearch({
    strict: false,
    select: (s) => {
      const state = s as Record<string, unknown> | undefined;
      const key = (state?.overlay ?? state?.activeModalKey) as
        string | undefined;
      if (typeof key !== "string") return undefined;
      return key === modalKey || key.startsWith(`${modalKey}.`)
        ? key
        : undefined;
    },
  });

  const activeOverlayKeyRef = useRef(activeOverlayKey);
  useEffect(() => {
    activeOverlayKeyRef.current = activeOverlayKey;
  }, [activeOverlayKey]);

  const navigate = useNavigate();
  const router = useRouter();

  // Pure single source of truth from URL
  const isOpen = useMemo(() => {
    if (typeof activeOverlayKey !== "string") return false;

    return (
      activeOverlayKey === modalKey ||
      activeOverlayKey.startsWith(`${modalKey}.`)
    );
  }, [modalKey, activeOverlayKey]);

  // Item 4: Manage body scroll/pointer cleanup safely per-instance
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      openedByApp.delete(modalKey);
      document.body.style.overflow = "";
      document.body.style.pointerEvents = "";
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, modalKey]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current) {
        openedByApp.delete(modalKey);
        document.body.style.overflow = "";
        document.body.style.pointerEvents = "";
      }
    };
  }, [modalKey]);

  // Clear keysCurrentlyClosing on activeOverlayKey change
  useEffect(() => {
    keysCurrentlyClosing.clear();
  }, [activeOverlayKey]);

  // Helper function to check if any specific key is currently active
  const isKeyOpen = useCallback(
    (checkKey: string): boolean => {
      if (typeof activeOverlayKey !== "string") return false;
      return (
        activeOverlayKey === checkKey ||
        activeOverlayKey.startsWith(`${checkKey}.`)
      );
    },
    [activeOverlayKey],
  );

  const open = useCallback(
    (subKey?: string) => {
      const targetKey = subKey
        ? `${modalKeyRef.current}.${subKey}`
        : modalKeyRef.current;

      openedByApp.add(targetKey);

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
    const targetKey = activeOverlayKeyRef.current;
    const isTargetOpenedByApp =
      typeof targetKey === "string" && openedByApp.has(targetKey);

    if (isTargetOpenedByApp) {
      if (typeof targetKey === "string") {
        openedByApp.delete(targetKey);
      }
      if (effectiveDepth > 1) {
        if (router?.history) router.history.go(-effectiveDepth);
        else window.history.go(-effectiveDepth);
      } else {
        if (router?.history) router.history.back();
        else window.history.back();
      }
      return;
    }

    // Otherwise (deep link, refresh, direct URL, or not opened via open()):
    // Navigate with overlay param removed (or reduced to parent key if nested)
    let nextOverlayKey: string | undefined;
    if (typeof targetKey === "string") {
      openedByApp.delete(targetKey);
      if (targetKey.startsWith(`${currentKey}.`)) {
        // We are closing currentKey while active is a child, or currentKey itself is being closed
        nextOverlayKey = undefined;
      } else if (currentKey.includes(".")) {
        // currentKey is a child (e.g. parent.child)
        const lastDot = currentKey.lastIndexOf(".");
        nextOverlayKey = currentKey.substring(0, lastDot);
      } else {
        nextOverlayKey = undefined;
      }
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
  }, [navigate, router]);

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
    activeKey: activeOverlayKey,
    open,
    toggle,
    close,
    isKeyOpen,
    depth,
  };
}

// Deprecated alias for backwards compatibility
export const usePopModal = usePopDisclosure;
