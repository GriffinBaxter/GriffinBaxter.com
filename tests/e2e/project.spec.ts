import { expect, test, type Page } from "@playwright/test";
import { parseNzDate } from "../../src/format";
import { recentProjectBadge } from "../../src/project-activity";
import { FIXTURE_NOW } from "./fixture-clock";
import { gotoFixture } from "./helpers";

async function getTitleFits(page: Page, selector: string) {
  return page.evaluate((query) => {
    return [...document.querySelectorAll<HTMLElement>(query)].map((title) => {
      const titleBox = title.getBoundingClientRect();
      return {
        text: title.textContent,
        fontSize: Number.parseFloat(getComputedStyle(title).fontSize),
        clientWidth: title.clientWidth,
        scrollWidth: title.scrollWidth,
        boxWidth: titleBox.width,
        boxRight: titleBox.right,
        words: [
          ...title.querySelectorAll<HTMLElement>(".site-display-title__word"),
        ].map((word) => {
          const box = word.getBoundingClientRect();
          const style = getComputedStyle(word);
          return {
            text: word.textContent,
            display: style.display,
            whiteSpace: style.whiteSpace,
            textOverflow: style.textOverflow,
            rects: word.getClientRects().length,
            width: box.width,
            right: box.right,
          };
        }),
      };
    });
  }, selector);
}

function expectTitlesFit(
  titles: Awaited<ReturnType<typeof getTitleFits>>,
  context: string,
) {
  for (const title of titles) {
    expect(title.scrollWidth, `${context}: ${title.text}`).toBeLessThanOrEqual(
      title.clientWidth + 1,
    );
    for (const word of title.words) {
      expect(word.display, `${context}: ${title.text}: ${word.text}`).toBe(
        "inline-block",
      );
      expect(word.whiteSpace, `${context}: ${title.text}: ${word.text}`).toBe(
        "nowrap",
      );
      expect(word.textOverflow, `${context}: ${title.text}: ${word.text}`).toBe(
        "ellipsis",
      );
      expect(word.rects, `${context}: ${title.text}: ${word.text}`).toBe(1);
      expect(
        word.right,
        `${context}: ${title.text}: ${word.text}`,
      ).toBeLessThanOrEqual(title.boxRight + 0.75);
      expect(
        word.width,
        `${context}: ${title.text}: ${word.text}`,
      ).toBeLessThanOrEqual(title.boxWidth + 0.75);
    }
  }
}

test("recent badges sit inline in the kicker row", async ({ page }) => {
  const now = Date.parse(FIXTURE_NOW);
  const badgeCases = [
    {
      path: "/projects/alpha-web",
      kicker: "Personal project · 2026",
      expected: "updated" as const,
      date: "2026-09-01T09:30:00",
      updated: "2026-12-10T12:00:00",
    },
    {
      path: "/projects/beta-game",
      kicker: "Game jam · 2026",
      expected: "new" as const,
      date: "2026-11-25T18:00:00",
      updated: "2026-12-01T11:15:00",
    },
  ];

  for (const badgeCase of badgeCases) {
    const expectedBadge = recentProjectBadge(
      parseNzDate(badgeCase.date).toISOString(),
      parseNzDate(badgeCase.updated).toISOString(),
      now,
    );
    expect(expectedBadge).toBe(badgeCase.expected);

    await gotoFixture(page, badgeCase.path);
    const row = page.locator(".site-project__kicker-row");
    await expect(row.locator(".site-kicker")).toHaveText(badgeCase.kicker);

    const badge = row.locator(".site-badge");
    await expect(badge).toHaveCount(1);
    await expect(badge).toHaveText(
      badgeCase.expected === "new" ? "New" : "Updated",
    );
    await expect(badge).toHaveClass(
      new RegExp(`site-badge--${badgeCase.expected}`),
    );
    const spacing = await row.evaluate((element) => {
      const kicker = element.querySelector<HTMLElement>(".site-kicker");
      const badgeElement = element.querySelector<HTMLElement>(".site-badge");
      if (!kicker || !badgeElement) throw new Error("Kicker row items missing");
      const kickerBox = kicker.getBoundingClientRect();
      const badgeBox = badgeElement.getBoundingClientRect();
      return {
        gap: badgeBox.left - kickerBox.right,
        centerDelta: Math.abs(
          (badgeBox.top + badgeBox.bottom) / 2 -
            (kickerBox.top + kickerBox.bottom) / 2,
        ),
      };
    });
    expect(spacing.gap).toBeGreaterThanOrEqual(0);
    expect(spacing.gap).toBeLessThanOrEqual(12);
    expect(spacing.centerDelta).toBeLessThan(2);
  }

  await page.setViewportSize({ width: 320, height: 720 });
  await gotoFixture(page, "/projects/alpha-web");
  const mobile = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(mobile.documentWidth).toBe(mobile.viewportWidth);
});

test("project type and tech ledger links to filtered projects", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await gotoFixture(page, "/projects/alpha-web");
  const ledger = page.locator(".site-project__ledger");
  await expect(ledger).toBeVisible();

  const facets = await ledger.evaluate((element) =>
    [
      ...element.querySelectorAll<HTMLAnchorElement>("a.site-project__facet"),
    ].map((link) => ({
      text: link.textContent.replace(/\s+/g, " ").trim(),
      href: link.getAttribute("href"),
      label: link.getAttribute("aria-label"),
    })),
  );
  expect(facets).toEqual([
    {
      text: "Web↗",
      href: "/projects?type=web",
      label: "Show all Web projects",
    },
    {
      text: "Tools↗",
      href: "/projects?type=tools",
      label: "Show all Tools projects",
    },
    {
      text: "TypeScript↗",
      href: "/projects?tech=javascript",
      label: "Show projects using JavaScript / TypeScript",
    },
    {
      text: "HTML↗",
      href: "/projects?tech=html-css",
      label: "Show projects using HTML / CSS",
    },
    {
      text: "CSS↗",
      href: "/projects?tech=html-css",
      label: "Show projects using HTML / CSS",
    },
  ]);

  const web = ledger.getByRole("link", { name: "Show all Web projects" });
  await web.hover();
  await page.waitForTimeout(220);
  const hover = await web.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    color: getComputedStyle(element).color,
  }));
  expect(hover.background).not.toBe("rgba(0, 0, 0, 0)");
  expect(hover.color).toBe("rgb(14, 14, 14)");

  await Promise.all([
    page.waitForURL(/\/projects\?type=tools$/),
    ledger.getByRole("link", { name: "Show all Tools projects" }).click(),
  ]);
  await expect(
    page.locator('.site-quick-filters button[aria-pressed="true"]'),
  ).toHaveText("Tools");
  await expect(page.locator(".site-card")).toHaveCount(2);
  await expect(page.locator(".site-card")).toContainText([
    "Alpha Web Project",
    "Prof. Longname",
  ]);

  await gotoFixture(page, "/projects/alpha-web");
  await Promise.all([
    page.waitForURL(/\/projects\?tech=javascript$/),
    page
      .locator(".site-project__ledger")
      .getByRole("link", {
        name: "Show projects using JavaScript / TypeScript",
      })
      .click(),
  ]);
  await expect(page.locator(".site-filter-trigger.is-active")).toContainText(
    "Tech",
  );
  await expect(page.locator(".site-filter-chip")).toContainText(
    "JavaScript / TypeScript",
  );
  await expect(page.locator(".site-rich-result")).toHaveText("2 of 5 projects");
  await expect(page.locator(".site-card")).toHaveCount(2);
  await expect(page.locator(".site-card")).toContainText([
    "Alpha Web Project",
    "Epsilon Web Tool",
  ]);

  await gotoFixture(page, "/projects/alpha-web");
  const htmlLink = page
    .locator(".site-project__ledger")
    .getByRole("link", { name: "Show projects using HTML / CSS" })
    .first();
  await htmlLink.focus();
  await Promise.all([
    page.waitForURL(/\/projects\?tech=html-css$/),
    page.keyboard.press("Enter"),
  ]);
  await expect(page.locator(".site-filter-chip")).toContainText("HTML / CSS");
  await expect(page.locator(".site-rich-result")).toHaveText("1 of 5 projects");
  await expect(page.locator(".site-card")).toHaveCount(1);
  await expect(page.locator(".site-card")).toContainText("Alpha Web Project");
});

test("project ledger keeps touch targets and fits on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await gotoFixture(page, "/projects/alpha-web");
  const layout = await page.evaluate(() => {
    const ledger = document.querySelector<HTMLElement>(".site-project__ledger");
    if (!ledger) throw new Error("Ledger missing");
    const links = [
      ...ledger.querySelectorAll<HTMLElement>("a.site-project__facet"),
    ];
    return {
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      ledgerFits: ledger.scrollWidth <= ledger.clientWidth + 1,
      linkHeights: links.map((link) => link.getBoundingClientRect().height),
      linkCount: links.length,
    };
  });
  expect(layout.documentWidth).toBe(layout.viewportWidth);
  expect(layout.ledgerFits).toBe(true);
  expect(layout.linkCount).toBe(5);
  for (const height of layout.linkHeights) {
    expect(height).toBeGreaterThanOrEqual(44);
  }
});

test("project hero frame has equal insets and lists render correctly", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");

  const hero = await page.evaluate(() => {
    const heroElement = document.querySelector<HTMLElement>(
      ".site-project__hero",
    );
    const frame = document.querySelector<HTMLElement>(
      ".site-project__hero-frame",
    );
    const image = document.querySelector<HTMLImageElement>(
      ".site-project__hero-frame img",
    );
    if (!heroElement || !frame || !image) throw new Error("Hero missing");
    const heroRect = heroElement.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    const imageRect = image.getBoundingClientRect();
    const style = getComputedStyle(heroElement);
    return {
      frameRatio: frameRect.width / frameRect.height,
      objectFit: getComputedStyle(image).objectFit,
      insets: {
        top: frameRect.top - heroRect.top,
        right: heroRect.right - frameRect.right,
        bottom: heroRect.bottom - frameRect.bottom,
        left: frameRect.left - heroRect.left,
      },
      fillsFrame:
        Math.abs(imageRect.top - frameRect.top) < 0.1 &&
        Math.abs(imageRect.bottom - frameRect.bottom) < 0.1 &&
        Math.abs(imageRect.left - frameRect.left) < 0.1 &&
        Math.abs(imageRect.right - frameRect.right) < 0.1,
      padding: [
        style.paddingTop,
        style.paddingRight,
        style.paddingBottom,
        style.paddingLeft,
      ],
    };
  });
  expect(hero.frameRatio).toBeCloseTo(16 / 9, 3);
  expect(hero.objectFit).toBe("cover");
  expect(hero.fillsFrame).toBe(true);
  expect(hero.padding).toEqual(["12px", "12px", "12px", "12px"]);
  const insets = Object.values(hero.insets);
  for (const inset of insets) {
    expect(inset).toBeCloseTo(13, 0);
  }

  await page.locator(".site-project__body").scrollIntoViewIfNeeded();
  await expect(page.locator(".site-project__body")).toHaveClass(/is-revealed/);
  await expect
    .poll(() =>
      page
        .locator(".site-project__body")
        .evaluate((element) => getComputedStyle(element).opacity),
    )
    .toBe("1");

  const prose = await page.evaluate(() => {
    const list = document.querySelector<HTMLElement>(".site-prose ul");
    const nestedList = document.querySelector<HTMLElement>(".site-prose ul ul");
    const ordered = document.querySelector<HTMLElement>(".site-prose ol");
    const item = document.querySelector<HTMLElement>(".site-prose li");
    const quote = document.querySelector<HTMLElement>(".site-prose blockquote");
    if (!list || !nestedList || !ordered || !item || !quote) {
      throw new Error("Prose fixture markup missing");
    }
    return {
      listStyle: getComputedStyle(list).listStyleType,
      nestedStyle: getComputedStyle(nestedList).listStyleType,
      orderedStyle: getComputedStyle(ordered).listStyleType,
      markerColor: getComputedStyle(item, "::marker").color,
      textColor: getComputedStyle(item).color,
      quoteBorder: getComputedStyle(quote).borderLeftWidth,
    };
  });
  expect(prose.listStyle).toBe("square");
  expect(prose.nestedStyle).toBe("circle");
  expect(prose.orderedStyle).toBe("site-prose-decimal");
  expect(prose.markerColor).not.toBe(prose.textColor);
  expect(prose.markerColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(prose.quoteBorder).toBe("3px");

  await page.setViewportSize({ width: 360, height: 800 });
  await gotoFixture(page, "/projects/alpha-web");
  const mobile = await page.evaluate(() => ({
    docWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(mobile.docWidth).toBe(mobile.viewportWidth);
});

test("project titles fit on mobile project pages, neighbours and cards", async ({
  page,
}) => {
  for (const viewport of [
    { width: 320, height: 720 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await gotoFixture(page, "/projects/gamma-longname");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(80);

    const widths = await page.evaluate(() => {
      const project = document.querySelector<HTMLElement>(".site-project");
      return {
        documentWidth: document.documentElement.scrollWidth,
        projectWidth: project?.scrollWidth ?? 0,
        viewportWidth: window.innerWidth,
      };
    });
    expect(widths.documentWidth).toBe(widths.viewportWidth);
    expect(widths.projectWidth).toBeLessThanOrEqual(widths.viewportWidth);

    const heading = await getTitleFits(page, ".site-project__head h1");
    expect(heading).toHaveLength(1);
    expect(heading[0]?.text).toContain("Superlongprojectname");
    expect(heading[0]?.fontSize ?? 0).toBeLessThan(44);
    expectTitlesFit(heading, "project heading");
    expectTitlesFit(
      await getTitleFits(page, ".site-project__more-title"),
      "project more work",
    );
  }

  await page.setViewportSize({ width: 320, height: 720 });
  for (const path of ["/projects/beta-game", "/projects"]) {
    await gotoFixture(page, path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(80);
    const titles = await getTitleFits(
      page,
      path === "/projects" ? ".site-card__title" : ".site-project__more-title",
    );
    expect(
      titles.some((title) => title.text.includes("Superlongprojectname")),
      path,
    ).toBe(true);
    expectTitlesFit(titles, path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  }
});

test.describe("server-rendered title fitting", () => {
  test.use({ javaScriptEnabled: false });

  test("long project titles are fitted before hydration", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects/gamma-longname");
    const heading = page.locator(".site-project__head h1");
    await expect(heading).toBeVisible();

    const fit = await heading.evaluate((element) => {
      return {
        inlineFontSize: element.style.fontSize,
        fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        words: [
          ...element.querySelectorAll<HTMLElement>(".site-display-title__word"),
        ].map((word) => ({
          overflow: getComputedStyle(word).overflow,
          textOverflow: getComputedStyle(word).textOverflow,
        })),
      };
    });

    expect(fit.inlineFontSize).toBe("");
    expect(fit.fontSize).toBeLessThan(44);
    expect(fit.scrollWidth).toBeLessThanOrEqual(fit.clientWidth + 1);
    expect(fit.words.length).toBeGreaterThan(0);
    for (const word of fit.words) {
      expect(word.overflow).toBe("hidden");
      expect(word.textOverflow).toBe("ellipsis");
    }
  });
});

test("images show a loading placeholder until loaded", async ({ page }) => {
  let releaseImages: (() => void) | undefined;
  const imagesReady = new Promise<void>((resolve) => {
    releaseImages = resolve;
  });
  await page.route("**/content-media/**", async (route) => {
    await imagesReady;
    await route.continue();
  });

  await page.goto("/projects/alpha-web", { waitUntil: "domcontentloaded" });
  const heroSkeleton = page.locator(
    ".site-project__hero-frame .site-image-skeleton",
  );
  await expect(heroSkeleton).toBeVisible();
  await expect(heroSkeleton).not.toHaveClass(/is-hidden/);
  await expect(heroSkeleton).toHaveAttribute("aria-hidden", "true");

  releaseImages?.();
  await expect(page.locator(".site-project__hero-frame img")).toHaveAttribute(
    "data-loaded",
    "true",
  );
  await expect(heroSkeleton).toHaveClass(/is-hidden/);
  await expect(heroSkeleton).toBeHidden();
});

test("links appear above Project as primary action buttons", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");
  const links = await page.evaluate(() => {
    const aside = document.querySelector<HTMLElement>(".site-project__aside");
    const linkBlock = document.querySelector<HTMLElement>(
      ".site-project__links-block",
    );
    const facts = document.querySelector<HTMLElement>(".site-project__facts");
    const items = [
      ...document.querySelectorAll<HTMLElement>(".site-project__link"),
    ];
    if (!aside || !linkBlock || !facts || items.length !== 2) {
      throw new Error("Project links fixture missing");
    }
    const headings = [...aside.querySelectorAll("h2")].map(
      (heading) => heading.textContent,
    );
    const primary = items[0];
    const secondary = items[1];
    if (!primary || !secondary) throw new Error("Project link missing");
    const primaryStyle = getComputedStyle(primary);
    const secondaryStyle = getComputedStyle(secondary);
    return {
      headings,
      linkAboveFacts:
        linkBlock.getBoundingClientRect().bottom <=
        facts.getBoundingClientRect().top + 0.5,
      linkCount: items.length,
      firstText: primary.textContent.trim(),
      primaryBackground: primaryStyle.backgroundColor,
      primaryBorder: primaryStyle.borderTopWidth,
      minHeight: primary.getBoundingClientRect().height,
      secondaryBackground: secondaryStyle.backgroundColor,
      arrowCount: document.querySelectorAll(".site-project__link-arrow").length,
    };
  });
  expect(links.headings.slice(0, 2)).toEqual(["Links", "Project"]);
  expect(links.linkAboveFacts).toBe(true);
  expect(links.linkCount).toBe(2);
  expect(links.firstText).toContain("GitHub repo");
  expect(links.primaryBackground).not.toBe("rgba(0, 0, 0, 0)");
  expect(links.secondaryBackground).toBe("rgba(0, 0, 0, 0)");
  expect(links.primaryBorder).toBe("2px");
  expect(links.minHeight).toBeGreaterThanOrEqual(42);
  expect(links.arrowCount).toBe(2);
});

test("tall reveal sections become visible when only their top enters view", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");
  await page.addStyleTag({
    content: ".site-project__gallery { min-height: 6000px; }",
  });
  const reveal = page.locator(".site-project__gallery").locator("..");
  await reveal.scrollIntoViewIfNeeded();
  await expect(reveal).toHaveClass(/is-revealed/);
  await expect
    .poll(() => reveal.evaluate((element) => getComputedStyle(element).opacity))
    .toBe("1");
});

test("reduced motion shows project content immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoFixture(page, "/projects/alpha-web");
  await page.locator(".site-project__body").scrollIntoViewIfNeeded();
  const opacity = await page
    .locator(".site-project__body")
    .evaluate((element) => getComputedStyle(element).opacity);
  expect(opacity).toBe("1");
});

test("projects filters update quickly and expose tech filters", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  await gotoFixture(page, "/projects");
  await expect(page.locator(".site-card")).toHaveCount(5);

  await page
    .locator(".site-quick-filters button")
    .filter({ hasText: /^Games$/ })
    .click();
  await expect(page.locator(".site-card")).toHaveCount(1);
  await expect(page.locator(".site-card")).toContainText("Tiny Signal");
  expect(page.url()).toContain("type=games");

  await page
    .locator(".site-quick-filters button")
    .filter({ hasText: /^All$/ })
    .click();
  await expect(page.locator(".site-card")).toHaveCount(5);

  await page.getByRole("button", { name: /Tech/ }).click();
  await page
    .locator(".site-filter-option")
    .filter({ hasText: "Python" })
    .click();
  await expect(page.locator(".site-card")).toHaveCount(2);
  expect(page.url()).toContain("tech=python");

  await page.locator(".site-clear-filters").click();
  await expect(page.locator(".site-card")).toHaveCount(5);

  for (let index = 0; index < 6; index += 1) {
    const label = index % 2 === 0 ? /^Web$/ : /^All$/;
    await page
      .locator(".site-quick-filters button")
      .filter({ hasText: label })
      .click();
  }
  await expect(page.locator(".site-card")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("gallery uses a full-width image, hover arrows, wrapped thumbnails and an explicit Open image control", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");
  const gallery = page.locator(".site-project__gallery");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator(".site-gallery__thumb")).toHaveCount(12);

  const initial = await gallery.evaluate((section) => {
    const wrapper = section.querySelector<HTMLElement>(".site-gallery");
    const prev = section.querySelector<HTMLElement>(
      ".site-gallery__arrow--prev",
    );
    const next = section.querySelector<HTMLElement>(
      ".site-gallery__arrow--next",
    );
    const slide = section.querySelector<HTMLElement>(".site-gallery__slide");
    const open = section.querySelector<HTMLElement>(".site-gallery__open");
    const image = section.querySelector<HTMLElement>(".site-gallery__image");
    const tray = section.querySelector<HTMLElement>(".site-gallery__tray");
    const thumbs = [
      ...section.querySelectorAll<HTMLElement>(".site-gallery__thumb"),
    ];
    if (!wrapper || !prev || !next || !slide || !open || !image || !tray) {
      throw new Error("Gallery markup missing");
    }
    const rows = new Set(
      thumbs.map((thumb) => Math.round(thumb.getBoundingClientRect().top)),
    );
    const wrapperBox = wrapper.getBoundingClientRect();
    const slideBox = slide.getBoundingClientRect();
    const imageBox = image.getBoundingClientRect();
    const prevBox = prev.getBoundingClientRect();
    const nextBox = next.getBoundingClientRect();
    const prevStyle = getComputedStyle(prev);
    return {
      prevOpacity: prevStyle.opacity,
      nextOpacity: getComputedStyle(next).opacity,
      prevPointer: prevStyle.pointerEvents,
      prevText: prev.textContent.trim(),
      nextText: next.textContent.trim(),
      prevBackground: prevStyle.backgroundColor,
      prevColor: prevStyle.color,
      arrowSize: [Math.round(prevBox.width), Math.round(prevBox.height)],
      fullWidth: Math.abs(slideBox.width - wrapperBox.width) < 1,
      arrowsInsideImage:
        prevBox.left >= imageBox.left &&
        prevBox.right <= imageBox.right &&
        nextBox.left >= imageBox.left &&
        nextBox.right <= imageBox.right,
      arrowsCenteredOnImage:
        Math.abs(
          prevBox.top +
            prevBox.height / 2 -
            (imageBox.top + imageBox.height / 2),
        ) < 2 &&
        Math.abs(
          nextBox.top +
            nextBox.height / 2 -
            (imageBox.top + imageBox.height / 2),
        ) < 2,
      openBackground: getComputedStyle(open).backgroundColor,
      openText: open.textContent.trim(),
      label: section
        .querySelector<HTMLElement>(".site-gallery__label")
        ?.textContent.trim(),
      rows: rows.size,
      trayOverflow: tray.scrollWidth - tray.clientWidth,
      hasHorizontalRail: Boolean(
        section.querySelector(
          ".site-gallery__strip, .site-gallery__scrollbar, .site-gallery__rail",
        ),
      ),
      activeThumb: section
        .querySelector<HTMLElement>(
          ".site-gallery__thumb.is-current .site-gallery__thumb-label",
        )
        ?.textContent.trim(),
    };
  });

  expect(initial.prevOpacity).toBe("0");
  expect(initial.nextOpacity).toBe("0");
  expect(initial.prevPointer).toBe("none");
  expect(initial.prevText).toBe("←");
  expect(initial.nextText).toBe("→");
  expect(initial.prevBackground).toBe("rgba(14, 14, 14, 0.86)");
  expect(initial.prevColor).toBe("rgb(200, 255, 0)");
  expect(initial.arrowSize).toEqual([64, 64]);
  expect(initial.fullWidth).toBe(true);
  expect(initial.arrowsInsideImage).toBe(true);
  expect(initial.arrowsCenteredOnImage).toBe(true);
  expect(initial.openBackground).toBe("rgb(14, 14, 14)");
  expect(initial.openText).toBe("Open image ↗");
  expect(initial.label).toBe("Screenshot 01");
  expect(initial.rows).toBeGreaterThan(1);
  expect(initial.trayOverflow).toBe(0);
  expect(initial.hasHorizontalRail).toBe(false);
  expect(initial.activeThumb).toBe("01");

  const prev = gallery.locator(".site-gallery__arrow--prev");
  const next = gallery.locator(".site-gallery__arrow--next");
  const slide = gallery.locator(".site-gallery__slide");
  const open = gallery.locator(".site-gallery__open");
  await slide.hover({ position: { x: 220, y: 140 } });
  await expect
    .poll(() => prev.evaluate((element) => getComputedStyle(element).opacity))
    .toBe("1");
  await expect
    .poll(() =>
      prev.evaluate((element) => getComputedStyle(element).pointerEvents),
    )
    .toBe("auto");
  await expect
    .poll(() =>
      open.evaluate((element) => getComputedStyle(element).backgroundColor),
    )
    .toBe("rgb(14, 14, 14)");
  await open.hover();
  await expect
    .poll(() =>
      open.evaluate((element) => getComputedStyle(element).backgroundColor),
    )
    .toBe("rgb(200, 255, 0)");

  await page.mouse.move(4, 4);
  await expect
    .poll(() => prev.evaluate((element) => getComputedStyle(element).opacity))
    .toBe("0");

  await prev.focus();
  await page.keyboard.press("Tab");
  await expect(slide).toBeFocused();
  await expect
    .poll(() => prev.evaluate((element) => getComputedStyle(element).opacity))
    .toBe("1");
  await expect
    .poll(() =>
      open.evaluate((element) => getComputedStyle(element).backgroundColor),
    )
    .toBe("rgb(200, 255, 0)");

  await next.click();
  await expect(gallery.locator(".site-gallery__label")).toHaveText(
    "Screenshot 02",
  );
  await expect(gallery.locator(".site-gallery__thumbs-head")).toContainText(
    "02 / 12",
  );
  const transition = await gallery.evaluate((section) => {
    const incoming = section.querySelector<HTMLElement>(
      ".site-gallery__image .site-gallery__layer--in",
    );
    const outgoing = section.querySelector<HTMLElement>(
      ".site-gallery__image .site-gallery__layer--out",
    );
    if (!incoming || !outgoing) {
      throw new Error("Gallery swipe layers missing");
    }
    return {
      incomingDir: incoming.classList.contains("dir-next"),
      outgoingDir: outgoing.classList.contains("dir-next"),
      incomingAnimation: getComputedStyle(incoming).animationName,
      outgoingAnimation: getComputedStyle(outgoing).animationName,
      incomingFilter: getComputedStyle(incoming).filter,
    };
  });
  expect(transition.incomingDir).toBe(true);
  expect(transition.outgoingDir).toBe(true);
  expect(transition.incomingAnimation).toBe("site-gallery-swipe-in-next");
  expect(transition.outgoingAnimation).toBe("site-gallery-swipe-out-next");
  expect(transition.incomingFilter).toBe("none");
  await expect(gallery.locator(".site-gallery__layer--out")).toHaveCount(0);
  await expect(gallery.locator(".site-gallery__layer--in img")).toHaveAttribute(
    "src",
    /fixtureImage2/,
  );

  await prev.click();
  await expect(gallery.locator(".site-gallery__label")).toHaveText(
    "Screenshot 01",
  );
  await prev.click();
  await expect(gallery.locator(".site-gallery__label")).toHaveText(
    "Screenshot 12",
  );
  await expect(
    gallery.locator(
      ".site-gallery__thumb.is-current .site-gallery__thumb-label",
    ),
  ).toHaveText("12");

  await gallery.locator(".site-gallery__thumb").nth(4).click();
  await expect(gallery.locator(".site-gallery__label")).toHaveText(
    "Screenshot 05",
  );
  await expect(gallery.locator(".site-gallery__layer--out")).toHaveCount(0);
  await expect(gallery.locator(".site-gallery__layer--in img")).toHaveAttribute(
    "src",
    /fixtureImage5/,
  );
  await expect(slide).toHaveAttribute(
    "aria-label",
    "Open image 5 of 12: Alpha Web Project",
  );
});

test("gallery lightbox has arrow controls, keyboard navigation and returns focus", async ({
  page,
}) => {
  await gotoFixture(page, "/projects/alpha-web");
  const gallery = page.locator(".site-project__gallery");
  await gallery.scrollIntoViewIfNeeded();
  await gallery.locator(".site-gallery__slide").hover({
    position: { x: 220, y: 140 },
  });
  await expect
    .poll(() =>
      gallery
        .locator(".site-gallery__arrow--next")
        .evaluate((element) => getComputedStyle(element).opacity),
    )
    .toBe("1");
  await gallery.locator(".site-gallery__arrow--next").click();
  await expect(gallery.locator(".site-gallery__label")).toHaveText(
    "Screenshot 02",
  );
  await gallery.locator(".site-gallery__slide").click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute(
    "aria-label",
    "Alpha Web Project image 2 of 12",
  );
  await expect(dialog.locator(".site-lightbox__close")).toBeFocused();
  await expect(dialog.locator(".site-lightbox__arrow")).toHaveCount(2);
  await expect(dialog.locator(".site-lightbox__keys")).toBeVisible();
  await expect(dialog.locator(".site-lightbox__keys")).toHaveText(
    "Use ← and → to move · Esc to close",
  );
  await dialog.evaluate(async (element) => {
    await Promise.allSettled(
      element.getAnimations().map((animation) => animation.finished),
    );
  });

  const lightboxArrows = await dialog.evaluate((element) => {
    const prev = element.querySelector<HTMLElement>(
      ".site-lightbox__arrow--prev",
    );
    const next = element.querySelector<HTMLElement>(
      ".site-lightbox__arrow--next",
    );
    const image = element.querySelector<HTMLElement>(".site-lightbox__image");
    if (!prev || !next || !image) {
      throw new Error("Lightbox arrows missing");
    }
    const prevStyle = getComputedStyle(prev);
    const prevBox = prev.getBoundingClientRect();
    const nextBox = next.getBoundingClientRect();
    const imageBox = image.getBoundingClientRect();
    return {
      text: [prev.textContent.trim(), next.textContent.trim()],
      opacity: prevStyle.opacity,
      background: prevStyle.backgroundColor,
      color: prevStyle.color,
      size: [Math.round(prevBox.width), Math.round(prevBox.height)],
      insideImage:
        prevBox.left >= imageBox.left &&
        prevBox.right <= imageBox.right &&
        nextBox.left >= imageBox.left &&
        nextBox.right <= imageBox.right,
    };
  });
  expect(lightboxArrows).toEqual({
    text: ["←", "→"],
    opacity: "1",
    background: "rgba(14, 14, 14, 0.86)",
    color: "rgb(200, 255, 0)",
    size: [52, 52],
    insideImage: true,
  });

  await dialog.getByRole("button", { name: "Next image" }).click();
  await expect(dialog).toHaveAttribute(
    "aria-label",
    "Alpha Web Project image 3 of 12",
  );
  await expect(dialog.locator(".site-lightbox__bar")).toContainText("03 / 12");
  const lightboxTransition = await dialog.evaluate((element) => {
    const incoming = element.querySelector<HTMLElement>(
      ".site-lightbox__image .site-gallery__layer--in",
    );
    const outgoing = element.querySelector<HTMLElement>(
      ".site-lightbox__image .site-gallery__layer--out",
    );
    if (!incoming || !outgoing) {
      throw new Error("Lightbox swipe layers missing");
    }
    return {
      incomingAnimation: getComputedStyle(incoming).animationName,
      outgoingAnimation: getComputedStyle(outgoing).animationName,
      filter: getComputedStyle(incoming).filter,
    };
  });
  expect(lightboxTransition.incomingAnimation).toBe(
    "site-gallery-swipe-in-next",
  );
  expect(lightboxTransition.outgoingAnimation).toBe(
    "site-gallery-swipe-out-next",
  );
  expect(lightboxTransition.filter).toBe("none");

  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAttribute(
    "aria-label",
    "Alpha Web Project image 4 of 12",
  );

  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toHaveAttribute(
    "aria-label",
    "Alpha Web Project image 3 of 12",
  );

  await dialog.locator(".site-lightbox__close").click();
  await expect(dialog).toHaveCount(0);
  await expect(gallery.locator(".site-gallery__label")).toHaveText(
    "Screenshot 03",
  );
  await expect(gallery.locator(".site-gallery__slide")).toBeFocused();
});

test("mobile lightbox hides keyboard shortcut hints", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoFixture(page, "/projects/alpha-web");
  const gallery = page.locator(".site-project__gallery");
  await gallery.scrollIntoViewIfNeeded();
  await gallery.locator(".site-gallery__slide").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".site-lightbox__foot")).toContainText(
    "Image 1 of 12",
  );
  await expect(dialog.locator(".site-lightbox__keys")).toBeHidden();
  await expect(dialog.locator(".site-lightbox__close")).toBeVisible();
});

test("single-image gallery hides navigation controls", async ({ page }) => {
  await gotoFixture(page, "/projects/beta-game");
  const gallery = page.locator(".site-project__gallery");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator(".site-gallery__slide")).toHaveCount(1);
  await expect(gallery.locator(".site-gallery__arrow")).toHaveCount(0);
  await expect(gallery.locator(".site-gallery__thumb")).toHaveCount(0);
  await gallery.locator(".site-gallery__slide").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".site-lightbox__arrow")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});
