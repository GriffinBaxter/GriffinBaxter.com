import type { MetadataRoute } from "next";
import { getAllProjects } from "../project-content";
import { SITE_URL } from "../site";

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getAllProjects().map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    lastModified: new Date(project.updated ?? project.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const latestUpdate = projects.reduce<Date | undefined>(
    (latest, project) =>
      !latest || project.lastModified > latest ? project.lastModified : latest,
    undefined,
  );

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
      url: `${SITE_URL}/about`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    ...projects,
  ];
}
