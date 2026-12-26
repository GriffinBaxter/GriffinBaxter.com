import { afterEach, describe, expect, it, vi } from "vitest";
import { isLocalPreviewMode } from "../../src/images";

async function loadImages(env: Record<string, string>) {
  vi.resetModules();
  for (const [key, value] of Object.entries(env)) {
    vi.stubEnv(key, value);
  }
  return import("../../src/images");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("image URLs", () => {
  it("requires both local source and a non-production environment", () => {
    expect(isLocalPreviewMode("local", "production")).toBe(false);
    expect(isLocalPreviewMode("local", "development")).toBe(true);
    expect(isLocalPreviewMode("remote", "development")).toBe(false);
    expect(isLocalPreviewMode(undefined, "development")).toBe(false);
  });

  it("uses local media routes in local preview", async () => {
    const images = await loadImages({
      NEXT_PUBLIC_CONTENT_SOURCE: "local",
      NEXT_PUBLIC_UPLOADTHING_APP_ID: "app",
    });
    expect(images.isLocalPreview).toBe(true);
    expect(images.uploadThingUrl("local:media/a.png")).toBe(
      "/content-media/media/a.png",
    );
    expect(images.uploadThingUrl("abc")).toBe("/content-media/by-id/abc");
  });

  it("uses UploadThing URLs outside local preview", async () => {
    const images = await loadImages({
      NEXT_PUBLIC_CONTENT_SOURCE: "",
      NEXT_PUBLIC_UPLOADTHING_APP_ID: "app",
    });
    expect(images.isLocalPreview).toBe(false);
    expect(images.uploadThingUrl("abc")).toBe("https://app.ufs.sh/f/abc");
  });

  it("returns an empty URL when the UploadThing app id is missing", async () => {
    const images = await loadImages({
      NEXT_PUBLIC_CONTENT_SOURCE: "",
      NEXT_PUBLIC_UPLOADTHING_APP_ID: "",
    });
    expect(images.uploadThingUrl("abc")).toBe("");
  });
});
