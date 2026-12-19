import type { SiteProject } from "./site-data";

export interface SiteSearchProject {
  slug: string;
  title: string;
  summary: string;
  context: string;
  featuredImage: string;
  year: string;
  dateLabel: string;
  activity: number;
  types: { name: string; slug: string }[];
  tech: { name: string; slug: string }[];
}

export interface SiteSearchIndex {
  projects: SiteSearchProject[];
  recentSlugs: string[];
}

const typeAliases: Record<string, string> = {
  game: "games",
  games: "games",
  gaming: "games",
  tool: "tools",
  tools: "tools",
  utility: "tools",
  utilities: "tools",
  web: "web",
  website: "web",
  graphics: "rendering",
  render: "rendering",
  renderer: "rendering",
  rendering: "rendering",
};

const stopWords = new Set([
  "a",
  "an",
  "and",
  "anything",
  "about",
  "for",
  "from",
  "i",
  "in",
  "is",
  "me",
  "my",
  "of",
  "on",
  "or",
  "project",
  "projects",
  "show",
  "something",
  "the",
  "to",
  "what",
  "with",
  "work",
]);

export interface ParsedSearch {
  year: string | null;
  typeSlug: string | null;
  search: string;
}

export function parseSearch(query: string): ParsedSearch {
  const words = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  const year = words.find((word) => /^20\d{2}$/u.test(word)) ?? null;
  const typeSlug = words.map((word) => typeAliases[word]).find(Boolean) ?? null;
  const search = words
    .filter(
      (word) =>
        !stopWords.has(word) &&
        !typeAliases[word] &&
        word !== year &&
        !["recent", "recently", "latest", "updated", "changed"].includes(word),
    )
    .join(" ");
  return { year, typeSlug, search };
}

export function buildSearchIndex(
  projects: SiteProject[],
  recentSlugs: string[],
): SiteSearchIndex {
  return {
    projects: projects.map((project) => ({
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      context: project.context,
      featuredImage: project.featuredImage,
      year: project.year,
      dateLabel: project.dateLabel,
      activity: project.activity,
      types: project.types.map((type) => ({
        name: type.name,
        slug: type.slug,
      })),
      tech: project.tech.map((tech) => ({
        name: tech.name,
        slug: tech.slug,
      })),
    })),
    recentSlugs,
  };
}
