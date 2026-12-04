export type StoredSubject = "math" | "science" | "socialstudies" | "kiswahili";
export type StoredTopic = "fractions" | "placevalue" | "numberlines";

export interface StoredPractice {
  firstTryCorrect: number;
  total: number;
  finished: boolean;
}

export interface StoredHelpEvent {
  id: number;
  kind: "leaf";
  at: string;
  where: string;
}

/** Only the latest handoff is kept locally. Safety-shield activity has no field here. */
export interface SessionSnapshot {
  version: 1;
  elapsed: number;
  subject: StoredSubject | null;
  topic: StoredTopic | null;
  sharedChapati: boolean;
  practice: StoredPractice | null;
  additionPractice: StoredPractice | null;
  bonusPractice: StoredPractice | null;
  helpEvents: StoredHelpEvent[];
}

export const LATEST_SESSION_KEY = "boombarst.latest-session.v1";

const subjects: StoredSubject[] = ["math", "science", "socialstudies", "kiswahili"];
const topics: StoredTopic[] = ["fractions", "placevalue", "numberlines"];
const record = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null ? value as Record<string, unknown> : null;

function practice(value: unknown): StoredPractice | null {
  const item = record(value);
  if (!item) return null;
  const { firstTryCorrect, total, finished } = item;
  if (typeof firstTryCorrect !== "number" || typeof total !== "number" || typeof finished !== "boolean") return null;
  if (firstTryCorrect < 0 || total < 0 || firstTryCorrect > total) return null;
  return { firstTryCorrect, total, finished };
}

export function parseSessionSnapshot(raw: string | null): SessionSnapshot | null {
  if (!raw) return null;
  try {
    const item = record(JSON.parse(raw));
    if (!item || item["version"] !== 1 || typeof item["elapsed"] !== "number" || !Number.isFinite(item["elapsed"])) return null;
    const subject = item["subject"];
    const topic = item["topic"];
    const help = Array.isArray(item["helpEvents"]) ? item["helpEvents"] : [];
    const helpEvents = help.flatMap((value): StoredHelpEvent[] => {
      const event = record(value);
      if (!event || typeof event["id"] !== "number" || event["kind"] !== "leaf" || typeof event["at"] !== "string" || typeof event["where"] !== "string") return [];
      if (!Number.isFinite(Date.parse(event["at"]))) return [];
      return [{ id: event["id"], kind: "leaf", at: event["at"], where: event["where"] }];
    });
    return {
      version: 1,
      elapsed: Math.max(0, Math.min(30 * 60, item["elapsed"])),
      subject: subjects.includes(subject as StoredSubject) ? subject as StoredSubject : null,
      topic: topics.includes(topic as StoredTopic) ? topic as StoredTopic : null,
      sharedChapati: item["sharedChapati"] === true,
      practice: practice(item["practice"]),
      additionPractice: practice(item["additionPractice"]),
      bonusPractice: practice(item["bonusPractice"]),
      helpEvents,
    };
  } catch {
    return null;
  }
}

export function loadLatestSession(): SessionSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    return parseSessionSnapshot(window.localStorage.getItem(LATEST_SESSION_KEY));
  } catch {
    return null;
  }
}

export function saveLatestSession(snapshot: SessionSnapshot): void {
  try {
    window.localStorage.setItem(LATEST_SESSION_KEY, JSON.stringify(snapshot));
  } catch {
    // A full or disabled store must never interrupt the child's lesson.
  }
}

export function clearLatestSession(): void {
  try {
    window.localStorage.removeItem(LATEST_SESSION_KEY);
  } catch {
    // Storage can be unavailable in private browsing; in-memory state still clears.
  }
}
