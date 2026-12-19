import fs from "node:fs";
import path from "node:path";

import { parse } from "yaml";

export interface ParsedFrontmatter {
  data: unknown;
  content: string;
}

const openingPattern = /^---[ \t]*\r?\n/u;
const closingPattern = /^---[ \t]*(?:\r?\n|$)/mu;

export function parseFrontmatter(
  source: string,
  fileName: string,
): ParsedFrontmatter {
  const normalized = source.replace(/^\uFEFF/u, "");
  const opening = openingPattern.exec(normalized);
  if (!opening) {
    throw new Error(`Invalid frontmatter in ${fileName}: missing opening ---`);
  }

  const rest = normalized.slice(opening[0].length);
  const closing = closingPattern.exec(rest);
  if (!closing) {
    throw new Error(`Invalid frontmatter in ${fileName}: missing closing ---`);
  }

  const yamlText = rest.slice(0, closing.index);
  const rawContent = rest
    .slice(closing.index + closing[0].length)
    .replace(/\r\n/gu, "\n");

  try {
    const data: unknown = parse(yamlText);
    return { data: data ?? {}, content: rawContent };
  } catch (error) {
    const yamlError = error as {
      linePos?: { line: number; col: number }[];
      message?: string;
    };
    const position = yamlError.linePos?.[0];
    const location = position
      ? ` at line ${String(position.line + 1)}, column ${String(position.col)}`
      : "";
    const message = yamlError.message?.split("\n")[0] ?? String(error);
    throw new Error(
      `Invalid frontmatter in ${fileName}${location}: ${message}`,
      {
        cause: error,
      },
    );
  }
}

export function readFrontmatterFile(
  filePath: string,
  displayName = path.basename(filePath),
): ParsedFrontmatter {
  return parseFrontmatter(fs.readFileSync(filePath, "utf8"), displayName);
}
