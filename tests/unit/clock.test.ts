import { afterEach, describe, expect, it, vi } from "vitest";
import { contentNow } from "../../src/clock";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("contentNow", () => {
  it("uses CONTENT_NOW outside production", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("CONTENT_NOW", "2026-12-15T00:00:00.000Z");
    expect(contentNow()).toBe(Date.parse("2026-12-15T00:00:00.000Z"));
  });

  it("ignores CONTENT_NOW in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CONTENT_NOW", "2026-12-15T00:00:00.000Z");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T00:00:00.000Z"));
    expect(contentNow()).toBe(Date.parse("2026-12-20T00:00:00.000Z"));
  });

  it("falls back to the real clock when CONTENT_NOW is invalid", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("CONTENT_NOW", "not a date");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T00:00:00.000Z"));
    expect(contentNow()).toBe(Date.parse("2026-12-20T00:00:00.000Z"));
  });
});
