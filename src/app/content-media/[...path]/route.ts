import fs from "node:fs";
import path from "node:path";
import {
  getContentDir,
  isLocalContent,
  readMediaMap,
} from "../../../content-source";

export const dynamic = "force-dynamic";

const contentTypes: Record<string, string> = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!isLocalContent()) return new Response("Not found", { status: 404 });

  const contentDir = getContentDir();
  const mediaRoot = path.resolve(contentDir, "media");
  const { path: segments } = await params;
  let relative: string;

  if (segments[0] === "by-id") {
    if (segments.length !== 2)
      return new Response("Not found", { status: 404 });
    const id = decodeURIComponent(segments[1] ?? "");
    const entry = readMediaMap().images.find((image) => image.id === id);
    if (!entry) return new Response("Not found", { status: 404 });
    relative = entry.file;
  } else {
    relative = segments.map((segment) => decodeURIComponent(segment)).join("/");
  }

  const normalized = path.normalize(relative).replaceAll("\\", "/");
  if (!normalized.startsWith("media/") || normalized.startsWith("media/old/")) {
    return new Response("Not found", { status: 404 });
  }

  const fullPath = path.resolve(contentDir, normalized);
  if (!fullPath.startsWith(`${mediaRoot}${path.sep}`)) {
    return new Response("Not found", { status: 404 });
  }
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(fs.readFileSync(fullPath)), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type":
        contentTypes[path.extname(fullPath).toLowerCase()] ??
        "application/octet-stream",
    },
  });
}
