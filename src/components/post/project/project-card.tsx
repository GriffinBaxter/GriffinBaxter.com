"use client";

import type { PostDetails } from "../../../models";
import CategoryBadge, { categoryColours } from "../../category-badge";
import { uploadThingUrl } from "../../../images";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

interface Props {
  postDetails: PostDetails;
  imageLoading?: "eager" | "lazy";
}

export default function ProjectCard({
  postDetails,
  imageLoading = "lazy",
}: Props) {
  return (
    <motion.div whileHover={{ scale: 1.025 }} whileTap={{ scale: 0.975 }}>
      <Link href={`projects/${postDetails.slug}`}>
        <div className="flex max-w-96 flex-col overflow-hidden rounded-box bg-base-100 shadow-xl">
          <figure className="flex items-center justify-center overflow-hidden">
            <Image
              src={uploadThingUrl(postDetails.featuredImage)}
              alt="Project Image"
              width={384}
              height={216}
              loading={imageLoading}
            />
          </figure>
          <div className="flex flex-1 flex-col gap-2 p-6 text-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              {postDetails.title}
            </h2>
            <p className="flex-1 font-semibold">{postDetails.excerpt}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {postDetails.categories.map((category) =>
                Object.keys(categoryColours).includes(category.slug) ? (
                  <CategoryBadge key={category.slug} category={category} />
                ) : null,
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
