"use client";

import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { ProjectType } from "../../models";
import type { SiteProject } from "../../site-data";
import type { TechGroup } from "../../tech-groups";
import { techGroupBySlug } from "../../tech-groups";
import {
  sortProjectsByActivity,
  sortProjectsByPublished,
} from "../../project-activity";
import { siteAccentFor } from "../../site-accents";
import { SiteFilterButton } from "./filter-button";
import SiteProjectFilterBar, { type ProjectSort } from "./project-filter-bar";
import { SiteProjectCard } from "./project-card";

interface Props {
  projects: SiteProject[];
  techGroups: TechGroup[];
  types: ProjectType[];
}

function matchesTech(
  projectTechSlugs: Set<string>,
  techSlugs: string[],
): boolean {
  if (techSlugs.length === 0) return true;
  return techSlugs.some((slug) => {
    const group = techGroupBySlug.get(slug);
    return (
      group?.techSlugs.some((techSlug) => projectTechSlugs.has(techSlug)) ??
      false
    );
  });
}

function matchesType(project: SiteProject, typeSlug: string | null): boolean {
  if (!typeSlug) return true;
  return project.types.some((type) => type.slug === typeSlug);
}

export function ProjectsExplorer({ projects, techGroups, types }: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const search = searchParams.toString();

  const projectTechSets = useMemo(
    () =>
      new Map(
        projects.map((project) => [
          project.slug,
          new Set(project.tech.map((item) => item.slug)),
        ]),
      ),
    [projects],
  );

  const validTech = useMemo(
    () => new Set(techGroups.map((group) => group.slug)),
    [techGroups],
  );
  const validTypes = useMemo(
    () => new Set(types.map((type) => type.slug)),
    [types],
  );

  const params = useMemo(() => new URLSearchParams(search), [search]);

  const selectedTech = useMemo(
    () => [
      ...new Set(params.getAll("tech").filter((slug) => validTech.has(slug))),
    ],
    [params, validTech],
  );

  const selectedType = useMemo(
    () => params.getAll("type").find((slug) => validTypes.has(slug)) ?? null,
    [params, validTypes],
  );

  const selectedTypeItem =
    types.find((type) => type.slug === selectedType) ?? null;

  const sortParam = params.get("sort");
  const sort: ProjectSort =
    sortParam === "published" ? "published" : "activity";

  const techOrder = useMemo(
    () =>
      new Map(techGroups.map((group, index) => [group.slug, index] as const)),
    [techGroups],
  );

  const replaceFilters = (
    nextTech: string[],
    nextType: string | null,
    nextSort: ProjectSort,
  ) => {
    const orderedTech = [...nextTech].sort(
      (a, b) => (techOrder.get(a) ?? 0) - (techOrder.get(b) ?? 0),
    );
    const nextParams = new URLSearchParams(search);
    nextParams.delete("tech");
    nextParams.delete("type");
    nextParams.delete("sort");
    for (const slug of orderedTech) nextParams.append("tech", slug);
    if (nextType) nextParams.set("type", nextType);
    if (nextSort === "published") nextParams.set("sort", "published");
    const queryString = nextParams.toString();
    const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
    window.history.replaceState(null, "", nextUrl);
  };

  const toggleTech = (slug: string) => {
    const next = selectedTech.includes(slug)
      ? selectedTech.filter((value) => value !== slug)
      : [...selectedTech, slug];
    replaceFilters(next, selectedType, sort);
  };

  const clearFilters = () => {
    replaceFilters([], null, sort);
  };

  const clearType = () => {
    replaceFilters(selectedTech, null, sort);
  };

  const setSort = (nextSort: ProjectSort) => {
    replaceFilters(selectedTech, selectedType, nextSort);
  };

  const activeSimpleType = selectedType ?? "all";

  const setSimpleType = (slug: string) => {
    replaceFilters(selectedTech, slug === "all" ? null : slug, sort);
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (!matchesType(project, selectedType)) return false;
        const projectTech = projectTechSets.get(project.slug);
        return projectTech ? matchesTech(projectTech, selectedTech) : true;
      }),
    [projects, projectTechSets, selectedTech, selectedType],
  );

  const sortedProjects = useMemo(
    () =>
      [...filteredProjects].sort(
        sort === "published" ? sortProjectsByPublished : sortProjectsByActivity,
      ),
    [filteredProjects, sort],
  );

  const techCounts = useMemo(() => {
    const base = projects.filter((project) =>
      matchesType(project, selectedType),
    );
    return new Map(
      techGroups.map((group) => [
        group.slug,
        base.filter((project) => {
          const projectTech = projectTechSets.get(project.slug);
          return projectTech ? matchesTech(projectTech, [group.slug]) : false;
        }).length,
      ]),
    );
  }, [projects, projectTechSets, selectedType, techGroups]);

  return (
    <main id="main-content" className="site-page">
      <header className="site-page__head">
        <p className="site-kicker">Projects / {projects.length} projects</p>
        <h1>All work.</h1>
        <p>
          Filter the full catalogue by type or tech, then sort by activity or
          release date.
        </p>
      </header>

      <div
        className="site-quick-filters"
        role="group"
        aria-label="Filter projects by type"
      >
        <SiteFilterButton
          pressed={activeSimpleType === "all"}
          layoutId="projects-filter-indicator"
          onClick={() => {
            setSimpleType("all");
          }}
        >
          All
        </SiteFilterButton>
        {types.map((type) => (
          <SiteFilterButton
            key={type.slug}
            pressed={activeSimpleType === type.slug}
            layoutId="projects-filter-indicator"
            onClick={() => {
              setSimpleType(type.slug);
            }}
          >
            {type.name}
          </SiteFilterButton>
        ))}
      </div>

      <SiteProjectFilterBar
        techGroups={techGroups}
        selectedTech={selectedTech}
        selectedType={selectedTypeItem}
        techCounts={techCounts}
        sort={sort}
        resultCount={sortedProjects.length}
        totalCount={projects.length}
        onToggleTech={toggleTech}
        onClearType={clearType}
        onClear={clearFilters}
        onSortChange={setSort}
      />

      {sortedProjects.length === 0 ? (
        <div className="site-empty">
          <p>No projects match these filters.</p>
          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="site-grid">
          {sortedProjects.map((project, index) => (
            <div key={project.slug} className="site-grid__item">
              <SiteProjectCard
                project={project}
                accent={siteAccentFor(projects, project.slug)}
                preload={index === 0}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
