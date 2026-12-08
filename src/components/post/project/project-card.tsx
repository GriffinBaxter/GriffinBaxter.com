"use client";

import type { PostDetails } from "../../../models";
import CategoryBadge, { categoryColours } from "../../category-badge";
import ProjectBadge from "../../project-badge";
import TypeKicker from "../../type-kicker";
import { uploadThingUrl, isLocalPreview } from "../../../images";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

interface Props {
  postDetails: PostDetails;
  imageLoading?: "eager" | "lazy";
}

export default function ProjectCard({
  postDetails,
  imageLoading = "lazy",
}: Props) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="h-full w-full"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.025 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.975 }}
    >
      <Link
        href={`/projects/${postDetails.slug}`}
        className="group block h-full w-full rounded-box focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <article className="flex h-full w-full max-w-96 flex-col overflow-hidden rounded-box border border-base-300/60 bg-base-100 shadow-xl">
          <figure className="aspect-video w-full overflow-hidden bg-base-200">
            <Image
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              src={uploadThingUrl(postDetails.featuredImage)}
              alt={postDetails.title}
              width={384}
              height={216}
              sizes="(min-width: 1024px) 384px, (min-width: 768px) 45vw, 90vw"
              loading={imageLoading}
              unoptimized={isLocalPreview}
            />
          </figure>
          <div className="flex flex-1 flex-col gap-2 p-6 text-sm">
            <TypeKicker types={postDetails.types} className="justify-start" />
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-balance">
                {postDetails.title}
              </h2>
              {postDetails.badge ? (
                <ProjectBadge badge={postDetails.badge} />
              ) : null}
            </div>
            <p className="flex-1 font-semibold text-pretty">
              {postDetails.excerpt}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {postDetails.categories.map((category) =>
                Object.keys(categoryColours).includes(category.slug) ? (
                  <CategoryBadge key={category.slug} category={category} />
                ) : null,
              )}
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
