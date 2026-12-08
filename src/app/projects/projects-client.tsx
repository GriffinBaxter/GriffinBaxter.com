"use client";

import { useMemo } from "react";
import ProjectCard from "../../components/post/project/project-card";
import ProjectFilterBar, {
  type ProjectSort,
} from "../../components/project-filter-bar";
import {
  sortProjectsByActivity,
  sortProjectsByPublished,
} from "../../project-activity";
import type { PostDetails, ProjectType } from "../../models";
import { techGroupBySlug, type TechGroup } from "../../tech-groups";
import { motion, useReducedMotion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface Props {
  projects: PostDetails[];
  techGroups: TechGroup[];
  types: ProjectType[];
}

function matchesTech(project: PostDetails, techSlugs: string[]): boolean {
  if (techSlugs.length === 0) return true;

  const categorySlugs = new Set(
    project.categories.map((category) => category.slug),
  );

  return techSlugs.some((slug) => {
    const group = techGroupBySlug.get(slug);

    return (
      group?.categorySlugs.some((categorySlug) =>
        categorySlugs.has(categorySlug),
      ) ?? false
    );
  });
}

function matchesType(project: PostDetails, typeSlugs: string[]): boolean {
  if (typeSlugs.length === 0) return true;

  return typeSlugs.some((slug) =>
    project.types.some((type) => type.slug === slug),
  );
}

export default function ProjectsClient({ projects, techGroups, types }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const search = searchParams.toString();

  const validTech = useMemo(
    () => new Set(techGroups.map((group) => group.slug)),
    [techGroups],
  );
  const validTypes = useMemo(
    () => new Set(types.map((type) => type.slug)),
    [types],
  );

  const selectedTech = useMemo(() => {
    const params = new URLSearchParams(search);

    return [
      ...new Set(params.getAll("tech").filter((slug) => validTech.has(slug))),
    ];
  }, [search, validTech]);

  const selectedTypes = useMemo(() => {
    const params = new URLSearchParams(search);

    return [
      ...new Set(params.getAll("type").filter((slug) => validTypes.has(slug))),
    ];
  }, [search, validTypes]);

  const sortParam = new URLSearchParams(search).get("sort");
  const sort: ProjectSort =
    sortParam === "published" ? "published" : "activity";

  const techOrder = useMemo(
    () =>
      new Map(techGroups.map((group, index) => [group.slug, index] as const)),
    [techGroups],
  );
  const typeOrder = useMemo(
    () => new Map(types.map((type, index) => [type.slug, index] as const)),
    [types],
  );

  const replaceFilters = (
    nextTech: string[],
    nextTypes: string[],
    nextSort: ProjectSort,
  ) => {
    const orderTech = (values: string[]) =>
      [...values].sort(
        (a, b) => (techOrder.get(a) ?? 0) - (techOrder.get(b) ?? 0),
      );
    const orderTypes = (values: string[]) =>
      [...values].sort(
        (a, b) => (typeOrder.get(a) ?? 0) - (typeOrder.get(b) ?? 0),
      );

    const params = new URLSearchParams(search);
    params.delete("tech");
    params.delete("type");
    params.delete("sort");

    for (const slug of orderTech(nextTech)) {
      params.append("tech", slug);
    }
    for (const slug of orderTypes(nextTypes)) {
      params.append("type", slug);
    }
    if (nextSort === "published") {
      params.set("sort", "published");
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const toggleTech = (slug: string) => {
    const next = selectedTech.includes(slug)
      ? selectedTech.filter((value) => value !== slug)
      : [...selectedTech, slug];

    replaceFilters(next, selectedTypes, sort);
  };

  const toggleType = (slug: string) => {
    const next = selectedTypes.includes(slug)
      ? selectedTypes.filter((value) => value !== slug)
      : [...selectedTypes, slug];

    replaceFilters(selectedTech, next, sort);
  };

  const clearFilters = () => {
    replaceFilters([], [], sort);
  };

  const setSort = (nextSort: ProjectSort) => {
    replaceFilters(selectedTech, selectedTypes, nextSort);
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          matchesTech(project, selectedTech) &&
          matchesType(project, selectedTypes),
      ),
    [projects, selectedTech, selectedTypes],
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
      matchesType(project, selectedTypes),
    );

    return new Map(
      techGroups.map((group) => [
        group.slug,
        base.filter((project) => matchesTech(project, [group.slug])).length,
      ]),
    );
  }, [projects, selectedTypes, techGroups]);

  const typeCounts = useMemo(() => {
    const base = projects.filter((project) =>
      matchesTech(project, selectedTech),
    );

    return new Map(
      types.map((type) => [
        type.slug,
        base.filter((project) => matchesType(project, [type.slug])).length,
      ]),
    );
  }, [projects, selectedTech, types]);

  return (
    <>
      <ProjectFilterBar
        techGroups={techGroups}
        types={types}
        selectedTech={selectedTech}
        selectedTypes={selectedTypes}
        techCounts={techCounts}
        typeCounts={typeCounts}
        sort={sort}
        resultCount={sortedProjects.length}
        totalCount={projects.length}
        onToggleTech={toggleTech}
        onToggleType={toggleType}
        onClear={clearFilters}
        onSortChange={setSort}
      />

      {sortedProjects.length === 0 ? (
        <div className="mt-8 flex w-full flex-col items-center gap-3 rounded-box border border-dashed border-base-300 bg-base-200/40 px-6 py-16 text-center">
          <p className="text-lg font-semibold">
            No projects match these filters.
          </p>
          <p className="max-w-md text-sm text-base-content/60">
            Try removing a tech or project type to widen the results.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 inline-flex h-10 items-center justify-center rounded-field bg-primary px-4 text-sm font-semibold text-primary-content transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <motion.div
          layout
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid w-full grid-cols-1 gap-4 pt-6 pb-10 md:grid-cols-2 lg:grid-cols-3"
        >
          {sortedProjects.map((project, index) => (
            <motion.div
              layout
              key={project.slug}
              className="h-full w-full max-w-sm justify-self-center md:justify-self-start"
            >
              <ProjectCard
                postDetails={project}
                imageLoading={index < 3 ? "eager" : "lazy"}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </>
  );
}
