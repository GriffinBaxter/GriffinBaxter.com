import { describe, expect, it } from "vitest";
import { escapeHtml, serializeJsonLd } from "../../src/html";
import { renderMarkdown } from "../../src/markdown";

describe("HTML helpers", () => {
  it("escapes attribute-sensitive characters", () => {
    expect(escapeHtml(`a & "b" 'c' <d>`)).toBe(
      "a &amp; &quot;b&quot; &#39;c&#39; &lt;d&gt;",
    );
  });

  it("serializes JSON-LD without closing script tags", () => {
    const data = { title: "</script><script>alert(1)</script>" };
    const serialized = serializeJsonLd(data);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(JSON.parse(serialized)).toEqual(data);
  });
});

describe("renderMarkdown", () => {
  it("escapes link attributes and opens web links in a new tab", () => {
    const html = renderMarkdown(`[docs](https://example.com/a?x=1&y="2")`);
    expect(html).toContain(
      `href="https://example.com/a?x=1&amp;y=&quot;2&quot;"`,
    );
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer noopener"');
  });

  it("drops unsafe link schemes", () => {
    const html = renderMarkdown("[click](javascript:alert(1))");
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("click");
  });

  it("escapes image attributes and rejects unsafe image sources", () => {
    const safe = renderMarkdown('![alt "quote"](/image.png)');
    expect(safe).toContain('src="/image.png"');
    expect(safe).toContain('alt="alt &quot;quote&quot;"');

    const unsafe = renderMarkdown("![bad](javascript:alert(1))");
    expect(unsafe).not.toContain("<img");
    expect(unsafe).toContain("bad");
  });

  it("keeps trusted raw HTML such as YouTube iframes", () => {
    const html = renderMarkdown(
      '<iframe src="https://www.youtube.com/embed/example" title="YouTube video player"></iframe>',
    );
    expect(html).toContain("<iframe ");
    expect(html).toContain("https://www.youtube.com/embed/example");
  });
});
