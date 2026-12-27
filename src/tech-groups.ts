import type { Tech } from "./models";

export const techDefinitions = {
  c: { name: "C" },
  cpp: { name: "C++" },
  gdscript: { name: "GDScript" },
  html: { name: "HTML" },
  css: { name: "CSS" },
  java: { name: "Java" },
  javascript: { name: "JavaScript" },
  typescript: { name: "TypeScript" },
  kotlin: { name: "Kotlin" },
  powershell: { name: "PowerShell" },
  python: { name: "Python" },
  sql: { name: "SQL" },
} as const;

export type TechSlug = keyof typeof techDefinitions;

export const techSlugs = Object.keys(techDefinitions) as [
  TechSlug,
  ...TechSlug[],
];

const techBySlug = new Map<string, Tech>(
  (Object.entries(techDefinitions) as [TechSlug, { name: string }][]).map(
    ([slug, definition]) => [slug, { slug, name: definition.name }],
  ),
);

export function getTech(slug: string): Tech {
  const tech = techBySlug.get(slug);
  if (!tech) {
    throw new Error(`Unknown tech: ${slug}`);
  }
  return tech;
}

export interface TechGroup {
  slug: string;
  name: string;
  techSlugs: string[];
  dotClass: string;
}

export const techGroups: TechGroup[] = [
  {
    slug: "c",
    name: "C / C++",
    techSlugs: ["c", "cpp"],
    dotClass: "site-filter-dot--c",
  },
  {
    slug: "gdscript",
    name: "GDScript",
    techSlugs: ["gdscript"],
    dotClass: "site-filter-dot--gdscript",
  },
  {
    slug: "html-css",
    name: "HTML / CSS",
    techSlugs: ["html", "css"],
    dotClass: "site-filter-dot--html-css",
  },
  {
    slug: "java",
    name: "Java",
    techSlugs: ["java"],
    dotClass: "site-filter-dot--java",
  },
  {
    slug: "javascript",
    name: "JavaScript / TypeScript",
    techSlugs: ["javascript", "typescript"],
    dotClass: "site-filter-dot--javascript",
  },
  {
    slug: "kotlin",
    name: "Kotlin",
    techSlugs: ["kotlin"],
    dotClass: "site-filter-dot--kotlin",
  },
  {
    slug: "powershell",
    name: "PowerShell",
    techSlugs: ["powershell"],
    dotClass: "site-filter-dot--powershell",
  },
  {
    slug: "python",
    name: "Python",
    techSlugs: ["python"],
    dotClass: "site-filter-dot--python",
  },
  {
    slug: "sql",
    name: "SQL",
    techSlugs: ["sql"],
    dotClass: "site-filter-dot--sql",
  },
];

export const techGroupBySlug = new Map(
  techGroups.map((group) => [group.slug, group] as const),
);

const techGroupByTechSlug = new Map<string, TechGroup>(
  techGroups.flatMap((group) =>
    group.techSlugs.map((techSlug) => [techSlug, group] as const),
  ),
);

export function getTechFilterGroup(techSlug: string): TechGroup {
  const group = techGroupByTechSlug.get(techSlug);
  if (!group) {
    throw new Error(`Unknown tech filter group for tech: ${techSlug}`);
  }
  return group;
}
