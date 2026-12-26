"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { SiteSearchIndex } from "../../site-search";
import "./search.css";

let cachedIndex: SiteSearchIndex | null = null;
let pendingIndex: Promise<SiteSearchIndex> | null = null;

function loadSearchIndex(): Promise<SiteSearchIndex> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  pendingIndex ??= fetch("/search-index.json")
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Search index request failed: ${String(response.status)}`,
        );
      }
      const data = (await response.json()) as SiteSearchIndex;
      cachedIndex = data;
      return data;
    })
    .catch((error: unknown) => {
      pendingIndex = null;
      throw error;
    });
  return pendingIndex;
}

const SiteSearchDialog = dynamic(
  () => import("./search-dialog").then((module) => module.SiteSearchDialog),
  { ssr: false },
);

export function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  const [index, setIndex] = useState<SiteSearchIndex | null>(cachedIndex);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setRequested(true);
    if (index) return;
    setFailed(false);
    loadSearchIndex()
      .then((data) => {
        setIndex(data);
        setFailed(false);
      })
      .catch(() => {
        setFailed(true);
      });
  }, [index]);

  const openSearch = useCallback(() => {
    load();
    setOpen(true);
  }, [load]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "/") {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (
          open ||
          document.querySelector('[role="dialog"][aria-modal="true"]')
        ) {
          return;
        }
        const active = document.activeElement;
        const typing =
          active instanceof HTMLElement &&
          (active.matches("input, textarea, select") ||
            active.isContentEditable);
        if (!typing) {
          event.preventDefault();
          openSearch();
        }
      }
      if (event.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, openSearch]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="site-search-trigger"
        onClick={(event) => {
          event.currentTarget.focus();
          openSearch();
        }}
        onPointerEnter={load}
        onFocus={load}
        aria-label="Search projects"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="/"
      >
        <span className="site-search-trigger__label">Search</span> <kbd>/</kbd>
        <span className="site-search-trigger__icon" aria-hidden="true" />
      </button>

      {requested ? (
        <SiteSearchDialog
          open={open}
          onClose={() => {
            setOpen(false);
          }}
          index={index}
          failed={failed}
        />
      ) : null}
    </>
  );
}
