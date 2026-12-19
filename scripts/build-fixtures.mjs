import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sourceDir = path.join(root, "fixtures", "site-content");

const files = fs
  .readdirSync(sourceDir)
  .filter(
    (name) =>
      name === "_site.md" || /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/u.test(name),
  );
if (files.length === 0) {
  throw new Error(`No fixture Markdown files found in ${sourceDir}`);
}

const result = spawnSync(
  process.execPath,
  [path.join("node_modules", "next", "dist", "bin", "next"), "build"],
  {
    cwd: root,
    env: {
      ...process.env,
      CONTENT_DIR: sourceDir,
      NEXT_PUBLIC_UPLOADTHING_APP_ID:
        process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID || "fixture-app",
      NEXT_PUBLIC_WEB3FORMS_KEY:
        process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "fixture-key",
    },
    stdio: "inherit",
  },
);

if (result.error) throw result.error;
process.exit(result.status ?? 1);
