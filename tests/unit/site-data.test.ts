import { describe, expect, it } from "vitest";
import { formatYear, parseNzDate } from "../../src/format";
import {
  projectActivityDate,
  recentProjectBadge,
  sortProjectsByActivity,
  sortProjectsByPublished,
} from "../../src/project-activity";
import type { PostDetails } from "../../src/models";

function makePost(overrides: Partial<PostDetails> = {}): PostDetails {
  return {
    slug: "post",
    title: "Post",
    summary: "Summary",
    context: "Personal project",
    featuredImage: "image",
    date: "2025-01-01T00:00:00.000Z",
    badge: null,
    tech: [],
    types: [],
    ...overrides,
  };
}

describe("New Zealand date parsing", () => {
  it("handles daylight saving and standard time", () => {
    expect(parseNzDate("2026-01-15T12:00:00").toISOString()).toBe(
      "2026-01-14T23:00:00.000Z",
    );
    expect(parseNzDate("2026-06-15T12:00:00").toISOString()).toBe(
      "2026-06-15T00:00:00.000Z",
    );
    expect(formatYear("2026-06-15T00:00:00.000Z")).toBe("2026");
  });

  it("accepts explicit ISO offsets and fractional seconds", () => {
    expect(parseNzDate("2026-06-15T12:00:00+12:00").toISOString()).toBe(
      "2026-06-15T00:00:00.000Z",
    );
    expect(parseNzDate("2026-06-15T00:00:00.500Z").toISOString()).toBe(
      "2026-06-15T00:00:00.500Z",
    );
    expect(parseNzDate("2026-06-15 12:00").toISOString()).toBe(
      "2026-06-15T00:00:00.000Z",
    );
  });

  it("rejects impossible dates and unrecognised formats", () => {
    for (const value of [
      "2026-02-30T12:00:00",
      "2026-13-01T12:00:00",
      "2026-06-15T25:00:00",
      "2026-06-15",
      "15 June 2026 12:00",
      "2026-02-30T00:00:00Z",
    ]) {
      expect(Number.isNaN(parseNzDate(value).getTime()), value).toBe(true);
    }
  });
});

describe("project activity", () => {
  it("uses the later of published and updated dates", () => {
    expect(
      projectActivityDate(
        makePost({
          date: "2025-01-01T00:00:00.000Z",
          updated: "2026-02-01T00:00:00.000Z",
        }),
      ),
    ).toBe(Date.parse("2026-02-01T00:00:00.000Z"));
  });

  it("assigns new and updated badges within the 60 day window", () => {
    const now = Date.parse("2026-03-01T00:00:00.000Z");
    expect(recentProjectBadge("2026-02-01T00:00:00.000Z", undefined, now)).toBe(
      "new",
    );
    expect(
      recentProjectBadge(
        "2025-01-01T00:00:00.000Z",
        "2026-02-15T00:00:00.000Z",
        now,
      ),
    ).toBe("updated");
    expect(
      recentProjectBadge(
        "2025-01-01T00:00:00.000Z",
        "2025-02-01T00:00:00.000Z",
        now,
      ),
    ).toBeNull();
  });

  it("sorts by activity and by published date", () => {
    const older = makePost({
      slug: "older",
      title: "Older",
      date: "2024-01-01T00:00:00.000Z",
    });
    const newer = makePost({
      slug: "newer",
      title: "Newer",
      date: "2026-01-01T00:00:00.000Z",
      updated: "2026-02-01T00:00:00.000Z",
    });
    const publishedLater = makePost({
      slug: "published-later",
      title: "Published later",
      date: "2025-06-01T00:00:00.000Z",
    });

    expect(
      [older, publishedLater, newer]
        .sort(sortProjectsByActivity)
        .map((p) => p.slug),
    ).toEqual(["newer", "published-later", "older"]);
    expect(
      [older, publishedLater, newer]
        .sort(sortProjectsByPublished)
        .map((p) => p.slug),
    ).toEqual(["newer", "published-later", "older"]);
  });
});
