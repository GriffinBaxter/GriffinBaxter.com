import fs from "node:fs";
import path from "node:path";
import { Marked, type Tokens } from "marked";
import { z } from "zod";
import type { PostDetails, ProjectLink } from "./models";
import { uploadThingUrl } from "./images";
import {
  applyPendingOverrides,
  getContentDir,
  isLocalContent,
} from "./content-source";
import { recentProjectBadge, sortProjectsByActivity } from "./project-activity";
import { parseNzDate } from "./format";
import { readFrontmatterFile } from "./frontmatter";
import { getProjectType, projectTypeSlugs } from "./project-types";
import { getTech, techSlugs } from "./tech-groups";

export interface ProjectPost {
  project: PostDetails;
  html: string;
  gallery: string[];
  links: ProjectLink[];
}

export const projectContexts = [
  "Personal project",
  "Game jam",
  "University coursework",
  "University research project",
] as const;

const linkSchema = z.object({
  label: z.string().min(1),
  url: z.url(),
});

const uniqueStrings = (values: string[]) =>
  new Set(values).size === values.length;

const frontmatterSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(1),
    period: z.string().min(1).optional(),
    context: z.enum(projectContexts),
    date: z
      .union([z.string(), z.date()])
      .refine(
        (date) => !Number.isNaN(parseNzDate(date).getTime()),
        "Expected a valid date",
      )
      .transform((date) => parseNzDate(date).toISOString()),
    updated: z
      .union([z.string(), z.date()])
      .refine(
        (date) => !Number.isNaN(parseNzDate(date).getTime()),
        "Expected a valid date",
      )
      .transform((date) => parseNzDate(date).toISOString())
      .optional(),
    featuredImage: z.string().min(1),
    types: z
      .array(z.enum(projectTypeSlugs))
      .min(1)
      .refine(uniqueStrings, "Duplicate project types are not allowed"),
    tech: z
      .array(z.enum(techSlugs))
      .min(1)
      .refine(uniqueStrings, "Duplicate tech entries are not allowed"),
    links: z.array(linkSchema).optional(),
    gallery: z.array(z.string().min(1)).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.updated && Date.parse(data.updated) < Date.parse(data.date)) {
      ctx.addIssue({
        code: "custom",
        path: ["updated"],
        message: "Updated date must be on or after the published date",
      });
    }
  });

function renderMarkdown(markdown: string): string {
  const instance = new Marked();

  instance.use({
    renderer: {
      link(
        this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } },
        token: Tokens.Link,
      ) {
        const text = this.parser.parseInline(token.tokens);
        const target = token.href.startsWith("http")
          ? ' target="_blank" rel="noreferrer noopener"'
          : "";
        return `<a href="${token.href}"${target}>${text}</a>`;
      },
      image(token: Tokens.Image) {
        const src = token.href.startsWith("ut:")
          ? uploadThingUrl(token.href.slice(3))
          : token.href.startsWith("local:")
            ? uploadThingUrl(token.href)
            : token.href;
        return `<img src="${src}" alt="${token.text || "Post image"}" loading="lazy" decoding="async" />`;
      },
      hr() {
        return "<hr />";
      },
    },
  });

  return instance.parse(markdown) as string;
}

let cachedContent: ProjectPost[] | null = null;
let cachedBySlug: Map<string, ProjectPost> | null = null;

function getContent(): ProjectPost[] {
  const useCache = !isLocalContent();
  if (useCache && cachedContent) return cachedContent;
  const contentDir = getContentDir();
  if (!fs.existsSync(contentDir)) {
    throw new Error(`Markdown content directory not found: ${contentDir}`);
  }

  const fileNames = fs
    .readdirSync(contentDir)
    .filter((fileName) => /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/u.test(fileName));

  if (fileNames.length === 0) {
    throw new Error(`No Markdown files found in ${contentDir}`);
  }

  const now = Date.now();
  const content = fileNames
    .map((fileName) => {
      const slug = fileName.slice(0, -3);
      const parsed = readFrontmatterFile(
        path.join(contentDir, fileName),
        fileName,
      );
      const rawData = parsed.data;
      if (!rawData || typeof rawData !== "object" || Array.isArray(rawData)) {
        throw new Error(
          `Invalid frontmatter in ${fileName}: expected a mapping`,
        );
      }
      const overridden = applyPendingOverrides(
        slug,
        rawData as Record<string, unknown>,
        parsed.content,
      );
      const result = frontmatterSchema.safeParse(overridden.data);

      if (!result.success) {
        const issues = result.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; ");
        throw new Error(`Invalid frontmatter in ${fileName}: ${issues}`);
      }

      if (!overridden.content.trim()) {
        throw new Error(`Markdown body is empty in ${fileName}`);
      }

      const {
        gallery,
        types,
        tech,
        links: frontmatterLinks,
        summary,
        ...metadata
      } = result.data;
      const html = renderMarkdown(overridden.content);
      if (!html.trim()) {
        throw new Error(`Markdown rendered to empty content in ${fileName}`);
      }
      const badge = recentProjectBadge(metadata.date, metadata.updated, now);
      return {
        project: {
          slug,
          ...metadata,
          summary,
          tech: tech.map((item) => getTech(item)),
          types: types.map((item) => getProjectType(item)),
          badge,
        },
        html,
        gallery,
        links: frontmatterLinks ?? [],
      };
    })
    .sort((a, b) => sortProjectsByActivity(a.project, b.project));

  if (useCache) {
    cachedContent = content;
    cachedBySlug = new Map(content.map((post) => [post.project.slug, post]));
  }
  return content;
}

export function getAllProjects(): PostDetails[] {
  return getContent().map(({ project }) => project);
}

export function getProjectSlugs(): string[] {
  return getContent().map(({ project }) => project.slug);
}

export function getProject(slug: string): ProjectPost | null {
  if (cachedBySlug) return cachedBySlug.get(slug) ?? null;
  return getContent().find((post) => post.project.slug === slug) ?? null;
}
