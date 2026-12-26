import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

interface SitemapEntry {
  loc: string;
  lastmod: string | undefined;
}

function parseSitemap(xml: string): SitemapEntry[] {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/gu)].map((match) => {
    const body = match[1] ?? "";
    return {
      loc: /<loc>([^<]+)<\/loc>/u.exec(body)?.[1] ?? "",
      lastmod: /<lastmod>([^<]+)<\/lastmod>/u.exec(body)?.[1],
    };
  });
}

test("sitemap uses updated dates and the latest activity date", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const entries = parseSitemap(await response.text());
  const entryFor = (suffix: string) =>
    entries.find((entry) => entry.loc.endsWith(suffix));

  const latest = "2026-12-09T23:00:00.000Z";
  expect(entryFor("https://www.griffinbaxter.com")?.lastmod).toBe(latest);
  expect(entryFor("/projects")?.lastmod).toBe(latest);
  expect(entryFor("/projects/alpha-web")?.lastmod).toBe(latest);
  expect(entryFor("/projects/beta-game")?.lastmod).toBe(
    "2026-11-30T22:15:00.000Z",
  );
});

test("Person JSON-LD is derived from profile content", async ({ page }) => {
  await gotoFixture(page, "/");
  const scripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const first = scripts[0];
  expect(first).toBeDefined();
  const person = JSON.parse(first ?? "") as Record<string, unknown>;
  expect(person).toMatchObject({
    "@type": "Person",
    name: "Fixture Person",
    jobTitle: "Software Engineer",
    description:
      "Synthetic profile copy used by automated tests for layout and rendering checks.",
    address: "Christchurch, New Zealand",
    sameAs: ["https://example.com/github", "https://example.com/itch"],
  });
});

test("project metadata has a canonical URL and article tags", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");
  await expect(page).toHaveTitle("Alpha Web Project - Griffin Baxter");
  expect(
    await page.locator('link[rel="canonical"]').getAttribute("href"),
  ).toMatch(/\/projects\/alpha-web$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Alpha Web Project",
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "article",
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
});
