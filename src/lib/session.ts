/** A Boombarst session is capped at 30 minutes. */
export const SESSION_LIMIT_SECONDS = 30 * 60;

/**
 * Seconds left in the session, never above the cap and never below zero.
 * `pausedMs` is time spent paused (green leaf / red shield), which doesn't count.
 */
export function remainingSeconds(startedAt: number, now: number, pausedMs = 0): number {
  const elapsed = Math.floor((now - startedAt - Math.max(0, pausedMs)) / 1000);
  return Math.min(SESSION_LIMIT_SECONDS, Math.max(0, SESSION_LIMIT_SECONDS - elapsed));
}

/** Formats seconds as mm:ss, clamped to the session cap (so the most it shows is 30:00). */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.min(SESSION_LIMIT_SECONDS, Math.floor(seconds)));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
