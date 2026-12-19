"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, ViewTransition } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { SiteProject } from "../../site-data";
import { SiteBadge } from "./badge";
import { SiteDisplayTitle } from "./display-title";
import { SiteImage } from "./image";
import { PROJECT_MORPH_SHARE } from "./transitions";

export function SitePreview({ project }: { project: SiteProject }) {
  const reduceMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = innerRef.current?.closest<HTMLElement>(
      ".site-preview__content",
    );
    if (scroller) scroller.scrollTop = 0;
  }, []);

  return (
    <motion.div
      key={project.slug}
      ref={innerRef}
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
      <div className="site-preview__meta">
        <span>{project.dateLabel}</span>
        <span className="site-preview__meta-end">
          {project.badge ? <SiteBadge badge={project.badge} /> : null}
          <span>{project.context}</span>
        </span>
      </div>
      <div className="site-preview__body">
        <ViewTransition
          name={`project-${project.slug}-image`}
          share={PROJECT_MORPH_SHARE}
          default="none"
        >
          <div className="site-preview__image">
            <SiteImage
              id={project.featuredImage}
              alt={project.title}
              sizes="(min-width: 1100px) 42vw, 92vw"
              preload
            />
          </div>
        </ViewTransition>
        <div className="site-preview__copy">
          <SiteDisplayTitle as="h2" text={project.title} />
          <p>{project.summary}</p>
          <Link
            href={`/projects/${project.slug}`}
            className="site-open site-preview__cta-inline"
          >
            Open project <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
