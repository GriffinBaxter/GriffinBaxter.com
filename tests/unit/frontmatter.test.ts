import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "../../src/frontmatter";

describe("parseFrontmatter", () => {
  it("parses LF and CRLF frontmatter and normalizes the body", () => {
    const lf = parseFrontmatter(
      "---\ntitle: Example\nitems:\n  - one\n  - two\n---\n\nBody text.\n",
      "example.md",
    );
    const crlf = parseFrontmatter(
      "---\r\ntitle: Example\r\nitems:\r\n  - one\r\n  - two\r\n---\r\n\r\nBody text.\r\n",
      "example.md",
    );

    expect(lf.data).toEqual({ title: "Example", items: ["one", "two"] });
    expect(crlf.data).toEqual(lf.data);
    expect(lf.content).toBe("\nBody text.\n");
    expect(crlf.content).toBe(lf.content);
  });

  it("parses quoted values, URLs, hashes, nested objects and BOM", () => {
    const source = `\uFEFF---
title: "Example: Part #1"
url: https://example.com/a:b?x=1#hash
links:
  - label: "GitHub repo"
    url: https://example.com/repo
nested:
  enabled: true
  count: 2
---
Body
`;
    const parsed = parseFrontmatter(source, "example.md");

    expect(parsed.data).toEqual({
      title: "Example: Part #1",
      url: "https://example.com/a:b?x=1#hash",
      links: [{ label: "GitHub repo", url: "https://example.com/repo" }],
      nested: { enabled: true, count: 2 },
    });
    expect(parsed.content).toBe("Body\n");
  });

  it("supports empty frontmatter and keeps later horizontal rules in the body", () => {
    expect(parseFrontmatter("---\n---\nBody\n---\nMore\n", "empty.md")).toEqual(
      {
        data: {},
        content: "Body\n---\nMore\n",
      },
    );
  });

  it("rejects missing delimiters and malformed YAML", () => {
    expect(() => parseFrontmatter("No frontmatter\n", "missing.md")).toThrow(
      /missing opening ---/,
    );
    expect(() =>
      parseFrontmatter("---\ntitle: Example\nBody\n", "unclosed.md"),
    ).toThrow(/missing closing ---/);
    expect(() =>
      parseFrontmatter("---\ntitle: [unclosed\n---\nBody\n", "bad-yaml.md"),
    ).toThrow(/Invalid frontmatter in bad-yaml.md/);
  });
});
