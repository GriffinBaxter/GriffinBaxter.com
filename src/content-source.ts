import fs from "node:fs";
import path from "node:path";

export interface MediaMapEntry {
  id: string | null;
  file: string;
  sha256: string;
  post: string;
  role: "featured" | "gallery" | "inline";
  index?: number;
}

export interface MediaMap {
  version: number;
  images: MediaMapEntry[];
}

const roleOrder = { featured: 0, gallery: 1, inline: 2 };

export function isLocalContent(): boolean {
  return (
    process.env.CONTENT_SOURCE === "local" &&
    process.env.NODE_ENV !== "production"
  );
}

export function getContentDir(): string {
  if (isLocalContent()) {
    const directory = process.env.LOCAL_CONTENT_DIR;
    if (!directory) {
      throw new Error(
        "LOCAL_CONTENT_DIR is required when CONTENT_SOURCE is local",
      );
    }
    return path.resolve(directory);
  }
  const contentDir = process.env.CONTENT_DIR;
  if (contentDir) return path.resolve(contentDir);
  return path.join(process.cwd(), "src", "content");
}

export function readMediaMap(): MediaMap {
  const mapPath = path.join(getContentDir(), "media-map.json");
  if (!fs.existsSync(mapPath)) {
    throw new Error(`Media map not found: ${mapPath}`);
  }
  return JSON.parse(fs.readFileSync(mapPath, "utf8")) as MediaMap;
}

export function applyPendingOverrides(
  slug: string,
  data: Record<string, unknown>,
  content: string,
): { data: Record<string, unknown>; content: string } {
  if (!isLocalContent()) return { data, content };

  const pending = readMediaMap()
    .images.filter((entry) => entry.id === null && entry.post === slug)
    .sort(
      (a, b) =>
        roleOrder[a.role] - roleOrder[b.role] ||
        (a.index ?? 0) - (b.index ?? 0),
    );
  if (pending.length === 0) return { data, content };

  const next = { ...data };
  let body = content;

  for (const entry of pending) {
    const local = `local:${entry.file}`;
    if (entry.role === "featured") {
      next.featuredImage = local;
    } else if (entry.role === "gallery") {
      const gallery: string[] = [];
      if (Array.isArray(next.gallery)) {
        for (const item of next.gallery) {
          if (typeof item === "string") gallery.push(item);
        }
      }
      const index = entry.index ?? 1;
      while (gallery.length < index) gallery.push("");
      gallery[index - 1] = local;
      next.gallery = gallery.filter((item) => item.length > 0);
    } else {
      let count = 0;
      const index = entry.index ?? 1;
      body = body.replace(/ut:[A-Za-z0-9]+/g, (match) => {
        count += 1;
        return count === index ? local : match;
      });
    }
  }

  return { data: next, content: body };
}
