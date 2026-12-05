import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";
import { z } from "zod";
import type { PostDetails } from "./models";
import { uploadThingUrl } from "./images";
import { rawHtmlDivider } from "./components/divider";
import { parseNzDate } from "./format";

const CONTENT_DIR = path.join(process.cwd(), "src", "content");

export interface ProjectPost {
  project: PostDetails;
  html: string;
  gallery: string[];
}

const frontmatterSchema = z.object({
  title: z.string().min(1),
  excerpt: z.string().min(1),
  date: z
    .union([z.string(), z.date()])
    .refine(
      (date) => !Number.isNaN(parseNzDate(date).getTime()),
      "Expected a valid date",
    )
    .transform((date) => parseNzDate(date).toISOString()),
  featuredImage: z.string().min(1),
  categories: z.array(
    z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
    }),
  ),
  gallery: z.array(z.string().min(1)).default([]),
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
  if (cachedContent) return cachedContent;
  if (!fs.existsSync(CONTENT_DIR)) {
    throw new Error(`Markdown content directory not found: ${CONTENT_DIR}`);
  }

  const fileNames = fs
    .readdirSync(CONTENT_DIR)
    .filter((fileName) => fileName.endsWith(".md"));

  if (fileNames.length === 0) {
    throw new Error(`No Markdown files found in ${CONTENT_DIR}`);
  }

  cachedContent = fileNames
    .map((fileName) => {
      const slug = fileName.slice(0, -3);
      const { data, content } = matter(
        fs.readFileSync(path.join(CONTENT_DIR, fileName), "utf8"),
      );
      const result = frontmatterSchema.safeParse(data);

      if (!result.success) {
        const issues = result.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; ");
        throw new Error(`Invalid frontmatter in ${fileName}: ${issues}`);
      }

      if (!content.trim()) {
        throw new Error(`Markdown body is empty in ${fileName}`);
      }

      const html = renderMarkdown(content);
      if (!html.trim()) {
        throw new Error(`Markdown rendered to empty content in ${fileName}`);
      }

      const { gallery, ...metadata } = result.data;
      return {
        project: { slug, ...metadata },
        html,
        gallery,
      };
    })
    .sort((a, b) => Date.parse(b.project.date) - Date.parse(a.project.date));

  return cachedContent;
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
