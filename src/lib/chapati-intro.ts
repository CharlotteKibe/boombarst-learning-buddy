export type ChapatiStage = "whole" | "halves" | "quarters";

export const CHAPATI_PARTS: Record<ChapatiStage, 1 | 2 | 4> = { whole: 1, halves: 2, quarters: 4 };

export const CHAPATI_LINES: Record<ChapatiStage, string> = {
  whole:
    "Fractions are about sharing equally. Here is one whole chapati! Let's share it, you and me. Tap the chapati to cut it into two equal parts.",
  halves:
    "Yum! You get one half, and I get one half. Oh look, two friends are joining us! Tap the chapati to share it into four equal parts.",
  quarters: "Good job! Now each of us gets one quarter. Four quarters make one whole chapati!",
};

export const nextChapatiStage = (s: ChapatiStage): ChapatiStage | null =>
  s === "whole" ? "halves" : s === "halves" ? "quarters" : null;
