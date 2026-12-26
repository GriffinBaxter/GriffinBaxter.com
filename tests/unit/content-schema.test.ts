import { describe, expect, it } from "vitest";
import { projectFrontmatterSchema } from "../../src/project-content";
import { siteProfileSchema } from "../../src/site-profile";

const validProject = {
  title: "Example",
  summary: "Summary",
  context: "Personal project",
  date: "2026-06-15T12:00:00",
  featuredImage: "image",
  types: ["web"],
  tech: ["typescript"],
};

const validProfile = {
  name: "Example Person",
  role: "Software Engineer",
  location: "Christchurch, New Zealand",
  intro: "Intro text.",
  socials: [{ label: "GitHub", url: "https://example.com" }],
};

describe("content schemas", () => {
  it("accepts valid project frontmatter and normalises dates", () => {
    const result = projectFrontmatterSchema.parse(validProject);
    expect(result.date).toBe("2026-06-15T00:00:00.000Z");
    expect(result.gallery).toEqual([]);
  });

  it("rejects unknown project fields and invalid dates", () => {
    expect(
      projectFrontmatterSchema.safeParse({
        ...validProject,
        updatedd: "2026-06-16T12:00:00",
      }).success,
    ).toBe(false);
    expect(
      projectFrontmatterSchema.safeParse({
        ...validProject,
        date: "2026-02-30T12:00:00",
      }).success,
    ).toBe(false);
    expect(
      projectFrontmatterSchema.safeParse({
        ...validProject,
        date: "next Tuesday",
      }).success,
    ).toBe(false);
    expect(
      projectFrontmatterSchema.safeParse({
        ...validProject,
        updated: "2026-05-01T12:00:00",
      }).success,
    ).toBe(false);
  });

  it("accepts ISO timestamps with explicit offsets", () => {
    const result = projectFrontmatterSchema.parse({
      ...validProject,
      date: "2026-06-15T12:00:00+12:00",
    });
    expect(result.date).toBe("2026-06-15T00:00:00.000Z");
  });

  it("validates profile frontmatter strictly", () => {
    expect(siteProfileSchema.safeParse(validProfile).success).toBe(true);
    expect(
      siteProfileSchema.safeParse({ ...validProfile, extra: "field" }).success,
    ).toBe(false);
  });
});
