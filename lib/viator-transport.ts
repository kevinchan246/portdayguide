// These four Partner API calls only read the catalogue (including the search POSTs).
// Keep retry logic out of checkout, tracking and all other writes.
type CataloguePath = "/destinations" | "/products/search" | "/search/freetext" | "/availability/schedules/bulk";
const retryable = new Set([408, 429, 500, 502, 503, 504]);

export class CatalogueError extends Error {
  retryAfter: number;
  constructor(path: string, reason: string, retryAfter = 0) {
    super(`${path} ${reason}`);
    this.retryAfter = retryAfter;
  }
}

function serverDelay(response: Response, now: number) {
  const value = response.headers.get("retry-after")?.trim();
  if (value) {
    const ms = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - now;
    if (Number.isFinite(ms) && ms >= 0) return ms;
  }
  if (response.status === 429) return 10_000;
  if (response.status === 503) return 60_000;
  return 0;
}

export function createCatalogueReader(
  send: typeof fetch,
  wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)),
  now = Date.now,
) {
  const cooldowns = new Map<string, number>();
  return async function read<T>(url: string, init: RequestInit): Promise<T> {
    const endpoint = new URL(url);
    const path = endpoint.pathname.replace(/^\/partner/, "") as CataloguePath;
    const known = ["/destinations", "/products/search", "/search/freetext", "/availability/schedules/bulk"];
    if (!known.includes(path)) throw new Error("Unsupported catalogue operation");
    const optional = path === "/availability/schedules/bulk";
    const key = endpoint.origin + path;
    const deadline = now() + (optional ? 2000 : 6000);
    for (let attempt = 0; ; attempt++) {
      const cooldown = (cooldowns.get(key) || 0) - now();
      if (cooldown > 0) throw new CatalogueError(path, "cooldown", Math.ceil(cooldown / 1000));
      const remaining = deadline - now();
      if (remaining <= 0) throw new CatalogueError(path, "timeout");
      let failure: CatalogueError;
      let delay = 250 + Math.floor(Math.random() * 250);
      try {
        const response = await send(url, { ...init, signal: AbortSignal.timeout(Math.min(remaining, 4000)) });
        if (response.ok) return await response.json() as T;
        void response.body?.cancel().catch(() => {});
        const pause = serverDelay(response, now());
        if (pause) cooldowns.set(key, Math.max(cooldowns.get(key) || 0, now() + pause));
        failure = new CatalogueError(path, `HTTP ${response.status}`, Math.ceil(pause / 1000));
        if (!retryable.has(response.status)) throw failure;
        delay = Math.max(delay, pause);
      } catch (error) {
        if (error instanceof CatalogueError) throw error;
        // Never log raw fetch errors, request headers or a partner response body.
        failure = new CatalogueError(path, error instanceof SyntaxError ? "invalid JSON" : "transport failure");
      }
      if (optional || attempt > 0 || delay > 1000 || now() + delay + 200 >= deadline) throw failure;
      await wait(delay);
    }
  };
}

// Cache only the in-flight promise. A rejected operation must not poison future requests.
export function singleFlight<T>() {
  const pending = new Map<string, Promise<T>>();
  return (key: string, load: () => Promise<T>) => {
    const existing = pending.get(key);
    if (existing) return existing;
    const task = load().finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  };
}
