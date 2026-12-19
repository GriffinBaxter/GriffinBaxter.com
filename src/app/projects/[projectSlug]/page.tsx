import { notFound } from "next/navigation";
import { generatePostMetadata } from "../../../components/metadata";
import { SiteProjectView } from "../../../components/site/project-view";
import { SiteShell } from "../../../components/site/shell";
import StructuredData from "../../../components/structured-data";
import { uploadThingUrl } from "../../../images";
import { getProject, getProjectSlugs } from "../../../project-content";
import { getSiteData, getSiteProject } from "../../../site-data";
import { SITE_NAME, SITE_URL } from "../../../site";

interface Props {
  params: Promise<{ projectSlug: string }>;
}

export async function generateMetadata(props: Props) {
  const params = await props.params;
  return generatePostMetadata(getProject(params.projectSlug));
}

export default async function Page(props: Props) {
  const params = await props.params;
  const post = getSiteProject(params.projectSlug);
  if (!post) notFound();

  const data = getSiteData();
  const { project } = post;
  const description = `${project.title}. ${project.summary}`;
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
      dateModified: project.updated ?? project.date,
      author: {
        "@type": "Person",
        name: SITE_NAME,
        url: SITE_URL,
      },
      keywords: [...project.tech, ...project.types]
        .map((item) => item.name)
        .join(", "),
      genre: project.types.map((type) => type.name),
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
      <SiteShell data={data} section="project" footer>
        <SiteProjectView data={data} post={post} />
      </SiteShell>
    </>
  );
}

export const generateStaticParams = () => {
  const slugs = getProjectSlugs();
  return slugs.map((slug) => ({ projectSlug: slug }));
};

export const dynamicParams = false;
