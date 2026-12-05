import type { PostDetails } from "../../models";
import { uploadThingUrl } from "../../images";
import Image from "next/image";
import CategoryBadge, { categoryColours } from "../category-badge";
import ProjectBadge from "../project-badge";
import { formatDate } from "../../format";
import Link from "next/link";

interface Props {
  postDetails: PostDetails;
}

export default function PostHeader({ postDetails }: Props) {
  return (
    <header className="flex flex-col">
      {postDetails.badge ? (
        <div className="flex justify-center pt-10">
          <ProjectBadge badge={postDetails.badge} />
        </div>
      ) : null}
      <h1
        className={`${
          postDetails.badge ? "pt-4" : "pt-10"
        } text-center text-3xl font-bold text-balance sm:text-5xl md:text-6xl`}
      >
        {postDetails.title}
      </h1>
      <p className="py-8 text-center text-xl text-pretty sm:text-2xl md:text-3xl">
        {postDetails.excerpt}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pb-6 text-sm text-base-content/70">
        <time dateTime={postDetails.date}>
          {postDetails.updated
            ? `Published ${formatDate(postDetails.date)}`
            : formatDate(postDetails.date)}
        </time>
        {postDetails.updated ? (
          <>
            <span aria-hidden="true">·</span>
            <time dateTime={postDetails.updated}>
              Updated {formatDate(postDetails.updated)}
            </time>
          </>
        ) : null}
      </div>

      <div className="mx-auto flex flex-wrap justify-center gap-3 pb-6">
        {postDetails.categories.map((category) =>
          Object.keys(categoryColours).includes(category.slug) ? (
            <Link
              key={category.slug}
              href={`/projects?category=${category.slug}`}
              className="rounded-selector transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <CategoryBadge category={category} size="lg" />
            </Link>
          ) : null,
        )}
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
      />
    </header>
  );
}
