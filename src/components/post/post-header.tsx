import type { PostDetails } from "../../models";
import { uploadThingUrl, isLocalPreview } from "../../images";
import Image from "next/image";
import CategoryBadge, { categoryColours } from "../category-badge";
import ProjectBadge from "../project-badge";
import TypeKicker from "../type-kicker";
import { categoryToTechGroup } from "../../tech-groups";
import Link from "next/link";

interface Props {
  postDetails: PostDetails;
}

export default function PostHeader({ postDetails }: Props) {
  return (
    <header className="flex flex-col">
      {postDetails.badge || postDetails.types.length > 0 ? (
        <div className="flex flex-col items-center gap-3 pt-10">
          {postDetails.badge ? (
            <ProjectBadge badge={postDetails.badge} />
          ) : null}
          <TypeKicker types={postDetails.types} linkTypes />
        </div>
      ) : null}
      <h1
        className={`${
          postDetails.badge || postDetails.types.length > 0 ? "pt-4" : "pt-10"
        } text-center text-3xl font-bold text-balance sm:text-5xl md:text-6xl`}
      >
        {postDetails.title}
      </h1>
      <p className="py-8 text-center text-xl text-pretty sm:text-2xl md:text-3xl">
        {postDetails.excerpt}
      </p>

      <div className="mx-auto flex flex-wrap justify-center gap-3 pb-6">
        {postDetails.categories.map((category) => {
          if (!Object.keys(categoryColours).includes(category.slug)) {
            return null;
          }

          const techGroup = categoryToTechGroup.get(category.slug);

          return (
            <Link
              key={category.slug}
              href={`/projects?tech=${techGroup?.slug ?? category.slug}`}
              className="rounded-selector transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <CategoryBadge category={category} size="lg" />
            </Link>
          );
        })}
      </div>

      <Image
        className="mx-auto h-auto w-full rounded-box py-3"
        src={uploadThingUrl(postDetails.featuredImage)}
        alt={postDetails.title}
        width={1200}
        height={675}
        loading="eager"
        fetchPriority="high"
        sizes="(min-width: 1200px) 1136px, calc(100vw - 4rem)"
        unoptimized={isLocalPreview}
      />
    </header>
  );
}
