import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test("search index loads lazily and keyboard slash opens search", async ({
  page,
}) => {
  let indexRequests = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/search-index.json") {
      indexRequests += 1;
    }
  });

  await gotoFixture(page, "/");
  expect(indexRequests).toBe(0);

  await page.keyboard.press("/");
  const input = page.getByPlaceholder("Search projects, tech, or year");
  await expect(input).toBeVisible();
  await expect.poll(() => indexRequests).toBe(1);

  await input.fill("tiny signal");
  await expect(page.locator(".site-search-item")).toHaveCount(1);
  await expect(page.locator(".site-search-item")).toContainText("Tiny Signal");
  await page.locator(".site-search-item").click();
  await expect(page).toHaveURL(/\/projects\/beta-game$/);
  await expect(page.locator(".site-project__head h1")).toHaveText(
    "Tiny Signal",
  );
});

test("text search ranks relevance ahead of recency", async ({ page }) => {
  await gotoFixture(page, "/");
  await page.keyboard.press("/");
  const input = page.getByPlaceholder("Search projects, tech, or year");
  await expect(input).toBeVisible();
  await input.fill("fixture");
  await expect(page.locator(".site-search-item").first()).toContainText(
    "Delta Renderer",
  );
});

test("search focus stays inside the dialog while the index loads", async ({
  page,
}) => {
  const gate = Promise.withResolvers<boolean>();
  await page.route("**/search-index.json", async (route) => {
    await gate.promise;
    await route.continue();
  });

  await gotoFixture(page, "/");
  await page.getByRole("button", { name: "Search projects" }).click();
  const dialog = page.locator(".site-search-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeFocused();
  expect(
    await page
      .locator(".site-top")
      .evaluate((element) => element.closest("[inert]") !== null),
  ).toBe(true);

  gate.resolve(true);
  await expect(page.locator(".site-search-input")).toBeFocused();
});

test("search index payload stays compact", async ({ request }) => {
  const response = await request.get("/search-index.json");
  expect(response.ok()).toBe(true);
  const data = (await response.json()) as {
    projects: Record<string, unknown>[];
    recentSlugs: string[];
  };
  expect(data.projects).toHaveLength(5);
  expect(data.recentSlugs.length).toBeGreaterThan(0);
  for (const project of data.projects) {
    expect(project).toHaveProperty("slug");
    expect(project).toHaveProperty("title");
    expect(project).toHaveProperty("summary");
    expect(project).toHaveProperty("context");
    expect(project).toHaveProperty("featuredImage");
    expect(project).toHaveProperty("types");
    expect(project).toHaveProperty("tech");
    expect(project).not.toHaveProperty("date");
    expect(project).not.toHaveProperty("updated");
    expect(project).not.toHaveProperty("period");
    expect(project).not.toHaveProperty("badge");
  }
});
