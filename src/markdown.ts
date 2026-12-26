import { Marked, type Tokens } from "marked";
import { escapeHtml } from "./html";
import { uploadThingUrl } from "./images";

const linkSchemes = new Set(["http:", "https:", "mailto:", "tel:"]);
const imageSchemes = new Set(["http:", "https:"]);

function schemeOf(value: string): string | null {
  const match = /^([a-zA-Z][a-zA-Z0-9+.-]*):/u.exec(value);
  const scheme = match?.[1];
  return scheme ? `${scheme.toLowerCase()}:` : null;
}

function safeUrl(value: string, allowedSchemes: Set<string>): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const scheme = schemeOf(trimmed);
  if (scheme) return allowedSchemes.has(scheme) ? trimmed : null;
  if (trimmed.startsWith("//")) return null;
  return trimmed;
}

function safeImageSource(href: string): string | null {
  if (href.startsWith("ut:")) {
    return uploadThingUrl(href.slice(3)) || null;
  }
  if (href.startsWith("local:")) {
    return uploadThingUrl(href) || null;
  }
  return safeUrl(href, imageSchemes);
}

export function renderMarkdown(markdown: string): string {
  const instance = new Marked();

  instance.use({
    renderer: {
      link(
        this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } },
        token: Tokens.Link,
      ) {
        const text = this.parser.parseInline(token.tokens);
        const href = safeUrl(token.href, linkSchemes);
        if (!href) return text;
        const scheme = schemeOf(href);
        const target =
          scheme === "http:" || scheme === "https:"
            ? ' target="_blank" rel="noreferrer noopener"'
            : "";
        return `<a href="${escapeHtml(href)}"${target}>${text}</a>`;
      },
      image(token: Tokens.Image) {
        const alt = token.text || "Post image";
        const src = safeImageSource(token.href);
        if (!src) return escapeHtml(alt);
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" />`;
      },
      hr() {
        return "<hr />";
      },
    },
  });

  return instance.parse(markdown) as string;
}
