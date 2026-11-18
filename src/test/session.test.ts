import { describe, expect, it } from "vitest";

import { SESSION_LIMIT_SECONDS, formatClock, remainingSeconds } from "@/lib/session";

describe("30-minute session cap", () => {
  it("is 30 minutes long", () => {
    expect(SESSION_LIMIT_SECONDS).toBe(1800);
  });

  it("shows 30:00 at the start", () => {
    expect(formatClock(remainingSeconds(1_000, 1_000))).toBe("30:00");
  });

  it("never shows more than 30:00", () => {
    expect(formatClock(5000)).toBe("30:00");
    expect(remainingSeconds(10_000, 0)).toBe(1800);
  });

  it("counts down and stops at 00:00", () => {
    expect(formatClock(remainingSeconds(0, 61_000))).toBe("28:59");
    expect(remainingSeconds(0, 40 * 60_000)).toBe(0);
  });
});

describe("green leaf pauses the lesson", () => {
  it("does not count paused time against the 30 minutes", () => {
    // 10 minutes passed, 4 of them paused → only 6 minutes used.
    expect(formatClock(remainingSeconds(0, 10 * 60_000, 4 * 60_000))).toBe("24:00");
  });
});
