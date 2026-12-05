"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import PostHeader from "../post/post-header";
import ProjectGallery from "../post/project/project-gallery";
import type { PostDetails } from "../../models";
import Link from "next/link";

interface Props {
  html: string;
  gallery: string[];
  post: PostDetails;
  readingMinutes: number;
}

export default function PostClient({
  html,
  gallery,
  post,
  readingMinutes,
}: Props) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });
  const shouldReduceMotion = useReducedMotion();

  const hasGallery = gallery.length > 0;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 origin-left"
        style={{
          scaleX,
          backgroundColor: "var(--color-primary)",
        }}
      />

      <motion.main
        id="main-content"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="container mx-auto flex max-w-300 flex-1 flex-col justify-center px-8 pb-16"
      >
        <Link
          href="/projects"
          className="mt-6 inline-flex w-fit items-center gap-1 text-sm font-semibold text-base-content/70 transition-colors hover:text-base-content"
        >
          <span aria-hidden="true">←</span>
          All projects
        </Link>

        <article>
          <PostHeader postDetails={post} readingMinutes={readingMinutes} />
          <div
            className="markdown-content prose max-w-none pt-2 sm:prose-lg md:prose-xl dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {hasGallery ? (
            <ProjectGallery images={gallery} title={post.title} />
          ) : null}
        </article>
      </motion.main>
    </>
  );
}
