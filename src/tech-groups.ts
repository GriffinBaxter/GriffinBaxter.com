export interface TechGroup {
  slug: string;
  name: string;
  categorySlugs: string[];
  dotClass: string;
}

export const techGroups: TechGroup[] = [
  {
    slug: "c",
    name: "C / C++",
    categorySlugs: ["c", "cpp"],
    dotClass: "bg-base-content/40",
  },
  {
    slug: "gdscript",
    name: "GDScript",
    categorySlugs: ["gdscript"],
    dotClass: "bg-neutral",
  },
  {
    slug: "html-css",
    name: "HTML / CSS",
    categorySlugs: ["html", "css"],
    dotClass: "bg-error",
  },
  {
    slug: "java",
    name: "Java",
    categorySlugs: ["java"],
    dotClass: "bg-accent",
  },
  {
    slug: "javascript",
    name: "JavaScript / TypeScript",
    categorySlugs: ["javascript", "typescript"],
    dotClass: "bg-warning",
  },
  {
    slug: "kotlin",
    name: "Kotlin",
    categorySlugs: ["kotlin"],
    dotClass: "bg-secondary",
  },
  {
    slug: "python",
    name: "Python",
    categorySlugs: ["python"],
    dotClass: "bg-info",
  },
  {
    slug: "sql",
    name: "SQL",
    categorySlugs: ["sql"],
    dotClass: "bg-success",
  },
];

export const techGroupBySlug = new Map(
  techGroups.map((group) => [group.slug, group] as const),
);

export const categoryToTechGroup = new Map<string, TechGroup>();

for (const group of techGroups) {
  for (const categorySlug of group.categorySlugs) {
    categoryToTechGroup.set(categorySlug, group);
  }
}

export function getTechGroup(slug: string): TechGroup {
  const group = techGroupBySlug.get(slug);

  if (!group) {
    throw new Error(`Unknown tech group: ${slug}`);
  }

  return group;
}
