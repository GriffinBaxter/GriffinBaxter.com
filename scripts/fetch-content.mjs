import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const TARGET_DIR = path.join(process.cwd(), "src", "content");
const CONTENT_REPO = process.env.CONTENT_REPO ?? "";
const CONTENT_PAT = process.env.CONTENT_PAT ?? "";
const CONTENT_REF = process.env.CONTENT_REF || "main";

async function fetchTarball() {
  if (!CONTENT_REPO) throw new Error("CONTENT_REPO is not set");
  if (!CONTENT_PAT) throw new Error("CONTENT_PAT is not set");

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "griffinbaxter-content-fetcher",
  };
  const apiOrigin = "https://api.github.com";
  let url = `${apiOrigin}/repos/${CONTENT_REPO}/tarball/${encodeURIComponent(CONTENT_REF)}`;
  let response;

  for (let redirects = 0; redirects < 5; redirects += 1) {
    const requestHeaders = new Headers(headers);
    if (new URL(url).origin === apiOrigin) {
      requestHeaders.set("Authorization", `Bearer ${CONTENT_PAT}`);
    }
    response = await fetch(url, {
      headers: requestHeaders,
      redirect: "manual",
    });
    if (![301, 302, 303, 307, 308].includes(response.status)) break;
    const location = response.headers.get("location");
    if (!location) throw new Error("GitHub tarball redirect had no location");
    await response.body?.cancel();
    const nextUrl = new URL(location, url);
    if (nextUrl.protocol !== "https:") {
      throw new Error(
        `GitHub tarball redirect must use HTTPS: ${nextUrl.href}`,
      );
    }
    url = nextUrl.href;
  }

  if (!response?.ok) {
    throw new Error(
      `GitHub tarball error (${String(response?.status)} ${response?.statusText ?? ""}): ${String(await response?.text())}`,
    );
  }

  return Buffer.from(await response.arrayBuffer());
}

async function main() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gb-content-"));
  try {
    const archive = await fetchTarball();
    const archivePath = path.join(tempDir, "content.tar.gz");
    const extractDir = path.join(tempDir, "content");
    fs.mkdirSync(extractDir, { recursive: true });
    fs.writeFileSync(archivePath, archive);

    execFileSync(
      "tar",
      ["-xzf", archivePath, "-C", extractDir, "--strip-components=1"],
      { stdio: "pipe" },
    );

    const markdownFiles = fs
      .readdirSync(extractDir)
      .filter(
        (name) =>
          name === "_site.md" || /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/u.test(name),
      );
    if (markdownFiles.length === 0) {
      throw new Error(
        `No Markdown files found in ${CONTENT_REPO}@${CONTENT_REF}`,
      );
    }

    const contents = markdownFiles.map((name) => ({
      name,
      content: fs.readFileSync(path.join(extractDir, name), "utf8"),
    }));

    fs.mkdirSync(TARGET_DIR, { recursive: true });
    for (const file of contents) {
      fs.writeFileSync(path.join(TARGET_DIR, file.name), file.content, "utf8");
    }

    const currentFiles = new Set(markdownFiles);
    const staleFiles = fs
      .readdirSync(TARGET_DIR)
      .filter((name) => name.endsWith(".md") && !currentFiles.has(name));
    for (const file of staleFiles) {
      fs.rmSync(path.join(TARGET_DIR, file));
    }

    console.log(
      `Downloaded ${String(contents.length)} files from ${CONTENT_REPO}@${CONTENT_REF} and removed ${String(staleFiles.length)} stale files from ${TARGET_DIR}`,
    );
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (error) {
  console.error("[fetch-content] Fatal error:", error);
  process.exitCode = 1;
}
