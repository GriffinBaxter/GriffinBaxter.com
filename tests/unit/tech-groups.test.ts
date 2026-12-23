import { describe, expect, it } from "vitest";
import {
  getTechFilterGroup,
  techDefinitions,
  techGroups,
} from "../../src/tech-groups";

describe("tech filter groups", () => {
  it("maps every tech to its projects filter group", () => {
    expect(getTechFilterGroup("typescript").slug).toBe("javascript");
    expect(getTechFilterGroup("javascript").slug).toBe("javascript");
    expect(getTechFilterGroup("html").slug).toBe("html-css");
    expect(getTechFilterGroup("css").slug).toBe("html-css");
    expect(getTechFilterGroup("cpp").slug).toBe("c");

    for (const techSlug of Object.keys(techDefinitions)) {
      const group = getTechFilterGroup(techSlug);
      expect(group.techSlugs).toContain(techSlug);
      expect(techGroups).toContain(group);
    }
  });

  it("rejects unknown tech slugs", () => {
    expect(() => getTechFilterGroup("rust")).toThrow(
      /Unknown tech filter group for tech: rust/,
    );
  });
});
