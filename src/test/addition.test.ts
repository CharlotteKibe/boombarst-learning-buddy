import { describe, expect, it } from "vitest";

import { ADDITION_QUESTIONS, additionAnswer, matchingPieces, quarterCount } from "@/lib/addition";
import { OFFLINE_ACTIVITIES } from "@/lib/offline";
import { remainingSeconds } from "@/lib/session";

describe("whole-to-part addition", () => {
  it("splits a half into two quarters without changing its amount", () => {
    expect(quarterCount([1, 2])).toBe(2);
    expect(quarterCount([1, 4]) + quarterCount([1, 4])).toBe(quarterCount([1, 2]));
  });
  it("makes a half plus a quarter into three equal quarters", () => {
    const q = ADDITION_QUESTIONS[1];
    if (!q) throw new Error("Missing mandazi question");
    expect(matchingPieces(q)).toEqual([[1, 4], [1, 4], [1, 4]]);
    expect(additionAnswer(q)).toEqual([3, 4]);
  });
  it("has five exercises ending with four quarters making one whole", () => {
    expect(ADDITION_QUESTIONS).toHaveLength(5);
    expect(ADDITION_QUESTIONS.map(additionAnswer)).toEqual([[2, 4], [3, 4], [3, 4], [3, 4], [4, 4]]);
    for (const question of ADDITION_QUESTIONS) {
      expect(question.options).toContainEqual(additionAnswer(question));
      expect(additionAnswer(question)[0]).toBeLessThanOrEqual(4);
    }
  });
});

describe("two offline activities", () => {
  it("uses plate circles divided into thirds, sixths and eighths", () => {
    expect(OFFLINE_ACTIVITIES).toHaveLength(2);
    expect(OFFLINE_ACTIVITIES[0].divisions).toEqual([3, 6, 8]);
  });
  it("uses a ground square divided into four equal quarters", () => {
    expect(OFFLINE_ACTIVITIES[1].divisions).toEqual([4]);
  });
});

it("excludes a five-minute break from the 30-minute countdown", () => {
  const start = 1000;
  expect(remainingSeconds(start, start + 60000)).toBe(1740);
  expect(remainingSeconds(start, start + 360000, 300000)).toBe(1740);
  expect(remainingSeconds(start, start + 361000, 300000)).toBe(1739);
});