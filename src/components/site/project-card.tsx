import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import type { SiteProject } from "../../site-data";
import { SiteBadge } from "./badge";
import { SiteFitTitle } from "./fit-title";
import { SiteImage } from "./image";
import { PROJECT_MORPH_SHARE } from "./transitions";

interface Props {
  project: SiteProject;
  accent: string;
  preload?: boolean;
}

export function SiteProjectCard({ project, accent, preload = false }: Props) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="site-card"
      style={{ "--site-accent": accent } as CSSProperties}
    >
      <ViewTransition
        name={`project-${project.slug}-image`}
        share={PROJECT_MORPH_SHARE}
        default="none"
      >
        <span className="site-card__image">
          <SiteImage
            id={project.featuredImage}
            alt={project.title}
            sizes="(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw"
            objectFit="contain"
            preload={preload}
          />
        </span>
      </ViewTransition>
      <span className="site-card__body">
        <span className="site-kicker">
          {project.context} · {project.dateLabel}
        </span>
        <span className="site-card__heading">
          <ViewTransition
            name={`project-${project.slug}-title`}
            share={PROJECT_MORPH_SHARE}
            default="none"
          >
            <SiteFitTitle
              as="h2"
              className="site-card__title site-fit-title"
              text={project.title}
            />
          </ViewTransition>
          {project.badge ? (
            <SiteBadge badge={project.badge} className="site-card__badge" />
          ) : null}
        </span>
        <p className="site-card__summary">{project.summary}</p>
      </span>
    </Link>
  );
}
