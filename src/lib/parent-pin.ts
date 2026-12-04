export const DEFAULT_PARENT_PIN = "1234";
export const PARENT_PIN_KEY = "boombarst.parent-pin.v1";
export const GROWN_UP_CHECK = { question: "Grown-up check: what is 7 × 8?", answer: "56" } as const;

export function validParentPin(value: string): boolean {
  return /^\d{4}$/.test(value);
}

export function currentParentPin(): string {
  try {
    const saved = window.localStorage.getItem(PARENT_PIN_KEY);
    return saved && validParentPin(saved) ? saved : DEFAULT_PARENT_PIN;
  } catch {
    return DEFAULT_PARENT_PIN;
  }
}

export function saveParentPin(value: string): void {
  if (!validParentPin(value)) throw new Error("A parent PIN must contain exactly four digits.");
  try {
    window.localStorage.setItem(PARENT_PIN_KEY, value);
  } catch {
    throw new Error("This device could not save the PIN. Please check browser storage settings.");
  }
}

export function clearParentPin(): void {
  try {
    window.localStorage.removeItem(PARENT_PIN_KEY);
  } catch {
    // The in-memory session can still be cleared when storage is unavailable.
  }
}
