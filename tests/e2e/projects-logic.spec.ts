import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test("projects sort by published date and support multi-tech deep links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoFixture(page, "/projects");

  const preloads = page.locator('link[rel="preload"][as="image"]');
  await expect(preloads).toHaveCount(1);

  await page.getByRole("button", { name: /^Sort:/ }).click();
  await page.getByRole("radio", { name: /Newest published/ }).click();
  await expect(page).toHaveURL(/sort=published/);
  await page.keyboard.press("Escape");

  await expect(page.locator(".site-card")).toHaveCount(5);
  await expect
    .poll(() =>
      page
        .locator(".site-card")
        .evaluateAll((cards) => cards.map((card) => card.getAttribute("href"))),
    )
    .toEqual([
      "/projects/beta-game",
      "/projects/alpha-web",
      "/projects/gamma-longname",
      "/projects/delta-render",
      "/projects/epsilon-tool",
    ]);

  await gotoFixture(
    page,
    "/projects?tech=python&tech=javascript&sort=published",
  );
  await expect(page.locator(".site-filter-chip")).toContainText([
    "JavaScript / TypeScript",
    "Python",
  ]);
  await expect(page.locator(".site-rich-result")).toHaveText("4 of 5 projects");
  await expect
    .poll(() =>
      page
        .locator(".site-card")
        .evaluateAll((cards) => cards.map((card) => card.getAttribute("href"))),
    )
    .toEqual([
      "/projects/alpha-web",
      "/projects/gamma-longname",
      "/projects/delta-render",
      "/projects/epsilon-tool",
    ]);
});

test("mobile filter dialog applies filters and Done closes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoFixture(page, "/projects");
  const trigger = page.getByRole("button", { name: /^Tech/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Tech filters" });
  await expect(dialog).toBeVisible();

  await dialog
    .locator(".site-filter-option")
    .filter({ hasText: "Python" })
    .click();
  await expect(page).toHaveURL(/tech=python/);
  await expect(page.locator(".site-card")).toHaveCount(2);
  await expect(dialog).toBeVisible();

  await page.getByRole("button", { name: "Done" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator(".site-rich-result")).toHaveText("2 of 5 projects");
});

test("project type and tech filters combine in the URL", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoFixture(page, "/projects");

  await page
    .locator(".site-quick-filters button")
    .filter({ hasText: /^Web$/ })
    .click();
  await expect(page.locator(".site-card")).toHaveCount(2);
  expect(page.url()).toContain("type=web");

  await page.getByRole("button", { name: /^Tech/ }).click();
  const python = page
    .locator(".site-filter-option")
    .filter({ hasText: "Python" });
  await expect(python.locator("input")).toBeDisabled();
  await page
    .locator(".site-filter-option")
    .filter({ hasText: "JavaScript / TypeScript" })
    .click();

  await expect(page.locator(".site-card")).toHaveCount(2);
  await expect(page.locator(".site-rich-result")).toHaveText("2 of 5 projects");
  expect(page.url()).toContain("type=web");
  expect(page.url()).toContain("tech=javascript");
  await expect(page.locator(".site-filter-chip")).toContainText([
    "JavaScript / TypeScript",
    "Web",
  ]);
});
