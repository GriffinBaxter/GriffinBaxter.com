import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

const pages = ["/", "/projects", "/projects/alpha-web", "/about", "/contact"];

for (const path of pages) {
  test(`axe finds no WCAG A or AA violations on ${path}`, async ({ page }) => {
    await gotoFixture(page, path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const violations = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      targets: violation.nodes.map((node) => node.target),
    }));
    expect(violations).toEqual([]);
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
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    targets: violation.nodes.map((node) => node.target),
  }));
  expect(violations).toEqual([]);
});
