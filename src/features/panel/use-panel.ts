// src/features/panel/use-panel.ts

import { panelKindSchema } from "@/features/panel/panel.schema";
import { usePanelStore } from "@/features/panel/panel.store";
import type {
  PanelDescriptor,
  UsePanelReturn,
} from "@/features/panel/types/panel.type";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";

export function usePanel(): UsePanelReturn {
  // Hooks
  const navigate = useNavigate();

  // Select only panel params so unrelated query params (e.g. ?overlay=) never trigger re-renders
  const panelParam = useSearch({
    strict: false,
    select: (s) =>
      (s as Record<string, unknown> | undefined)?.panel as string | undefined,
  });
  const panelIdParam = useSearch({
    strict: false,
    select: (s) =>
      (s as Record<string, unknown> | undefined)?.panelId as string | undefined,
  });

  // Stores
  const pendingTransition = usePanelStore((s) => s.pendingTransition);
  const setDirty = usePanelStore((s) => s.setDirty);
  const setPendingTransition = usePanelStore((s) => s.setPendingTransition);

  // Derived Values
  const active = useMemo<PanelDescriptor | null>(() => {
    const parsedKind = panelKindSchema.safeParse(panelParam);
    if (!parsedKind.success || !panelIdParam) {
      return null;
    }
    return { kind: parsedKind.data, id: panelIdParam };
  }, [panelParam, panelIdParam]);

  const applyOpen = useCallback(
    (descriptor: PanelDescriptor) => {
      void navigate({
        to: ".",
        resetScroll: false,
        search: (old) => ({
          ...old,
          panel: descriptor.kind,
          panelId: descriptor.id,
        }),
      });
    },
    [navigate],
  );

  const applyClose = useCallback(() => {
    void navigate({
      to: ".",
      resetScroll: false,
      search: (old) => {
        const next = { ...old } as Record<string, unknown>;
        delete next.panel;
        delete next.panelId;
        return next;
      },
    });
  }, [navigate]);

  // Handlers
  const open = useCallback(
    (descriptor: PanelDescriptor) => {
      if (
        active &&
        active.kind === descriptor.kind &&
        active.id === descriptor.id
      ) {
        return;
      }

      if (usePanelStore.getState().isDirty) {
        setPendingTransition({ type: "open", descriptor });
        return;
      }

      setDirty(false);
      applyOpen(descriptor);
    },
    [active, applyOpen, setDirty, setPendingTransition],
  );

  const close = useCallback(() => {
    if (!active) return;

    if (usePanelStore.getState().isDirty) {
      setPendingTransition({ type: "close" });
      return;
    }

    setDirty(false);
    applyClose();
  }, [active, applyClose, setDirty, setPendingTransition]);

  const confirmDiscard = useCallback(() => {
    const pending = usePanelStore.getState().pendingTransition;
    setDirty(false);
    setPendingTransition(null);
    if (!pending) return;
    if (pending.type === "close") {
      applyClose();
      return;
    }
    applyOpen(pending.descriptor);
  }, [applyClose, applyOpen, setDirty, setPendingTransition]);

  const cancelDiscard = useCallback(() => {
    setPendingTransition(null);
  }, [setPendingTransition]);

  return {
    active,
    isOpen: active !== null,
    open,
    close,
    confirmDiscard,
    cancelDiscard,
    hasPendingDiscard: pendingTransition !== null,
  };
}

