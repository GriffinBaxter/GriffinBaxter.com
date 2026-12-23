import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import {
  getProjectNeighbours,
  type SiteData,
  type SiteProjectPost,
} from "../../site-data";
import { siteAccentFor } from "../../site-accents";
import { getTechFilterGroup } from "../../tech-groups";
import { SiteBadge } from "./badge";
import { SiteDisplayTitle } from "./display-title";
import { SiteImage } from "./image";
import { SiteProjectGallery } from "./project-gallery";
import { Reveal } from "./reveal";
import { PROJECT_MORPH_SHARE } from "./transitions";

interface Props {
  data: SiteData;
  post: SiteProjectPost;
}

export function SiteProjectView({ data, post }: Props) {
  const { project } = post;
  const { previous, next } = getProjectNeighbours(data.projects, project.slug);
  const accent = siteAccentFor(data.projects, project.slug);
  const techFilters = project.tech.map((tech) => ({
    tech,
    group: getTechFilterGroup(tech.slug),
  }));

  return (
    <main
      id="main-content"
      className="site-project"
      style={{ "--site-accent": accent } as CSSProperties}
    >
      <div className="site-project__inner">
        <Link href="/projects" className="site-project__back">
          ← All projects
        </Link>

        <header className="site-project__head">
          <div className="site-project__kicker-row">
            <p className="site-kicker">
              {project.context} · {project.dateLabel}
            </p>
            {project.badge ? <SiteBadge badge={project.badge} /> : null}
          </div>
          <ViewTransition
            name={`project-${project.slug}-title`}
            share={PROJECT_MORPH_SHARE}
            default="none"
          >
            <SiteDisplayTitle as="h1" text={project.title} />
          </ViewTransition>
          <p className="site-project__summary">{project.summary}</p>
          <div
            className="site-project__ledger"
            role="group"
            aria-label="Filter projects by type and tech"
          >
            <div className="site-project__ledger-row">
              <span className="site-project__ledger-label">Type</span>
              <div className="site-project__ledger-items">
                {project.types.map((type) => (
                  <Link
                    key={type.slug}
                    href={`/projects?type=${type.slug}`}
                    className="site-project__facet"
                    aria-label={`Show all ${type.name} projects`}
                  >
                    <span>{type.name}</span>
                    <span
                      className="site-project__facet-arrow"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="site-project__ledger-row">
              <span className="site-project__ledger-label">Tech</span>
              <div className="site-project__ledger-items">
                {techFilters.map(({ tech, group }) => (
                  <Link
                    key={tech.slug}
                    href={`/projects?tech=${group.slug}`}
                    className="site-project__facet"
                    aria-label={`Show projects using ${group.name}`}
                  >
                    <span
                      className="site-project__facet-dot"
                      style={{
                        backgroundColor: `var(--site-tech-${group.slug})`,
                      }}
                      aria-hidden="true"
                    />
                    <span>{tech.name}</span>
                    <span
                      className="site-project__facet-arrow"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="site-project__hero">
          <ViewTransition
            name={`project-${project.slug}-image`}
            share={PROJECT_MORPH_SHARE}
            default="none"
          >
            <div className="site-project__hero-frame">
              <SiteImage
                id={project.featuredImage}
                alt={project.title}
                sizes="(min-width: 1300px) 1100px, 92vw"
                objectFit="cover"
                preload
              />
            </div>
          </ViewTransition>
        </div>

        <div className="site-project__grid">
          <Reveal className="site-project__body">
            <article
              className="site-prose"
              dangerouslySetInnerHTML={{ __html: post.html }}
            />
          </Reveal>
          <Reveal className="site-project__aside-wrap" delay={0.08}>
            <aside className="site-project__aside">
              {post.links.length > 0 ? (
                <div className="site-project__links-block">
                  <h2>Links</h2>
                  <div className="site-project__links">
                    {post.links.map((link, index) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className={`site-project__link ${
                          index === 0 ? "site-project__link--primary" : ""
                        }`}
                      >
                        <span>{link.label}</span>
                        <span
                          className="site-project__link-arrow"
                          aria-hidden="true"
                        >
                          ↗
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="site-project__facts">
                <h2>Project</h2>
                <p>
                  {project.context}
                  <br />
                  {project.dateLabel}
                  <br />
                  {project.tech.map((tech) => tech.name).join(" / ")}
                </p>
              </div>
            </aside>
          </Reveal>
        </div>

        {post.gallery.length > 0 ? (
          <Reveal delay={0.05}>
            <section
              className="site-project__gallery"
              aria-labelledby="project-gallery-title"
            >
              <h2 id="project-gallery-title">Images</h2>
              <SiteProjectGallery images={post.gallery} title={project.title} />
            </section>
          </Reveal>
        ) : null}

        {previous || next ? (
          <Reveal delay={0.04}>
            <nav
              className="site-project__more"
              aria-labelledby="project-more-title"
            >
              <h2
                id="project-more-title"
                className="site-project__more-heading"
              >
                More work
              </h2>
              {previous ? (
                <Link
                  href={`/projects/${previous.slug}`}
                  className="site-project__more-link site-project__more-link--previous"
                >
                  <span className="site-project__more-label">
                    <span aria-hidden="true">←</span> Previous
                  </span>
                  <SiteDisplayTitle
                    className="site-project__more-title"
                    text={previous.title}
                  />
                </Link>
              ) : null}
              {next ? (
                <Link
                  href={`/projects/${next.slug}`}
                  className="site-project__more-link site-project__more-link--next"
                >
                  <span className="site-project__more-label">
                    Next <span aria-hidden="true">→</span>
                  </span>
                  <SiteDisplayTitle
                    className="site-project__more-title"
                    text={next.title}
                  />
                </Link>
              ) : null}
            </nav>
          </Reveal>
        ) : null}
      </div>
    </main>
  );
}
