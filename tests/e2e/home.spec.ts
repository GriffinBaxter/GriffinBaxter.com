import { expect, test } from "@playwright/test";
import { gotoFixture, moveMousePath } from "./helpers";

test("preview fits without scrolling, keeps 16:9 images, and holds the CTA at the tallest-content position", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
    { width: 1280, height: 720 },
  ]) {
    await page.setViewportSize(viewport);
    await gotoFixture(page, "/");
    const rows = page.locator(".site-row");
    const count = await rows.count();
    const ctaTops: number[] = [];
    const summaryGaps: number[] = [];
    for (let index = 0; index < count; index += 1) {
      const row = rows.nth(index);
      const title = await row.locator(".site-row__title").textContent();
      if (!title) throw new Error("Missing row title");
      const label = `${String(viewport.width)}x${String(viewport.height)} ${title}`;
      await row.focus();
      await expect(page.locator(".site-preview__viewport h2")).toHaveText(
        title,
      );
      const metrics = await page.evaluate(() => {
        const content = document.querySelector<HTMLElement>(
          ".site-preview__content",
        );
        const cta = document.querySelector<HTMLElement>(".site-preview__cta");
        const inner = document.querySelector<HTMLElement>(
          ".site-preview__viewport .site-preview__inner",
        );
        const preview = document.querySelector<HTMLElement>(".site-preview");
        const image = document.querySelector<HTMLElement>(
          ".site-preview__viewport .site-preview__image",
        );
        const summary = document.querySelector<HTMLElement>(
          ".site-preview__viewport .site-preview__summary",
        );
        if (!content || !cta || !inner || !preview || !image || !summary) {
          throw new Error("Preview missing");
        }
        const contentRect = content.getBoundingClientRect();
        const ctaRect = cta.getBoundingClientRect();
        const innerRect = inner.getBoundingClientRect();
        const previewRect = preview.getBoundingClientRect();
        const imageRect = image.getBoundingClientRect();
        const summaryRect = summary.getBoundingClientRect();
        return {
          ctaTop: ctaRect.top,
          bottomMargin: previewRect.bottom - ctaRect.bottom,
          summaryGap: ctaRect.top - summaryRect.bottom,
          contentGap: ctaRect.top - contentRect.bottom,
          overflowY: getComputedStyle(content).overflowY,
          scrollable: content.scrollHeight > Math.ceil(content.clientHeight),
          innerTop: innerRect.top,
          innerBottom: innerRect.bottom,
          contentTop: contentRect.top,
          contentBottom: contentRect.bottom,
          imageHeight: imageRect.height,
          imageRatio: imageRect.width / imageRect.height,
          imageTop: imageRect.top,
          imageBottom: imageRect.bottom,
          imageCenterOffset:
            imageRect.top +
            imageRect.height / 2 -
            (contentRect.top + contentRect.height / 2),
          contentCenterOffset:
            contentRect.top +
            contentRect.height / 2 -
            (previewRect.top + previewRect.height / 2),
          ctaGap: getComputedStyle(cta).columnGap,
        };
      });
      ctaTops.push(metrics.ctaTop);
      summaryGaps.push(metrics.summaryGap);
      expect(metrics.bottomMargin, label).toBeGreaterThanOrEqual(12);
      expect(metrics.summaryGap, label).toBeGreaterThanOrEqual(7.4);
      expect(metrics.contentGap, label).toBeGreaterThanOrEqual(7.4);
      expect(metrics.contentGap, label).toBeLessThanOrEqual(10.6);
      expect(metrics.summaryGap, label).toBeGreaterThanOrEqual(
        metrics.contentGap - 0.6,
      );
      expect(metrics.overflowY).toBe("auto");
      expect(metrics.scrollable, label).toBe(false);
      expect(metrics.imageHeight, label).toBeGreaterThan(160);
      expect(metrics.imageRatio, label).toBeCloseTo(16 / 9, 2);
      expect(metrics.imageTop, label).toBeGreaterThanOrEqual(
        metrics.contentTop - 0.6,
      );
      expect(metrics.imageBottom, label).toBeLessThanOrEqual(
        metrics.contentBottom + 0.6,
      );
      expect(metrics.imageCenterOffset, label).toBeLessThanOrEqual(1);
      expect(Math.abs(metrics.contentCenterOffset), label).toBeLessThanOrEqual(
        30,
      );
      expect(metrics.innerTop, label).toBeCloseTo(metrics.contentTop, 1);
      expect(metrics.innerBottom, label).toBeCloseTo(metrics.contentBottom, 1);
      expect(metrics.ctaGap).toBe("6px");
    }
    const firstTop = ctaTops[0];
    expect(firstTop).toBeDefined();
    for (const top of ctaTops) {
      expect(top).toBeCloseTo(firstTop ?? 0, 1);
    }
    const smallestSummaryGap = Math.min(...summaryGaps);
    expect(smallestSummaryGap).toBeGreaterThanOrEqual(7.4);
    expect(smallestSummaryGap).toBeLessThanOrEqual(10.6);
  }
});

test("mobile project list expands inline, toggles closed, and only Open project navigates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoFixture(page, "/");
  const items = page.locator(".site-mobile-item");
  await expect(page.locator(".site-list")).toBeHidden();
  await expect(page.locator(".site-preview")).toBeHidden();
  await expect(page.locator(".site-mobile-list")).toBeVisible();
  await expect(items).toHaveCount(5);
  await expect(page.locator(".site-marquee")).toBeHidden();

  const first = items.first();
  const firstButton = first.locator(".site-mobile-row");
  await expect(page.locator(".site-mobile-item.is-open")).toHaveCount(0);
  await expect(page.locator(".site-mobile-panel:visible")).toHaveCount(0);
  await expect(page.locator(".site-mobile-open")).toHaveCount(0);
  await expect(
    page.locator('.site-mobile-row[aria-expanded="true"]'),
  ).toHaveCount(0);

  const beforeUrl = page.url();
  await firstButton.click();
  await expect(first).toHaveClass(/is-open/);
  await expect(firstButton).toHaveAttribute("aria-expanded", "true");
  await expect(first.locator(".site-mobile-panel")).toBeVisible();
  await expect(first.locator(".site-mobile-image img")).toBeVisible();
  await expect(first.locator(".site-mobile-open")).toHaveAttribute(
    "href",
    /\/projects\//,
  );
  await expect(page.locator(".site-mobile-open")).toHaveCount(1);
  await expect(page.locator(".site-mobile-item.is-open")).toHaveCount(1);
  await expect(page.locator(".site-marquee")).toBeVisible();
  expect(page.url()).toBe(beforeUrl);

  const second = items.nth(1);
  const secondButton = second.locator(".site-mobile-row");
  const secondTitle = (
    await secondButton.locator(".site-mobile-row__title").textContent()
  )?.trim();
  await secondButton.click();
  await expect(second).toHaveClass(/is-open/);
  await expect(first).not.toHaveClass(/is-open/);
  await expect(secondButton).toHaveAttribute("aria-expanded", "true");
  await expect(firstButton).toHaveAttribute("aria-expanded", "false");
  await expect(first.locator(".site-mobile-panel")).toBeHidden();
  await expect(second.locator(".site-mobile-panel")).toBeVisible();
  await expect(second.locator(".site-mobile-open")).toBeVisible();
  await expect(page.locator(".site-mobile-open")).toHaveCount(1);
  await expect(page.locator(".site-marquee")).toBeVisible();
  await expect(page.locator(".site-marquee")).toContainText(secondTitle ?? "");
  expect(page.url()).toBe(beforeUrl);

  await secondButton.click();
  await expect(secondButton).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".site-mobile-item.is-open")).toHaveCount(0);
  await expect(page.locator(".site-mobile-open")).toHaveCount(0);
  await expect(page.locator(".site-mobile-panel:visible")).toHaveCount(0);
  await expect(page.locator(".site-marquee")).toBeHidden();
  expect(page.url()).toBe(beforeUrl);

  await page
    .locator(".site-filters button")
    .filter({ hasText: /^Games$/ })
    .click();
  await expect(items).toHaveCount(1);
  await expect(page.locator(".site-mobile-item.is-open")).toHaveCount(0);
  await expect(page.locator(".site-mobile-open")).toHaveCount(0);
  await expect(
    page.locator('.site-mobile-row[aria-expanded="true"]'),
  ).toHaveCount(0);
  await expect(page.locator(".site-marquee")).toBeHidden();

  await items.first().locator(".site-mobile-row").click();
  await expect(page.locator(".site-mobile-item.is-open")).toHaveCount(1);
  await expect(
    page.locator(".site-mobile-item.is-open .site-mobile-row__title"),
  ).toHaveText("Tiny Signal");
  await expect(page.locator(".site-marquee")).toBeVisible();
  await expect(page.locator(".site-marquee")).toContainText("Tiny Signal");

  await page.locator(".site-mobile-open").click();
  await expect(page).toHaveURL(/\/projects\/beta-game$/);

  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoFixture(page, "/");
  await expect(page.locator(".site-list")).toBeVisible();
  await expect(page.locator(".site-mobile-list")).toBeHidden();
  await expect(page.locator(".site-marquee")).toBeVisible();
});

test("project titles never break mid-word on mobile or desktop", async ({
  page,
}) => {
  for (const viewport of [
    { width: 320, height: 700 },
    { width: 390, height: 844 },
    { width: 1280, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await gotoFixture(page, "/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);

    const titles = await page.evaluate(() => {
      const selector =
        window.innerWidth <= 900
          ? ".site-mobile-row__title"
          : ".site-row__title";
      return [...document.querySelectorAll<HTMLElement>(selector)].map(
        (title) => {
          const titleBox = title.getBoundingClientRect();
          const words = [
            ...title.querySelectorAll<HTMLElement>(".site-display-title__word"),
          ].map((word) => {
            const box = word.getBoundingClientRect();
            const style = getComputedStyle(word);
            return {
              text: word.textContent,
              display: style.display,
              whiteSpace: style.whiteSpace,
              textOverflow: style.textOverflow,
              width: box.width,
              right: box.right,
              rects: word.getClientRects().length,
            };
          });
          return {
            text: title.textContent,
            boxWidth: titleBox.width,
            rightEdge: titleBox.right,
            clientWidth: title.clientWidth,
            scrollWidth: title.scrollWidth,
            fontSize: Number.parseFloat(getComputedStyle(title).fontSize),
            words,
          };
        },
      );
    });

    const longTitle = titles.find((title) =>
      title.text.includes("Superlongprojectname"),
    );
    const regularTitle = titles.find((title) =>
      title.text.includes("Tiny Signal"),
    );
    expect(longTitle).toBeDefined();
    expect(regularTitle).toBeDefined();

    for (const title of titles) {
      expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
      for (const word of title.words) {
        expect(word.display, `${title.text}: ${word.text}`).toBe(
          "inline-block",
        );
        expect(word.whiteSpace, `${title.text}: ${word.text}`).toBe("nowrap");
        expect(word.textOverflow, `${title.text}: ${word.text}`).toBe(
          "ellipsis",
        );
        expect(word.rects, `${title.text}: ${word.text}`).toBe(1);
        expect(word.right, `${title.text}: ${word.text}`).toBeLessThanOrEqual(
          title.rightEdge + 0.75,
        );
        expect(word.width, `${title.text}: ${word.text}`).toBeLessThanOrEqual(
          title.boxWidth + 0.75,
        );
      }
    }

    if (longTitle && regularTitle) {
      expect(longTitle.fontSize).toBe(regularTitle.fontSize);
    }
  }
});

test("pointer-intent triangle protects diagonal travel toward the preview", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await gotoFixture(page, "/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(100);
  const layout = await page.evaluate(() => {
    const rows = [...document.querySelectorAll<HTMLElement>(".site-row")].map(
      (element) => {
        const rect = element.getBoundingClientRect();
        return {
          title: element.querySelector(".site-row__title")?.textContent ?? "",
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          centerY: (rect.top + rect.bottom) / 2,
        };
      },
    );
    const stage = document
      .querySelector<HTMLElement>(".site-preview__stage")
      ?.getBoundingClientRect();
    if (!stage) throw new Error("Preview stage missing");
    return {
      rows,
      stage: {
        left: stage.left,
        right: stage.right,
        top: stage.top,
        bottom: stage.bottom,
      },
    };
  });
  const visible = layout.rows.filter(
    (row) => row.top >= 300 && row.centerY <= 820,
  );
  const startRow = visible[2];
  const targetRow = visible[0];
  const middleRow = visible[1];
  if (!startRow || !targetRow || !middleRow) {
    throw new Error("Fixture rows are not visible at test viewport");
  }

  const start = {
    x: startRow.left + 140,
    y: startRow.centerY,
  };
  const previewCenter = {
    x: (layout.stage.left + layout.stage.right) / 2,
    y: (layout.stage.top + layout.stage.bottom) / 2,
  };
  await page.mouse.move(start.x, start.y);
  await expect(page.locator(".site-row.is-active .site-row__title")).toHaveText(
    startRow.title,
  );
  await moveMousePath(page, start, previewCenter);
  await expect(page.locator(".site-row.is-active .site-row__title")).toHaveText(
    startRow.title,
  );
  await expect(page.locator(".site-preview__viewport h2")).toHaveText(
    startRow.title,
  );

  await page.mouse.move(targetRow.left + 140, targetRow.centerY);
  await expect(page.locator(".site-row.is-active .site-row__title")).toHaveText(
    targetRow.title,
  );

  // Anchor in the first row, then cross into the middle row inside the triangle.
  const anchor = { x: targetRow.left + 140, y: targetRow.centerY };
  await page.mouse.move(anchor.x, anchor.y);
  const dwellPoint = {
    x: Math.min(
      targetRow.left + 420,
      targetRow.right - Math.max(80, (targetRow.right - targetRow.left) * 0.15),
    ),
    y: middleRow.top + 28,
  };
  await moveMousePath(page, anchor, dwellPoint, 5, 20);
  await page.waitForTimeout(150);
  await expect(page.locator(".site-row.is-active .site-row__title")).toHaveText(
    targetRow.title,
  );
  await page.waitForTimeout(450);
  await expect(page.locator(".site-row.is-active .site-row__title")).toHaveText(
    middleRow.title,
  );
});
