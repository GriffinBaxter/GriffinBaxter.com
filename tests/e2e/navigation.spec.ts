import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test("legacy post URLs redirect to project pages", async ({ page }) => {
  await page.goto("/alpha-web");
  await expect(page).toHaveURL(/\/projects\/alpha-web$/);
  await expect(page.locator(".site-project__head h1")).toHaveText(
    "Alpha Web Project",
  );

  const missing = await page.goto("/not-a-real-project");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
});

test("theme choice persists across reloads", async ({ page }) => {
  await gotoFixture(page, "/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await gotoFixture(page, "/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await gotoFixture(page, "/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("search shortcut is ignored while the lightbox modal is open", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");
  const gallery = page.locator(".site-project__gallery");
  await gallery.scrollIntoViewIfNeeded();
  await gallery.locator(".site-gallery__slide").click();
  const lightbox = page.getByRole("dialog");
  await expect(lightbox).toBeVisible();

  await page.keyboard.press("/");
  await expect(page.locator(".site-search-dialog")).toHaveCount(0);
  await expect(lightbox).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(lightbox).toHaveCount(0);
  await page.keyboard.press("/");
  await expect(page.locator(".site-search-dialog")).toBeVisible();
});
