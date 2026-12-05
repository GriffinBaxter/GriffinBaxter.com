import type { MetadataRoute } from "next";
import { getAllProjects } from "../project-content";
import { SITE_URL } from "../site";

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getAllProjects().map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    lastModified: new Date(project.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const latestUpdate = projects[0]?.lastModified;

  return [
    {
      url: SITE_URL,
      lastModified: latestUpdate,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/projects`,
      lastModified: latestUpdate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    ...projects,
  ];
}
