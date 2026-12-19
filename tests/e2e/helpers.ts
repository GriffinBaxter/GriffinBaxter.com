import type { Page } from "@playwright/test";

export async function hideLocalPreviewBadge(page: Page) {
  await page.addStyleTag({
    content: ".local-preview-badge { display: none !important; }",
  });
}

export async function gotoFixture(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await hideLocalPreviewBadge(page);
}

export async function moveMousePath(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  steps = 12,
  pauseMs = 18,
) {
  for (let index = 1; index <= steps; index += 1) {
    const progress = index / steps;
    await page.mouse.move(
      from.x + (to.x - from.x) * progress,
      from.y + (to.y - from.y) * progress,
    );
    await page.waitForTimeout(pauseMs);
  }
}
