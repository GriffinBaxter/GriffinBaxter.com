"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { SiteProject } from "../../site-data";
import { SiteBadge } from "./badge";
import { SiteDisplayTitle } from "./display-title";
import { SiteImage } from "./image";
import { PROJECT_MORPH_SHARE } from "./transitions";

function SitePreviewMeta({ project }: { project: SiteProject }) {
  return (
    <div className="site-preview__meta">
      <span>{project.dateLabel}</span>
      <span className="site-preview__meta-end">
        {project.badge ? <SiteBadge badge={project.badge} /> : null}
        <span>{project.context}</span>
      </span>
    </div>
  );
}

function SitePreviewCopy({
  project,
  heading = true,
}: {
  project: SiteProject;
  heading?: boolean;
}) {
  return (
    <div className="site-preview__copy">
      <SiteDisplayTitle
        as={heading ? "h2" : "span"}
        className="site-preview__title"
        text={project.title}
      />
      <p className="site-preview__summary">{project.summary}</p>
      <Link
        href={`/projects/${project.slug}`}
        className="site-open site-preview__cta-inline"
      >
        Open project <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

export function SitePreview({ project }: { project: SiteProject }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={project.slug}
      className="site-preview__inner"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 14, scale: 0.985, filter: "blur(6px)" }
      }
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={
        reduceMotion
          ? undefined
          : {
              opacity: 0,
              y: -10,
              scale: 0.99,
              filter: "blur(5px)",
              transition: {
                duration: 0.16,
                ease: [0.4, 0, 1, 1],
              },
            }
      }
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <SitePreviewMeta project={project} />
      <ViewTransition
        name={`project-${project.slug}-image`}
        share={PROJECT_MORPH_SHARE}
        default="none"
      >
        <div className="site-preview__image">
          <SiteImage
            id={project.featuredImage}
            alt={project.title}
            sizes="(min-width: 1660px) 800px, (min-width: 1280px) 47vw, (min-width: 901px) 52vw, 92vw"
            preload
          />
        </div>
      </ViewTransition>
      <SitePreviewCopy project={project} />
    </motion.div>
  );
}

export function SitePreviewSizer({ project }: { project: SiteProject }) {
  return (
    <div className="site-preview__inner">
      <SitePreviewMeta project={project} />
      <div className="site-preview__image" />
      <SitePreviewCopy project={project} heading={false} />
    </div>
  );
}
