// Loads what's published in the admin (text, photos, SEO, settings, articles) from the CMS API
// and applies it to the site's content (src/lib/site.ts) before a page renders.
//
// Pages render on Wix's servers for every visit, so a change saved in the admin shows on the
// website within CACHE_MS, with no rebuild. If the API is slow or down, the site keeps the last
// content it loaded (or the built-in content) and tries again shortly.
import { CMS_API_URL } from "./cms-config";
import { applyCms } from "./site";

const CACHE_MS = 30_000;
const RETRY_MS = 10_000;
const TIMEOUT_MS = 2500;

let loadedAt = 0;
let nextTry = 0;
let generatedAt: string | null = null;
let lastError: string | null = null;

export async function loadCms(): Promise<void> {
  if (!CMS_API_URL) return;
  const now = Date.now();
  if (now - loadedAt < CACHE_MS || now < nextTry) return;
  // Each request fetches for itself: a Worker can't await another request's fetch.
  try {
    const res = await fetch(`${CMS_API_URL}/api/public/content`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new Error(`CMS returned ${res.status}`);
    const data = await res.json();
    applyCms(data);
    loadedAt = Date.now();
    generatedAt = data.generatedAt ?? null;
    lastError = null;
  } catch (err) {
    lastError = err instanceof Error ? err.message : String(err);
    nextTry = Date.now() + RETRY_MS;
    console.error("[cms] couldn't load content:", lastError);
  }
}

/** For /cms-status.json, which the admin's dashboard reads. */
export function cmsStatus() {
  return {
    configured: Boolean(CMS_API_URL),
    connected: Boolean(generatedAt) && !lastError,
    contentGeneratedAt: generatedAt,
    loadedAt: loadedAt ? new Date(loadedAt).toISOString() : null,
    error: lastError,
  };
}
