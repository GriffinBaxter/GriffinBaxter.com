import { expect, test } from "@playwright/test";
import { gotoFixture } from "./helpers";

test("contact form submits to Web3Forms and shows the success state", async ({
  page,
}) => {
  let submittedBody = "";
  await page.route("https://api.web3forms.com/submit", async (route) => {
    submittedBody = route.request().postData() ?? "";
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true }),
    });
  });

  await gotoFixture(page, "/about");
  await page.getByLabel("Name").fill("Ada Lovelace");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Message").fill("Hello from the test suite.");
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByRole("status")).toContainText("Message sent.");
  expect(submittedBody).toContain("Ada Lovelace");
  expect(submittedBody).toContain("ada@example.com");
  expect(submittedBody).toContain("Hello from the test suite.");
  expect(submittedBody).toContain("playwright-fixture");

  await page.getByRole("button", { name: "Write another" }).click();
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("");
});

test("contact form shows a provider error message", async ({ page }) => {
  await page.route("https://api.web3forms.com/submit", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: false,
        message: "Spam protection blocked this message.",
      }),
    });
  });

  await gotoFixture(page, "/about");
  await page.getByLabel("Name").fill("Ada Lovelace");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Message").fill("Hello from the test suite.");
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.locator(".site-contact__error")).toHaveText(
    "Spam protection blocked this message.",
  );
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeEnabled();
});
