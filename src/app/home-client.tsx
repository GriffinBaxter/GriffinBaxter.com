"use client";

import ProjectCard from "../components/post/project/project-card";
import type { PostDetails } from "../models";
import { motion, useReducedMotion } from "motion/react";

interface Props {
  featuredProjects: PostDetails[];
}

export default function HomeClient({ featuredProjects }: Props) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="grid w-full grid-cols-1 gap-4 py-10 md:grid-cols-2 lg:grid-cols-3"
    >
      {featuredProjects.map((project, index) => (
        <div
          key={project.slug}
          className="h-full w-full max-w-sm justify-self-center md:justify-self-start"
        >
          <ProjectCard
            postDetails={project}
            imageLoading={index < 3 ? "eager" : "lazy"}
          />
        </div>
      ))}
    </motion.div>
  );
}
