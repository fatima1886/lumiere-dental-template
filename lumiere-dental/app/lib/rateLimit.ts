/**
 * A simple in-memory rate limiter: "at most N requests per key per time window".
 * Best-effort only: on hosts like Vercel each server instance has its own
 * memory, so this slows down bursts but is not a hard guarantee.
 * The database check in the route adds a second layer.
 */
const hits = new Map<string, number[]>();

export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }

  recent.push(now);
  hits.set(key, recent);

  // Tidy up so the map cannot grow forever.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((time) => now - time >= windowMs)) hits.delete(k);
    }
  }
  return false;
}