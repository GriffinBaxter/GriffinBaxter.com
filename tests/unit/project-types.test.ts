import { describe, expect, it } from "vitest";
import {
  getProjectType,
  projectTypes,
  projectTypeSlugs,
} from "../../src/project-types";

describe("project types", () => {
  it("keeps the agreed order and rejects legacy names", () => {
    expect(projectTypeSlugs).toEqual(["web", "games", "tools", "rendering"]);
    expect(projectTypes.map((type) => type.name)).toEqual([
      "Web",
      "Games",
      "Tools",
      "Rendering",
    ]);
    expect(getProjectType("rendering").name).toBe("Rendering");
    expect(() => getProjectType("graphics")).toThrow(/Unknown project type/);
  });
});
