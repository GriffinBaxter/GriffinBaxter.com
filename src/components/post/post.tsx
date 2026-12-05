import Navbar, { NavigationPage } from "../../components/navbar";
import { getProject } from "../../project-content";
import PostClient from "./post-client";
import { notFound } from "next/navigation";
import { getReadingTime } from "../../format";
import StructuredData from "../structured-data";
import { uploadThingUrl } from "../../images";
import { SITE_NAME, SITE_URL } from "../../site";

interface Props {
  postSlug: string;
}

export default function Post({ postSlug }: Props) {
  const projectPost = getProject(postSlug);
  if (!projectPost) {
    notFound();
  }

  const { project } = projectPost;
  const description = `${project.title}. ${project.excerpt}`;
  const image = uploadThingUrl(project.featuredImage);
  const url = `${SITE_URL}/projects/${project.slug}`;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description,
      url,
      ...(image ? { image } : {}),
      datePublished: project.date,
      dateModified: project.date,
      author: {
        "@type": "Person",
        name: SITE_NAME,
        url: SITE_URL,
      },
      keywords: project.categories.map((category) => category.name).join(", "),
      genre: project.categories.map((category) => category.name),
      inLanguage: "en-NZ",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Projects",
          item: `${SITE_URL}/projects`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: project.title,
          item: url,
        },
      ],
    },
  ];

  return (
    <>
      <StructuredData data={structuredData} />
      <Navbar currentPage={NavigationPage.Projects} />

      <PostClient
        html={projectPost.html}
        gallery={projectPost.gallery}
        post={projectPost.project}
        readingMinutes={getReadingTime(projectPost.html)}
      />
    </>
  );
}
