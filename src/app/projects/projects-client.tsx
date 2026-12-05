"use client";

import { useMemo } from "react";
import { categoryBadgeClasses } from "../../components/category-badge";
import ProjectCard from "../../components/post/project/project-card";
import {
  sortProjectsByActivity,
  sortProjectsByPublished,
} from "../../project-activity";
import type { Category, PostDetails } from "../../models";
import { motion, useReducedMotion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface Props {
  categories: Category[];
  projects: PostDetails[];
}

export default function ProjectsClient({ categories, projects }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const categoryParam = searchParams.get("category");
  const selectedCategory = categories.some(
    (category) => category.slug === categoryParam,
  )
    ? (categoryParam ?? undefined)
    : undefined;
  const sortParam = searchParams.get("sort");
  const sort = sortParam === "published" ? "published" : "activity";
  const shouldReduceMotion = useReducedMotion();

  const setSelectedCategory = (nextCategory: string | undefined) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextCategory) {
      params.set("category", nextCategory);
    } else {
      params.delete("category");
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const setSort = (nextSort: "activity" | "published") => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextSort === "published") {
      params.set("sort", "published");
    } else {
      params.delete("sort");
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) =>
        selectedCategory
          ? project.categories.some(
              (category) => category.slug === selectedCategory,
            )
          : true,
      ),
    [projects, selectedCategory],
  );

  const sortedProjects = useMemo(
    () =>
      [...filteredProjects].sort(
        sort === "published" ? sortProjectsByPublished : sortProjectsByActivity,
      ),
    [filteredProjects, sort],
  );

  return (
    <>
      <div
        role="group"
        aria-label="Filter by technology"
        className="flex w-full flex-wrap justify-center gap-3 py-8"
      >
        <motion.button
          whileHover={shouldReduceMotion ? undefined : { scale: 1.075 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.925 }}
          type="button"
          aria-pressed={!selectedCategory}
          className={`${categoryBadgeClasses("all", "lg")} cursor-pointer ${
            selectedCategory ? "opacity-40 hover:opacity-70" : ""
          }`}
          onClick={() => {
            setSelectedCategory(undefined);
          }}
        >
          All
        </motion.button>
        {categories.map((category) => (
          <motion.button
            whileHover={shouldReduceMotion ? undefined : { scale: 1.075 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.925 }}
            key={category.slug}
            type="button"
            aria-pressed={selectedCategory === category.slug}
            className={`${categoryBadgeClasses(category.slug, "lg")} cursor-pointer ${
              selectedCategory && selectedCategory !== category.slug
                ? "opacity-40 hover:opacity-70"
                : ""
            }`}
            onClick={() => {
              setSelectedCategory(
                selectedCategory === category.slug ? undefined : category.slug,
              );
            }}
          >
            {category.name}
          </motion.button>
        ))}
      </div>

      <div className="flex w-full items-center justify-end gap-3 border-t border-base-300/50 pt-4">
        <label
          htmlFor="project-sort"
          className="text-sm font-medium text-base-content/60"
        >
          Sort by
        </label>
        <div className="relative">
          <select
            id="project-sort"
            aria-label="Sort projects"
            value={sort}
            onChange={(event) => {
              setSort(
                event.target.value === "published" ? "published" : "activity",
              );
            }}
            className="h-10 min-w-44 cursor-pointer appearance-none rounded-field border border-base-300 bg-base-100 pr-9 pl-4 text-sm font-semibold text-base-content shadow-sm transition-colors hover:border-base-content/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option value="activity">Recent activity</option>
            <option value="published">Published</option>
          </select>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-base-content/50"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m6 9 6 6 6-6"
            />
          </svg>
        </div>
      </div>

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
    </>
  );
}
