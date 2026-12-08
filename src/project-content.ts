import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";
import { z } from "zod";
import type { PostDetails } from "./models";
import { uploadThingUrl } from "./images";
import {
  applyPendingOverrides,
  getContentDir,
  isLocalContent,
} from "./content-source";
import { recentProjectBadge, sortProjectsByActivity } from "./project-activity";
import { rawHtmlDivider } from "./components/divider";
import { parseNzDate } from "./format";
import { getProjectType, projectTypeSlugs } from "./project-types";

export interface ProjectPost {
  project: PostDetails;
  html: string;
  gallery: string[];
}

const frontmatterSchema = z
  .object({
    title: z.string().min(1),
    excerpt: z.string().min(1),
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
    categories: z.array(
      z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
      }),
    ),
    types: z
      .array(z.enum(projectTypeSlugs))
      .min(1)
      .refine(
        (types) => new Set(types).size === types.length,
        "Duplicate project types are not allowed",
      ),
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
        return `<a class="wrap-break-word underline underline-offset-4 text-blue-600 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300" href="${token.href}"${target}>${text}</a>`;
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
        return rawHtmlDivider;
      },
    },
  });

  return instance.parse(markdown) as string;
}

let cachedContent: ProjectPost[] | null = null;

function getContent(): ProjectPost[] {
  const useCache = !isLocalContent();
  if (useCache && cachedContent) return cachedContent;
  const contentDir = getContentDir();
  if (!fs.existsSync(contentDir)) {
    throw new Error(`Markdown content directory not found: ${contentDir}`);
  }

  const fileNames = fs
    .readdirSync(contentDir)
    .filter((fileName) => fileName.endsWith(".md"));

  if (fileNames.length === 0) {
    throw new Error(`No Markdown files found in ${contentDir}`);
  }

  const now = Date.now();
  const content = fileNames
    .map((fileName) => {
      const slug = fileName.slice(0, -3);
      const parsed = matter(
        fs.readFileSync(path.join(contentDir, fileName), "utf8"),
      );
      const overridden = applyPendingOverrides(
        slug,
        parsed.data,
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

      const html = renderMarkdown(overridden.content);
      if (!html.trim()) {
        throw new Error(`Markdown rendered to empty content in ${fileName}`);
      }

      const { gallery, types, ...metadata } = result.data;
      const badge = recentProjectBadge(metadata.date, metadata.updated, now);
      return {
        project: {
          slug,
          ...metadata,
          types: types.map((type) => getProjectType(type)),
          badge,
        },
        html,
        gallery,
      };
    })
    .sort((a, b) => sortProjectsByActivity(a.project, b.project));

  if (useCache) cachedContent = content;
  return content;
}

export function getAllProjects(): PostDetails[] {
  return getContent().map(({ project }) => project);
}

export function getProjectSlugs(): string[] {
  return getContent().map(({ project }) => project.slug);
}

export function getProject(slug: string): ProjectPost | null {
  return getContent().find(({ project }) => project.slug === slug) ?? null;
}
