/*
 * After a new version is published, a tab that is still open may ask for old page files
 * that no longer exist ("Failed to fetch dynamically imported module"). Reloading once
 * fetches the new version. The guard lives in the URL (not storage — "Zero Data Stored")
 * so a page that is truly broken does not reload forever.
 */

const PARAM = "fresh";
const WINDOW_MS = 30_000;

const STALE_CHUNK =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading chunk .* failed/i;

export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return STALE_CHUNK.test(message);
}

/** True when the URL shows we already reloaded for this problem a moment ago. */
export function recentlyReloaded(href: string, now: number): boolean {
  const stamp = Number(new URL(href).searchParams.get(PARAM));
  return Number.isFinite(stamp) && stamp > 0 && now - stamp < WINDOW_MS;
}

export function freshUrl(href: string, now: number): string {
  const url = new URL(href);
  url.searchParams.set(PARAM, String(now));
  return url.toString();
}

/** Reloads the page once to pick up the latest version. Returns false if it already tried. */
export function reloadForNewVersion(): boolean {
  if (typeof window === "undefined") return false;
  const now = Date.now();
  if (recentlyReloaded(window.location.href, now)) return false;
  window.location.replace(freshUrl(window.location.href, now));
  return true;
}

/** Removes the reload marker from the address bar once the page has loaded fine. */
export function clearReloadMarker() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has(PARAM)) return;
  url.searchParams.delete(PARAM);
  window.history.replaceState(window.history.state, "", url.toString());
}

let installed = false;
export function installStaleChunkRecovery() {
  if (typeof window === "undefined" || installed) return;
  installed = true;
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForNewVersion()) event.preventDefault();
  });
}
