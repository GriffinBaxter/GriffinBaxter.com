"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from "react";

const SAFE_HOVER_DWELL_MS = 500;

interface SafeHoverState {
  anchor: { x: number; y: number };
  pendingSlug: string | null;
  pendingPoint: { x: number; y: number } | null;
  timer: number | null;
}

function cancelSafeHover(state: SafeHoverState | null) {
  if (state?.timer != null) window.clearTimeout(state.timer);
}

function getPreviewTargetRect(preview: HTMLElement): DOMRect {
  const stage = preview.querySelector<HTMLElement>(".site-preview__stage");
  return (stage ?? preview).getBoundingClientRect();
}

function pointInSafeTriangle(
  x: number,
  y: number,
  anchor: { x: number; y: number },
  target: DOMRect,
) {
  if (target.left <= anchor.x) return false;
  if (x < anchor.x || x > target.left) return false;
  const progress = (x - anchor.x) / (target.left - anchor.x);
  const top = anchor.y + (target.top - anchor.y) * progress;
  const bottom = anchor.y + (target.bottom - anchor.y) * progress;
  return y >= top && y <= bottom;
}

export function useSafeHoverPreview(
  selectedSlug: string | null,
  setSelectedSlug: (slug: string | null) => void,
) {
  const previewRef = useRef<HTMLElement>(null);
  const safeHoverRef = useRef<SafeHoverState | null>(null);

  const clearSafeHover = useCallback(() => {
    cancelSafeHover(safeHoverRef.current);
    safeHoverRef.current = null;
  }, []);

  const handleRowMouseEnter = useCallback(
    (slug: string, event: ReactMouseEvent<HTMLAnchorElement>) => {
      const current = safeHoverRef.current;
      const pointer = { x: event.clientX, y: event.clientY };
      if (slug === selectedSlug) {
        if (current) {
          cancelSafeHover(current);
          current.pendingSlug = null;
          current.pendingPoint = null;
          current.timer = null;
          current.anchor = pointer;
        } else {
          safeHoverRef.current = {
            anchor: pointer,
            pendingSlug: null,
            pendingPoint: null,
            timer: null,
          };
        }
        return;
      }

      const preview = previewRef.current;
      if (current && preview) {
        const target = getPreviewTargetRect(preview);
        if (pointInSafeTriangle(pointer.x, pointer.y, current.anchor, target)) {
          cancelSafeHover(current);
          current.pendingSlug = slug;
          current.pendingPoint = pointer;
          current.timer = window.setTimeout(() => {
            const state = safeHoverRef.current;
            if (!state || state.pendingSlug !== slug) return;
            state.timer = null;
            if (state.pendingPoint) state.anchor = state.pendingPoint;
            state.pendingSlug = null;
            state.pendingPoint = null;
            setSelectedSlug(slug);
          }, SAFE_HOVER_DWELL_MS);
          return;
        }
        cancelSafeHover(current);
      }

      safeHoverRef.current = {
        anchor: pointer,
        pendingSlug: null,
        pendingPoint: null,
        timer: null,
      };
      setSelectedSlug(slug);
    },
    [selectedSlug, setSelectedSlug],
  );

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        cancelSafeHover(safeHoverRef.current);
        safeHoverRef.current = null;
        return;
      }
      const overRow = (
        event.target instanceof Element ? event.target : null
      )?.closest<HTMLElement>(".site-row");
      if (overRow?.dataset.projectSlug === selectedSlug) {
        const state = safeHoverRef.current;
        if (state) {
          cancelSafeHover(state);
          state.pendingSlug = null;
          state.pendingPoint = null;
          state.timer = null;
          state.anchor = { x: event.clientX, y: event.clientY };
        } else {
          safeHoverRef.current = {
            anchor: { x: event.clientX, y: event.clientY },
            pendingSlug: null,
            pendingPoint: null,
            timer: null,
          };
        }
        return;
      }
      const state = safeHoverRef.current;
      if (!state) return;
      const preview = previewRef.current;
      if (!preview) return;
      const previewRect = preview.getBoundingClientRect();
      const overPreview =
        event.clientX >= previewRect.left &&
        event.clientX <= previewRect.right &&
        event.clientY >= previewRect.top &&
        event.clientY <= previewRect.bottom;
      if (overPreview) {
        cancelSafeHover(state);
        safeHoverRef.current = null;
        return;
      }
      const target = getPreviewTargetRect(preview);
      if (
        pointInSafeTriangle(event.clientX, event.clientY, state.anchor, target)
      ) {
        return;
      }

      cancelSafeHover(state);
      safeHoverRef.current = null;
      const targetRow = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>(".site-row");
      const slug = targetRow?.dataset.projectSlug ?? state.pendingSlug;
      if (slug && slug !== selectedSlug) {
        safeHoverRef.current = {
          anchor: { x: event.clientX, y: event.clientY },
          pendingSlug: null,
          pendingPoint: null,
          timer: null,
        };
        setSelectedSlug(slug);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [selectedSlug, setSelectedSlug]);

  useEffect(() => {
    return () => {
      cancelSafeHover(safeHoverRef.current);
      safeHoverRef.current = null;
    };
  }, []);

  return {
    previewRef,
    handleRowMouseEnter,
    clearSafeHover,
  };
}
