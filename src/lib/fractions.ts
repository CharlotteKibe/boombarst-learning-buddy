export type Fraction = [number, number];
export interface ShapeSpec {
  type: "pie" | "bar" | "triangle";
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

const pick = (id: number, prompt: string, target: Fraction, shapes: ShapeSpec[]): Question => ({
  id,
  kind: "pick",
  prompt,
  target,
  shapes,
  answerIndex: shapes.findIndex((s) => s.shaded === target[0] && s.parts === target[1]),
});

export const FRACTION_QUESTIONS: Question[] = [
  pick(1, "Which mandazi shows", [1, 2], [
    { type: "pie", parts: 3, shaded: 1 },
    { type: "triangle", parts: 2, shaded: 1 },
    { type: "pie", parts: 4, shaded: 1 },
  ]),
  pick(2, "Which chapati shows", [1, 4], [
    { type: "pie", parts: 4, shaded: 1 },
    { type: "pie", parts: 2, shaded: 1 },
    { type: "pie", parts: 3, shaded: 1 },
  ]),
  pick(3, "Which chocolate bar shows", [1, 3], [
    { type: "bar", parts: 2, shaded: 1 },
    { type: "bar", parts: 4, shaded: 1 },
    { type: "bar", parts: 3, shaded: 1 },
  ]),
  pick(4, "Which shape shows", [1, 5], [
    { type: "bar", parts: 5, shaded: 1 },
    { type: "pie", parts: 4, shaded: 1 },
    { type: "bar", parts: 6, shaded: 1 },
  ]),
  pick(5, "Which shape shows", [1, 6], [
    { type: "pie", parts: 5, shaded: 1 },
    { type: "bar", parts: 3, shaded: 1 },
    { type: "pie", parts: 6, shaded: 1 },
  ]),
];

export const sameFraction = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];

/** Stars for a finished round: one per question answered right on the first try. */
export const starsFor = (firstTryCorrect: number) => firstTryCorrect;
