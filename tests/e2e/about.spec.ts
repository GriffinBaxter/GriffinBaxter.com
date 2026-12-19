import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test("about combines bio and contact in a top-aligned layout with a single header rule", async ({
  page,
}) => {
  await gotoFixture(page, "/about");

  const layout = await page.evaluate(() => {
    const inner = document.querySelector<HTMLElement>(".site-about__inner");
    const head = document.querySelector<HTMLElement>(".site-about__head");
    const grid = document.querySelector<HTMLElement>(".site-about__grid");
    const bio = document.querySelector<HTMLElement>(".site-about__bio");
    const contact = document.querySelector<HTMLElement>(".site-about__contact");
    if (!inner || !head || !grid || !bio || !contact) {
      throw new Error("About markup missing");
    }
    const style = getComputedStyle(inner);
    return {
      justifyContent: style.justifyContent,
      headBorderBottom: getComputedStyle(head).borderBottomWidth,
      gridBorderTop: getComputedStyle(grid).borderTopWidth,
      bioBorderTop: getComputedStyle(bio).borderTopWidth,
      contactBorderTop: getComputedStyle(contact).borderTopWidth,
      columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      paragraphs: bio.querySelectorAll("p").length,
      projectsHref:
        bio
          .querySelector<HTMLAnchorElement>(".site-about__projects")
          ?.getAttribute("href") ?? null,
      socials: bio.querySelectorAll(".site-about__links a").length,
      contactIntro:
        contact
          .querySelector<HTMLElement>(".site-about__contact-intro")
          ?.textContent.trim() ?? null,
      formFields: contact.querySelectorAll("input, textarea").length,
      submitText:
        contact
          .querySelector<HTMLButtonElement>(".site-contact__send")
          ?.textContent.trim() ?? null,
    };
  });

  expect(layout).toEqual({
    justifyContent: "normal",
    headBorderBottom: "1px",
    gridBorderTop: "0px",
    bioBorderTop: "0px",
    contactBorderTop: "0px",
    columns: 2,
    paragraphs: 2,
    projectsHref: "/projects",
    socials: 2,
    contactIntro:
      "Questions or thoughts about a project, or anything else? Send me a message.",
    formFields: 3,
    submitText: "Send message",
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await gotoFixture(page, "/about");
  const columns = await page
    .locator(".site-about__grid")
    .evaluate(
      (element) =>
        getComputedStyle(element).gridTemplateColumns.split(" ").length,
    );
  expect(columns).toBe(1);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("contact redirects to about contact section and nav omits contact", async ({
  page,
}) => {
  await page.goto("/contact");
  await expect(page).toHaveURL(/\/about#contact$/);
  await expect(page.locator("#contact form")).toBeVisible();
  await expect(page.locator(".site-top nav a")).toHaveText([
    "Home",
    "Projects",
    "About",
  ]);
  await expect(page.locator('.site-top nav a[aria-current="page"]')).toHaveText(
    "About",
  );
});

test("home shows the profile summary with a link to about", async ({
  page,
}) => {
  await gotoFixture(page, "/");
  const helper = page.locator(".site-intro__helper");
  await expect(helper).toBeVisible();
  await expect(helper).toContainText(
    "Synthetic profile copy used by automated tests for layout and rendering checks.",
  );
  const link = helper.getByRole("link", { name: /More about me/ });
  await expect(link).toHaveAttribute("href", "/about");
});
