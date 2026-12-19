"use client";

import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import Fuse from "fuse.js";
import { projectTypes } from "../../project-types";
import { parseSearch, type SiteSearchIndex } from "../../site-search";
import { SiteImage } from "./image";
import { useDialogFocus } from "./use-dialog-focus";

interface Props {
  open: boolean;
  onClose: () => void;
  index: SiteSearchIndex | null;
  failed: boolean;
}

export function SiteSearchDialog({ open, onClose, index, failed }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const parsed = useMemo(() => parseSearch(query), [query]);
  const activeType = parsed.typeSlug ?? type;

  useDialogFocus(open && index !== null, dialogRef, inputRef);

  const results = useMemo(() => {
    if (!index) return [];
    const recentSlugs = index.recentSlugs;
    let pool = index.projects;
    if (activeType !== "all") {
      pool = pool.filter((project) =>
        project.types.some((item) => item.slug === activeType),
      );
    }
    if (parsed.year) {
      pool = pool.filter((project) => project.year === parsed.year);
    }
    if (parsed.search) {
      const fuse = new Fuse(pool, {
        keys: [
          { name: "title", weight: 3 },
          { name: "summary", weight: 2 },
          { name: "context", weight: 1.4 },
          { name: "types.name", weight: 1.2 },
          { name: "tech.name", weight: 1 },
          { name: "year", weight: 0.7 },
          { name: "dateLabel", weight: 0.7 },
        ],
        threshold: 0.36,
        ignoreLocation: true,
      });
      pool = fuse.search(parsed.search).map((result) => result.item);
    }
    const recentRank = new Map(
      recentSlugs.map((slug, index) => [slug, index] as const),
    );
    return [...pool].sort((a, b) => {
      const aRank = recentRank.get(a.slug);
      const bRank = recentRank.get(b.slug);
      if (aRank !== undefined || bRank !== undefined) {
        if (aRank === undefined) return 1;
        if (bRank === undefined) return -1;
        return aRank - bRank;
      }
      return b.activity - a.activity;
    });
  }, [activeType, index, parsed.search, parsed.year]);

  if (!open) return null;

  return createPortal(
    <div
      className="site-search-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="site-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search the project archive"
      >
        <div className="site-search-top">
          <p className="site-search-kicker">Search the archive</p>
          <button type="button" className="site-search-close" onClick={onClose}>
            Close <kbd>Esc</kbd>
          </button>
        </div>

        {index ? (
          <Command
            className="site-search-command"
            shouldFilter={false}
            loop
            label="Search projects"
            onKeyDown={(event) => {
              if (event.key === "Escape") onClose();
            }}
          >
            <Command.Input
              ref={inputRef}
              value={query}
              onValueChange={setQuery}
              placeholder="Search projects, tech, or year"
              className="site-search-input"
            />

            <div className="site-search-filters" aria-label="Filter projects">
              <button
                type="button"
                aria-pressed={activeType === "all"}
                onClick={() => {
                  setType("all");
                  setQuery("");
                }}
              >
                All
              </button>
              {projectTypes.map((projectType) => (
                <button
                  key={projectType.slug}
                  type="button"
                  aria-pressed={activeType === projectType.slug}
                  onClick={() => {
                    setType(projectType.slug);
                    setQuery("");
                  }}
                >
                  {projectType.name}
                </button>
              ))}
            </div>

            <p className="site-search-answer" aria-live="polite">
              {results.length} {results.length === 1 ? "project" : "projects"}
              {parsed.year ? ` · ${parsed.year}` : ""}
            </p>

            <Command.List className="site-search-list">
              <Command.Empty className="site-search-empty">
                Nothing matched that. Try a type, a year, or a technology such
                as Godot.
              </Command.Empty>
              {results.map((project) => (
                <Command.Item
                  key={project.slug}
                  value={`${project.title} ${project.slug}`}
                  keywords={[
                    project.year,
                    project.dateLabel,
                    project.context,
                    ...project.types.map((item) => item.name),
                    ...project.tech.map((item) => item.name),
                  ]}
                  className="site-search-item"
                  onSelect={() => {
                    onClose();
                    router.push(`/projects/${project.slug}`);
                  }}
                >
                  <span className="site-search-item__image">
                    <SiteImage
                      id={project.featuredImage}
                      alt={project.title}
                      sizes="92px"
                      objectFit="contain"
                    />
                  </span>
                  <span className="site-search-item__body">
                    <span className="site-search-item__kicker">
                      {project.context} · {project.dateLabel}
                    </span>
                    <strong>{project.title}</strong>
                    <span>{project.summary}</span>
                  </span>
                  <span className="site-search-item__open" aria-hidden="true">
                    →
                  </span>
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        ) : (
          <p className="site-search-loading" role="status">
            {failed
              ? "Search could not load. Close and try again."
              : "Loading search…"}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
