import { parseNzDate } from "./format";

export function contentNow(): number {
  if (process.env.NODE_ENV !== "production") {
    const override = process.env.CONTENT_NOW;
    if (override) {
      const timestamp = parseNzDate(override).getTime();
      if (!Number.isNaN(timestamp)) return timestamp;
    }
  }
  return Date.now();
}
