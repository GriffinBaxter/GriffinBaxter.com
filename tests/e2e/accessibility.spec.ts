import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { gotoFixture } from "./helpers";

async function getViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    targets: violation.nodes.map((node) => node.target),
  }));
}

const pages = ["/", "/projects", "/projects/alpha-web", "/about", "/contact"];

for (const path of pages) {
  test(`axe finds no WCAG A or AA violations on ${path}`, async ({ page }) => {
    await gotoFixture(page, path);
    expect(await getViolations(page)).toEqual([]);
  });
}

test("axe finds no WCAG A or AA violations with search open", async ({
  page,
}) => {
  await gotoFixture(page, "/");
  await page.getByRole("button", { name: /Search/ }).click();
  await expect(page.locator(".site-search-input")).toBeVisible();
  await page.evaluate(async () => {
    const root = document.querySelector(".site-search-overlay");
    if (!root) return;
    const animations = root
      .getAnimations({ subtree: true })
      .filter(
        (animation) =>
          animation.effect?.getComputedTiming().iterations !== Infinity,
      );
    await Promise.allSettled(animations.map((animation) => animation.finished));
  });
  expect(await getViolations(page)).toEqual([]);
});

for (const path of ["/", "/projects", "/projects/alpha-web", "/about"]) {
  test(`axe finds no WCAG A or AA violations on mobile dark theme ${path}`, async ({
    page,
    baseURL,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.context().addCookies([
      {
        name: "isDarkMode",
        value: "true",
        url: baseURL ?? "http://127.0.0.1:3100",
      },
    ]);
    await gotoFixture(page, path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await getViolations(page)).toEqual([]);
  });
}

test("axe finds no WCAG A or AA violations with the mobile filter dialog open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoFixture(page, "/projects");
  const trigger = page.getByRole("button", { name: /^Tech/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Tech filters" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".site-filter-menu__close")).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Done" })).toBeFocused();
  expect(await getViolations(page)).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(
    await page
      .locator(".site-top")
      .evaluate((element) => element.closest("[inert]") !== null),
  ).toBe(false);
});

test("axe finds no WCAG A or AA violations with the lightbox open", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoFixture(page, "/projects/alpha-web");
  const gallery = page.locator(".site-project__gallery");
  await gallery.scrollIntoViewIfNeeded();
  await gallery.locator(".site-gallery__slide").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await getViolations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("axe finds no WCAG A or AA violations on contact form error and success states", async ({
  page,
}) => {
  let failRequest = true;
  await page.route("https://api.web3forms.com/submit", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(
        failRequest
          ? { success: false, message: "The message could not be sent." }
          : { success: true },
      ),
    });
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoFixture(page, "/about");
  await page.getByLabel("Name").fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Hello there.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".site-contact__error")).toBeVisible();
  expect(await getViolations(page)).toEqual([]);

  failRequest = false;
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".site-contact__status")).toContainText(
    "Message sent.",
  );
  expect(await getViolations(page)).toEqual([]);
});
