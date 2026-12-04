import type { Fraction } from "./fractions";

export interface AdditionQuestion {
  id: number;
  item: "Chapati" | "Mandazi" | "Chocolate bar" | "Orange" | "Ugali" | "Watermelon";
  left: Fraction;
  right: Fraction;
  options: Fraction[];
}

export const ADDITION_RULE = "To add fractions, the pieces must be the same.";
export const ADDITION_QUESTIONS: AdditionQuestion[] = [
  { id: 1, item: "Chapati", left: [1, 4], right: [1, 4], options: [[1, 4], [2, 4], [3, 4]] },
  { id: 2, item: "Mandazi", left: [1, 2], right: [1, 4], options: [[3, 4], [2, 4], [1, 4]] },
  { id: 3, item: "Chocolate bar", left: [1, 4], right: [2, 4], options: [[2, 4], [4, 4], [3, 4]] },
  { id: 4, item: "Chapati", left: [2, 4], right: [1, 4], options: [[3, 4], [1, 4], [2, 4]] },
  { id: 5, item: "Chapati", left: [3, 4], right: [1, 4], options: [[3, 4], [4, 4], [2, 4]] },
];

export const BONUS_QUESTIONS: AdditionQuestion[] = [
  { id: 101, item: "Orange", left: [1, 3], right: [1, 6], options: [[2, 6], [3, 6], [4, 6]] },
  { id: 102, item: "Ugali", left: [1, 4], right: [1, 8], options: [[2, 8], [3, 8], [4, 8]] },
  { id: 103, item: "Watermelon", left: [1, 2], right: [1, 8], options: [[4, 8], [5, 8], [6, 8]] },
];

/** Every question uses the smaller piece as the common unit within one whole. */
export function additionParts(question: AdditionQuestion): number {
  return Math.max(question.left[1], question.right[1]);
}

export function pieceCount(fraction: Fraction, parts: number): number {
  return fraction[0] * (parts / fraction[1]);
}

export function quarterCount(fraction: Fraction): number {
  return pieceCount(fraction, 4);
}

export function additionAnswer(question: AdditionQuestion): Fraction {
  const parts = additionParts(question);
  return [pieceCount(question.left, parts) + pieceCount(question.right, parts), parts];
}

export function matchingPieces(question: AdditionQuestion): Fraction[] {
  const [count, parts] = additionAnswer(question);
  return Array.from({ length: count }, (): Fraction => [1, parts]);
}
