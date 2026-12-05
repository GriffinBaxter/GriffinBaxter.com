"use client";

import { useMemo } from "react";
import { categoryBadgeClasses } from "../../components/category-badge";
import ProjectCard from "../../components/post/project/project-card";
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

      <motion.div
        layout
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid w-full grid-cols-1 gap-4 py-10 md:grid-cols-2 lg:grid-cols-3"
      >
        {filteredProjects.map((project, index) => (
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
