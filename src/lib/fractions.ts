export type Fraction = [number, number];
export interface ShapeSpec {
  type: "pie" | "bar";
  parts: number;
  shaded: number;
}

export type Question =
  | {
      id: number;
      kind: "name";
      prompt: string;
      shape: ShapeSpec;
      options: Fraction[];
      answer: Fraction;
    }
  | {
      id: number;
      kind: "pick";
      prompt: string;
      target: Fraction;
      shapes: ShapeSpec[];
      answerIndex: number;
    };

export const FRACTION_QUESTIONS: Question[] = [
  {
    id: 1,
    kind: "name",
    prompt: "How much of the pizza is colored?",
    shape: { type: "pie", parts: 2, shaded: 1 },
    options: [
      [1, 2],
      [1, 3],
      [1, 4],
    ],
    answer: [1, 2],
  },
  {
    id: 2,
    kind: "name",
    prompt: "How much of the chocolate bar is colored?",
    shape: { type: "bar", parts: 4, shaded: 1 },
    options: [
      [1, 2],
      [1, 4],
      [1, 3],
    ],
    answer: [1, 4],
  },
  {
    id: 3,
    kind: "pick",
    prompt: "Tap the shape that shows",
    target: [1, 3],
    shapes: [
      { type: "pie", parts: 4, shaded: 1 },
      { type: "pie", parts: 3, shaded: 1 },
      { type: "pie", parts: 2, shaded: 1 },
    ],
    answerIndex: 1,
  },
  {
    id: 4,
    kind: "name",
    prompt: "How much of the pizza is colored?",
    shape: { type: "pie", parts: 4, shaded: 3 },
    options: [
      [1, 4],
      [3, 4],
      [2, 4],
    ],
    answer: [3, 4],
  },
  {
    id: 5,
    kind: "pick",
    prompt: "Tap the bar that shows",
    target: [1, 2],
    shapes: [
      { type: "bar", parts: 4, shaded: 1 },
      { type: "bar", parts: 3, shaded: 1 },
      { type: "bar", parts: 2, shaded: 1 },
    ],
    answerIndex: 2,
  },
  {
    id: 6,
    kind: "name",
    prompt: "How much of the chocolate bar is colored?",
    shape: { type: "bar", parts: 3, shaded: 2 },
    options: [
      [1, 3],
      [2, 3],
      [3, 4],
    ],
    answer: [2, 3],
  },
];

export const sameFraction = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];

/** Stars for a finished round: one per question answered right on the first try. */
export const starsFor = (firstTryCorrect: number) => firstTryCorrect;
