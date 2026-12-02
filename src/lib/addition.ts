import type { Fraction } from "./fractions";

export interface AdditionQuestion {
  id: number;
  item: "Chapati" | "Mandazi" | "Chocolate bar";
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

/** All examples use one same-sized whole, divided into quarters. */
export function quarterCount(fraction: Fraction): number {
  return fraction[0] * (4 / fraction[1]);
}

export function additionAnswer(question: AdditionQuestion): Fraction {
  return [quarterCount(question.left) + quarterCount(question.right), 4];
}

export function matchingPieces(question: AdditionQuestion): Fraction[] {
  return Array.from({ length: additionAnswer(question)[0] }, (): Fraction => [1, 4]);
}