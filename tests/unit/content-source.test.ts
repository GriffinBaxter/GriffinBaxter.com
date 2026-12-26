import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyPendingOverrides } from "../../src/content-source";

let tempDir: string | null = null;

afterEach(() => {
  vi.unstubAllEnvs();
  if (tempDir) {
    fs.rmSync(tempDir, { recursive: true, force: true });
    tempDir = null;
  }
});

function setupMediaMap(images: unknown[]) {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gb-content-test-"));
  fs.writeFileSync(
    path.join(tempDir, "media-map.json"),
    JSON.stringify({ version: 2, images }),
  );
  vi.stubEnv("CONTENT_SOURCE", "local");
  vi.stubEnv("LOCAL_CONTENT_DIR", tempDir);
}

describe("applyPendingOverrides", () => {
  it("overlays featured, gallery and inline pending images", () => {
    setupMediaMap([
      {
        id: null,
        file: "media/featured.png",
        sha256: "x",
        post: "demo",
        role: "featured",
      },
      {
        id: null,
        file: "media/gallery.png",
        sha256: "x",
        post: "demo",
        role: "gallery",
        index: 2,
      },
      {
        id: null,
        file: "media/inline.png",
        sha256: "x",
        post: "demo",
        role: "inline",
        index: 1,
      },
    ]);

    const result = applyPendingOverrides(
      "demo",
      { featuredImage: "old", gallery: ["existing"] },
      "Intro ![img](ut:abc) and ![img](ut:def)",
    );

    expect(result.data.featuredImage).toBe("local:media/featured.png");
    expect(result.data.gallery).toEqual([
      "existing",
      "local:media/gallery.png",
    ]);
    expect(result.content).toBe(
      "Intro ![img](local:media/inline.png) and ![img](ut:def)",
    );
  });

  it("appends pending gallery entries beyond the current gallery length in index order", () => {
    setupMediaMap([
      {
        id: null,
        file: "media/third.png",
        sha256: "x",
        post: "demo",
        role: "gallery",
        index: 3,
      },
      {
        id: null,
        file: "media/second.png",
        sha256: "x",
        post: "demo",
        role: "gallery",
        index: 2,
      },
    ]);

    const result = applyPendingOverrides(
      "demo",
      { featuredImage: "old", gallery: ["existing"] },
      "Body",
    );

    expect(result.data.gallery).toEqual([
      "existing",
      "local:media/second.png",
      "local:media/third.png",
    ]);
  });
});
