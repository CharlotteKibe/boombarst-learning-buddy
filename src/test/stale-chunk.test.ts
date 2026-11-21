import { describe, expect, it } from "vitest";

import { freshUrl, isStaleChunkError, recentlyReloaded } from "@/lib/stale-chunk";

describe("stale page file recovery", () => {
  it("recognises the missing-file error from an outdated tab", () => {
    expect(
      isStaleChunkError(
        new TypeError("Failed to fetch dynamically imported module: https://x.lovable.app/assets/parent-Bj2-xYcb.js"),
      ),
    ).toBe(true);
    expect(isStaleChunkError(new Error("Something else broke"))).toBe(false);
  });

  it("reloads only once within 30 seconds", () => {
    const now = 1_000_000;
    const reloaded = freshUrl("https://x.lovable.app/parent", now);
    expect(recentlyReloaded("https://x.lovable.app/parent", now)).toBe(false);
    expect(recentlyReloaded(reloaded, now + 5_000)).toBe(true);
    expect(recentlyReloaded(reloaded, now + 31_000)).toBe(false);
  });
});
