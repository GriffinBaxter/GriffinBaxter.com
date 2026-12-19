"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  ViewTransition,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ProjectType } from "../../models";
import type { SiteProject } from "../../site-data";
import type { SiteProfile } from "../../site-profile";
import { siteAccentFor } from "../../site-accents";
import { SiteBadge } from "./badge";
import { SiteFilterButton } from "./filter-button";
import { SiteDisplayTitle } from "./display-title";
import { SiteImage } from "./image";
import { SiteMarquee } from "./home-marquee";
import { SitePreview, SitePreviewSizer } from "./home-preview";
import { PROJECT_MORPH_SHARE } from "./transitions";
import { useSafeHoverPreview } from "./use-safe-hover";

interface Props {
  profile: SiteProfile;
  projects: SiteProject[];
  types: ProjectType[];
}

export function SiteHome({ profile, projects, types }: Props) {
  const [type, setType] = useState("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    projects[0]?.slug ?? null,
  );
  const [mobileOpenSlug, setMobileOpenSlug] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLAnchorElement>());
  const reduceMotion = useReducedMotion();
  const { previewRef, handleRowMouseEnter, clearSafeHover } =
    useSafeHoverPreview(selectedSlug, setSelectedSlug);

  const filtered =
    type === "all"
      ? projects
      : projects.filter((project) =>
          project.types.some((item) => item.slug === type),
        );

  const selected =
    filtered.find((project) => project.slug === selectedSlug) ??
    filtered[0] ??
    null;

  const accent = selected ? siteAccentFor(projects, selected.slug) : "#c8ff00";

  const selectType = (nextType: string) => {
    clearSafeHover();
    const nextFiltered =
      nextType === "all"
        ? projects
        : projects.filter((project) =>
            project.types.some((item) => item.slug === nextType),
          );
    setType(nextType);
    const nextSlug = nextFiltered[0]?.slug ?? null;
    setSelectedSlug((current) =>
      current && nextFiltered.some((project) => project.slug === current)
        ? current
        : nextSlug,
    );
    setMobileOpenSlug((current) =>
      current && nextFiltered.some((project) => project.slug === current)
        ? current
        : null,
    );
  };

  const toggleMobileProject = (slug: string, item: HTMLElement | null) => {
    const opening = mobileOpenSlug !== slug;
    setMobileOpenSlug(opening ? slug : null);
    setSelectedSlug(slug);
    if (opening && item) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          item.scrollIntoView({
            block: "nearest",
            behavior: reduceMotion ? "auto" : "smooth",
          });
        });
      });
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (document.querySelector('[role="dialog"]')) return;
      const target = event.target;
      const element = target instanceof HTMLElement ? target : null;
      if (
        element &&
        (element.closest("input, textarea, select") ||
          element.isContentEditable)
      ) {
        return;
      }

      const visible =
        type === "all"
          ? projects
          : projects.filter((project) =>
              project.types.some((item) => item.slug === type),
            );
      if (visible.length === 0) return;

      const current =
        visible.find((project) => project.slug === selectedSlug) ?? visible[0];
      if (!current) return;

      event.preventDefault();
      const index = visible.findIndex(
        (project) => project.slug === current.slug,
      );
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const next =
        visible[(index + direction + visible.length) % visible.length];
      if (!next) return;

      clearSafeHover();
      setSelectedSlug(next.slug);
      setMobileOpenSlug(next.slug);
      rowRefs.current.get(next.slug)?.scrollIntoView({
        block: "nearest",
        behavior: reduceMotion ? "auto" : "smooth",
      });
      document
        .querySelector<HTMLElement>(
          `.site-mobile-item[data-project-slug="${next.slug}"]`,
        )
        ?.scrollIntoView({
          block: "nearest",
          behavior: reduceMotion ? "auto" : "smooth",
        });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [clearSafeHover, projects, reduceMotion, selectedSlug, type]);

  return (
    <main id="main-content" className="site-main">
      <div className="site-stage">
        <div className="site-list-panel">
          <header className="site-intro">
            <p className="site-kicker">
              {type === "all"
                ? `${String(projects.length)} projects`
                : `Filtered / ${String(filtered.length)} of ${String(projects.length)} projects`}
            </p>
            <h1>
              Project
              <br />
              index.
            </h1>
            <p className="site-intro__helper">
              {profile.intro}{" "}
              <Link href="/about" className="site-intro__link">
                More about me <span aria-hidden="true">→</span>
              </Link>
            </p>
          </header>

          <div
            className="site-filters"
            role="group"
            aria-label="Filter projects"
          >
            <SiteFilterButton
              pressed={type === "all"}
              layoutId="home-filter-indicator"
              onClick={() => {
                selectType("all");
              }}
            >
              All
            </SiteFilterButton>
            {types.map((projectType) => (
              <SiteFilterButton
                key={projectType.slug}
                pressed={type === projectType.slug}
                layoutId="home-filter-indicator"
                onClick={() => {
                  selectType(projectType.slug);
                }}
              >
                {projectType.name}
              </SiteFilterButton>
            ))}
          </div>

          <div className="site-list">
            {filtered.map((project) => {
              const active = selected?.slug === project.slug;
              return (
                <Link
                  key={project.slug}
                  ref={(node) => {
                    if (node) rowRefs.current.set(project.slug, node);
                    else rowRefs.current.delete(project.slug);
                  }}
                  href={`/projects/${project.slug}`}
                  data-project-slug={project.slug}
                  className={`site-row ${active ? "is-active" : ""}`}
                  style={
                    {
                      "--site-accent": siteAccentFor(projects, project.slug),
                    } as CSSProperties
                  }
                  onMouseEnter={(event) => {
                    handleRowMouseEnter(project.slug, event);
                  }}
                  onFocus={() => {
                    clearSafeHover();
                    setSelectedSlug(project.slug);
                  }}
                >
                  {active ? (
                    <motion.span
                      layoutId="home-row-active"
                      className="site-row__highlight"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              type: "spring",
                              stiffness: 360,
                              damping: 34,
                              mass: 0.8,
                            }
                      }
                    />
                  ) : null}
                  <ViewTransition
                    name={`project-${project.slug}-title`}
                    share={PROJECT_MORPH_SHARE}
                    default="none"
                  >
                    <SiteDisplayTitle
                      className="site-row__title"
                      text={project.title}
                    />
                  </ViewTransition>
                  <span className="site-row__meta">
                    <span className="site-row__type">{project.context}</span>
                    <span className="site-row__status">
                      {project.badge ? (
                        <SiteBadge badge={project.badge} />
                      ) : null}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="site-mobile-list">
            {filtered.map((project) => {
              const open = mobileOpenSlug === project.slug;
              const accent = siteAccentFor(projects, project.slug);
              const panelId = `site-mobile-panel-${project.slug}`;
              return (
                <article
                  key={project.slug}
                  data-project-slug={project.slug}
                  className={`site-mobile-item${open ? " is-open" : ""}`}
                  style={{ "--site-accent": accent } as CSSProperties}
                >
                  <button
                    type="button"
                    className="site-mobile-row"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={(event) => {
                      toggleMobileProject(
                        project.slug,
                        event.currentTarget.closest<HTMLElement>(
                          ".site-mobile-item",
                        ),
                      );
                    }}
                  >
                    <SiteDisplayTitle
                      className="site-mobile-row__title"
                      text={project.title}
                    />
                    <span className="site-mobile-row__side">
                      {project.badge ? (
                        <SiteBadge badge={project.badge} />
                      ) : null}
                      <span className="site-mobile-toggle" aria-hidden="true" />
                    </span>
                    <span className="site-mobile-row__context">
                      {project.context}
                    </span>
                  </button>
                  <div
                    id={panelId}
                    className="site-mobile-panel"
                    hidden={!open}
                  >
                    {open ? (
                      <div className="site-mobile-panel__inner">
                        <div className="site-mobile-image">
                          <SiteImage
                            id={project.featuredImage}
                            alt={project.title}
                            sizes="(max-width: 900px) calc(100vw - 52px), 1px"
                          />
                        </div>
                        <p className="site-mobile-summary">{project.summary}</p>
                        <div className="site-mobile-foot">
                          <span className="site-mobile-date">
                            {project.dateLabel}
                          </span>
                          <Link
                            href={`/projects/${project.slug}`}
                            className="site-open site-mobile-open"
                          >
                            Open project <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <aside
          ref={previewRef}
          className="site-preview"
          aria-live="polite"
          style={{ "--site-accent": accent } as CSSProperties}
        >
          {selected ? (
            <div className="site-preview__stage">
              <div className="site-preview__content">
                <div className="site-preview__viewport">
                  <AnimatePresence mode="wait" initial={false}>
                    <SitePreview key={selected.slug} project={selected} />
                  </AnimatePresence>
                </div>
                {/* Hidden copies size the preview to the tallest project so the CTA never moves. */}
                <div className="site-preview__sizer" aria-hidden="true">
                  {projects.map((project) => (
                    <div key={project.slug} className="site-preview__slot">
                      <SitePreviewSizer project={project} />
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href={`/projects/${selected.slug}`}
                className="site-open site-preview__cta"
              >
                Open project <span aria-hidden="true">→</span>
              </Link>
            </div>
          ) : (
            <p className="site-preview__empty">
              No projects match this filter.
            </p>
          )}
        </aside>
      </div>

      <SiteMarquee
        title={selected?.title ?? null}
        accent={accent}
        hideOnMobile={mobileOpenSlug === null}
      />
    </main>
  );
}
