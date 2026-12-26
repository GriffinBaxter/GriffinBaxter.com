import path from "node:path";

import { z } from "zod";
import { getContentDir, isLocalContent } from "./content-source";
import { readFrontmatterFile } from "./frontmatter";

export interface SiteSocial {
  label: string;
  url: string;
}

export interface SiteProfile {
  name: string;
  role: string;
  location: string;
  intro: string;
  bio: string[];
  socials: SiteSocial[];
}

export const siteProfileSchema = z
  .object({
    name: z.string().min(1),
    role: z.string().min(1),
    location: z.string().min(1),
    intro: z.string().min(1),
    socials: z
      .array(
        z.object({
          label: z.string().min(1),
          url: z.url(),
        }),
      )
      .min(1),
  })
  .strict();

let cached: SiteProfile | null = null;

export function getSiteProfile(): SiteProfile {
  if (cached && !isLocalContent()) return cached;

  const file = path.join(getContentDir(), "_site.md");
  const parsed = readFrontmatterFile(file, "_site.md");
  const result = siteProfileSchema.safeParse(parsed.data);
  if (!result.success) {
    const issues = result.error.issues
      .map(
        (issue) =>
          `${issue.path.length > 0 ? `${issue.path.join(".")}: ` : ""}${issue.message}`,
      )
      .join("; ");
    throw new Error(`Invalid frontmatter in _site.md: ${issues}`);
  }

  const bio = parsed.content
    .split(/\n\s*\n/u)
    .map((paragraph) => paragraph.replace(/\s+/gu, " ").trim())
    .filter(Boolean);

  if (bio.length === 0) {
    throw new Error("Markdown body is empty in _site.md");
  }

  const profile: SiteProfile = {
    ...result.data,
    bio,
  };
  if (!isLocalContent()) cached = profile;
  return profile;
}
