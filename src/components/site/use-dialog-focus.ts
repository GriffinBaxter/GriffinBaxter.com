"use client";

import { useEffect, useRef, type RefObject } from "react";

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const nonInteractiveTags = new Set(["SCRIPT", "STYLE", "LINK", "TEMPLATE"]);

interface InertRecord {
  element: Element;
  wasInert: boolean;
}

function applyBackgroundInert(container: HTMLElement): () => void {
  const records: InertRecord[] = [];
  let current: Element | null = container;

  while (current !== document.body) {
    const parent: Element | null = current.parentElement;
    if (!parent) break;

    for (const sibling of parent.children) {
      if (
        sibling === current ||
        nonInteractiveTags.has(sibling.tagName) ||
        sibling.hasAttribute("data-modal-backdrop")
      ) {
        continue;
      }
      records.push({
        element: sibling,
        wasInert: sibling.hasAttribute("inert"),
      });
      sibling.setAttribute("inert", "");
    }

    current = parent;
  }

  return () => {
    for (let index = records.length - 1; index >= 0; index -= 1) {
      const record = records[index];
      if (record && !record.wasInert) {
        record.element.removeAttribute("inert");
      }
    }
  };
}

function isVisibleFocusable(element: HTMLElement): boolean {
  if (element.tabIndex < 0) return false;
  const style = window.getComputedStyle(element);
  return (
    element.getClientRects().length > 0 &&
    style.display !== "none" &&
    style.visibility !== "hidden"
  );
}

export function useDialogFocus<T extends HTMLElement, F extends HTMLElement>(
  open: boolean,
  containerRef: RefObject<T | null>,
  initialFocusRef: RefObject<F | null>,
) {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    if (!container) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const restoreBackground = applyBackgroundInert(container);

    const frame = window.requestAnimationFrame(() => {
      const initial = initialFocusRef.current;
      if (initial && isVisibleFocusable(initial)) {
        initial.focus();
      } else {
        container.focus();
      }
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const activeContainer = containerRef.current;
      if (!activeContainer) return;

      const focusables = Array.from(
        activeContainer.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter(isVisibleFocusable);

      if (focusables.length === 0) {
        event.preventDefault();
        activeContainer.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (!active || !activeContainer.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
        return;
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      const previous = previousFocusRef.current;
      restoreBackground();
      if (previous && document.contains(previous)) {
        previous.focus();
      }
    };
  }, [open, containerRef, initialFocusRef]);
}
