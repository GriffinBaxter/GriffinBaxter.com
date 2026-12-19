import { describe, expect, it } from "vitest";
import { buildSearchIndex, parseSearch } from "../../src/site-search";
import type { SiteProject } from "../../src/site-data";

function makeProject(overrides: Partial<SiteProject> = {}): SiteProject {
  return {
    slug: "example-project",
    title: "Example Project",
    summary: "A sample project summary.",
    context: "Personal project",
    featuredImage: "image-id",
    date: "2026-01-01T00:00:00.000Z",
    badge: null,
    tech: [{ slug: "typescript", name: "TypeScript" }],
    types: [
      { slug: "web", name: "Web" },
      { slug: "tools", name: "Tools" },
    ],
    year: "2026",
    dateLabel: "2026",
    activity: Date.parse("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

describe("parseSearch", () => {
  it("extracts years, type aliases and meaningful search words", () => {
    expect(parseSearch("recent graphics project from 2025")).toEqual({
      year: "2025",
      typeSlug: "rendering",
      search: "",
    });
    expect(parseSearch("show me a game")).toEqual({
      year: null,
      typeSlug: "games",
      search: "",
    });
    expect(parseSearch("Godot 2024")).toEqual({
      year: "2024",
      typeSlug: null,
      search: "godot",
    });
  });
});

describe("buildSearchIndex", () => {
  it("keeps only compact search fields and preserves recent slugs", () => {
    const index = buildSearchIndex([makeProject()], ["example-project"]);
    expect(index.recentSlugs).toEqual(["example-project"]);
    expect(index.projects).toEqual([
      {
        slug: "example-project",
        title: "Example Project",
        summary: "A sample project summary.",
        context: "Personal project",
        featuredImage: "image-id",
        year: "2026",
        dateLabel: "2026",
        activity: Date.parse("2026-01-01T00:00:00.000Z"),
        types: [
          { slug: "web", name: "Web" },
          { slug: "tools", name: "Tools" },
        ],
        tech: [{ slug: "typescript", name: "TypeScript" }],
      },
    ]);
    expect(index.projects[0]).not.toHaveProperty("date");
    expect(index.projects[0]).not.toHaveProperty("updated");
    expect(index.projects[0]).not.toHaveProperty("badge");
  });
});
