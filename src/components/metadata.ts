import type { Metadata } from "next";
import type { ProjectPost } from "../project-content";
import { SITE_DESCRIPTION, SITE_NAME } from "../site";
import { uploadThingUrl } from "../images";

interface PageMetadataOptions {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  keywords?: string[];
  noIndex?: boolean;
}

export const pageMetadata = ({
  title,
  description = SITE_DESCRIPTION,
  path = "/",
  image,
  type = "website",
  publishedTime,
  keywords,
  noIndex = false,
}: PageMetadataOptions): Metadata => {
  const images = image ? [{ url: image, alt: title }] : undefined;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_NZ",
      type,
      ...(images ? { images } : {}),
      ...(publishedTime ? { publishedTime } : {}),
      ...(type === "article" ? { authors: ["Griffin Baxter"] } : {}),
      ...(type === "article" && keywords ? { tags: keywords } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    robots: noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
  };
};

export const generatePostMetadata = (
  projectPost: ProjectPost | null,
): Metadata => {
  if (!projectPost) {
    return pageMetadata({
      title: "Project not found",
      description: "The project you are looking for does not exist.",
      path: "/projects",
      noIndex: true,
    });
  }

  const { project } = projectPost;

  return pageMetadata({
    title: project.title,
    description: `${project.title}. ${project.excerpt}`,
    path: `/projects/${project.slug}`,
    image: uploadThingUrl(project.featuredImage),
    type: "article",
    publishedTime: project.date,
    keywords: [
      ...project.categories.map((category) => category.name),
      ...project.types.map((type) => type.name),
    ],
  });
};
