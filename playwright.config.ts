import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { FIXTURE_NOW } from "./tests/e2e/fixture-clock";

const port = 3100;
const baseURL = `http://127.0.0.1:${String(port)}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 8_000 },
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${String(port)}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      CONTENT_NOW: FIXTURE_NOW,
      CONTENT_SOURCE: "local",
      LOCAL_CONTENT_DIR: path.resolve("fixtures", "site-content"),
      NEXT_DIST_DIR: ".next-e2e",
      NEXT_PUBLIC_CONTENT_SOURCE: "local",
      NEXT_PUBLIC_UPLOADTHING_APP_ID: "playwright-fixture",
      NEXT_PUBLIC_WEB3FORMS_KEY: "playwright-fixture",
    },
  },
});
