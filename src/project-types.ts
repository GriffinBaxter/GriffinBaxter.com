import type { ProjectType } from "./models";

export const projectTypeDefinitions = {
  web: { name: "Web" },
  games: { name: "Games" },
  tools: { name: "Tools" },
  rendering: { name: "Rendering" },
} as const;

export type ProjectTypeSlug = keyof typeof projectTypeDefinitions;

export const projectTypeSlugs = Object.keys(projectTypeDefinitions) as [
  ProjectTypeSlug,
  ...ProjectTypeSlug[],
];

export const projectTypes: ProjectType[] = projectTypeSlugs.map((slug) => ({
  slug,
  name: projectTypeDefinitions[slug].name,
}));

export const projectTypeBySlug = new Map(
  projectTypes.map((type) => [type.slug, type] as const),
);

export function getProjectType(slug: string): ProjectType {
  const type = projectTypeBySlug.get(slug);
  if (!type) {
    throw new Error(`Unknown project type: ${slug}`);
  }
  return type;
}
