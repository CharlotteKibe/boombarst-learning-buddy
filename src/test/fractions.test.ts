import { describe, expect, it } from "vitest";

import { nextChapatiStage } from "@/lib/chapati-intro";
import { FRACTION_QUESTIONS } from "@/lib/fractions";

describe("chapati intro", () => {
  it("goes whole -> halves -> quarters, then stops", () => {
    expect(nextChapatiStage("whole")).toBe("halves");
    expect(nextChapatiStage("halves")).toBe("quarters");
    expect(nextChapatiStage("quarters")).toBeNull();
  });
});

describe("practice questions", () => {
  it("has five questions for 1/2, 1/4, 1/3, 1/5, 1/6", () => {
    expect(FRACTION_QUESTIONS.map((q) => (q.kind === "pick" ? q.target.join("/") : ""))).toEqual([
      "1/2", "1/4", "1/3", "1/5", "1/6",
    ]);
  });
  it("each correct answer is a shape matching its fraction", () => {
    for (const q of FRACTION_QUESTIONS) {
      if (q.kind !== "pick") continue;
      const s = q.shapes[q.answerIndex];
      expect(s?.parts).toBe(q.target[1]);
      expect(s?.shaded).toBe(q.target[0]);
    }
  });
});
