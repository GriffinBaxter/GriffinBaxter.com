import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test("CSP and frame headers protect pages without blocking required resources", async ({
  page,
  request,
}) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const headers = response.headers();
  const csp = headers["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("script-src 'self' 'unsafe-inline'");
  expect(csp).toContain("connect-src 'self' https://api.web3forms.com");
  expect(csp).toContain("frame-src https://www.youtube.com");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(headers["x-frame-options"]).toBe("DENY");

  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });

  for (const path of ["/", "/projects", "/projects/alpha-web", "/about"]) {
    await gotoFixture(page, path);
    await expect(page.locator("main")).toBeVisible();
  }

  expect(errors).toEqual([]);
});
