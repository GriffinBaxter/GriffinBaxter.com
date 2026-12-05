import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import dotenv from "dotenv";

dotenv.config();

const configured = process.env.LOCAL_CONTENT_DIR;
if (!configured) {
  console.error("LOCAL_CONTENT_DIR is not set in .env");
  process.exit(1);
}

const contentDir = path.resolve(configured);
if (!fs.existsSync(contentDir)) {
  console.error(`LOCAL_CONTENT_DIR does not exist: ${contentDir}`);
  process.exit(1);
}
if (!fs.existsSync(path.join(contentDir, "media-map.json"))) {
  console.error(`media-map.json is missing from ${contentDir}`);
  process.exit(1);
}

console.log(`Local content: ${contentDir}`);
const child = spawn("npm", ["run", "dev"], {
  env: {
    ...process.env,
    CONTENT_SOURCE: "local",
    LOCAL_CONTENT_DIR: contentDir,
    NEXT_PUBLIC_CONTENT_SOURCE: "local",
  },
  shell: process.platform === "win32",
  stdio: "inherit",
});

child.on("exit", (code) => process.exit(code ?? 0));
