interface Finished {
  finished: boolean;
}

export interface LearningMilestones {
  sharedChapati: boolean;
  practice: Finished | null;
  additionPractice: Finished | null;
  bonusPractice: Finished | null;
}

export const MASTERY_STEPS = ["Exploring", "Practicing", "Growing", "Confident"] as const;

/** The four parent-facing levels map directly to completed child activities. */
export function masteryLevel(m: LearningMilestones): 0 | 1 | 2 | 3 | 4 {
  if (m.bonusPractice?.finished) return 4;
  if (m.additionPractice?.finished) return 3;
  if (m.practice?.finished) return 2;
  if (m.sharedChapati) return 1;
  return 0;
}

export const MASTERY_NOTES = [
  "No fraction activity completed yet.",
  "Exploring equal parts of one whole with chapati.",
  "Practising recognising equal parts and naming fractions.",
  "Growing confidence making matching pieces and adding fractions.",
  "Confident: completed all three Star Explorer challenges.",
] as const;
