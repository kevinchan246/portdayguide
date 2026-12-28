import { getDeployStore, type Store } from "@netlify/blobs";

import { createHmac, timingSafeEqual } from "node:crypto";

// Restrict on-demand detail lookups to a recent card, without a session,
// a list of visitors, or an unrestricted product proxy.
function selectionTag(key: string, selection: string) {
  return createHmac("sha256", key).update("pdg:price-unit:v1:" + selection).digest("base64url");
}
export function unitSelection(key: string, code: string, now = Date.now()) {
  const selection = code + "." + (Math.floor(now / 3600000) + 2);
  return selection + "." + selectionTag(key, selection);
}
export function selectedCode(key: string, value: string, now = Date.now()) {
  const match = /^([A-Za-z0-9_-]{1,64})\.(\d{1,10})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!match || Number(match[2]) * 3600000 <= now) return null;
  const expected = selectionTag(key, match[1] + "." + match[2]);
  return timingSafeEqual(Buffer.from(match[3]), Buffer.from(expected)) ? match[1] : null;
}

// These Partner API calls only read the catalogue (including the search POSTs).
// Keep retry logic out of checkout, tracking and all other writes.
type CataloguePath = "/destinations" | "/products/search" | "/search/freetext" | "/availability/schedules/bulk" | "/products/selected";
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
    const rawPath = endpoint.pathname.replace(/^\/partner/, "");
    const detail = /^\/products\/[a-zA-Z0-9_-]{1,64}$/.test(rawPath) && rawPath !== "/products/search" && init.method === "GET";
    const path = (detail ? "/products/selected" : rawPath) as CataloguePath;
    const known = ["/destinations", "/products/search", "/search/freetext", "/availability/schedules/bulk"];
    if (!detail && !known.includes(path)) throw new Error("Unsupported catalogue operation");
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

// A new serverless instance has no in-process cache. Elect one directory reader
// per deployment, including on a cold preview. Never store headers, keys or fares.
type Directory<T> = { items: T; expiresAt: number };
export async function sharedDirectory<T>(
  key: string,
  load: () => Promise<Directory<T>>,
  open: () => Pick<Store, "getWithMetadata" | "setJSON"> = () => getDeployStore("viator-directory-v1", { consistency: "strong" }),
  wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)),
  now = Date.now,
): Promise<Directory<T>> {
  let store: ReturnType<typeof open>;
  let lease: string | undefined;
  try {
    store = open();
    const deadline = now() + 7000;
    for (let i = 0; i < 10; i++) {
      const record = await store.getWithMetadata(key, { type: "json" });
      const data = record?.data;
      if (data?.items && data.expiresAt > now()) {
        console.info("Viator directory shared cache hit");
        return data;
      }
      if (data?.retryAt > now()) throw new CatalogueError("/destinations", "cooldown", Math.ceil((data.retryAt - now()) / 1000));
      if (!record || !(data?.loadingUntil > now())) {
        const condition = record?.etag ? { onlyIfMatch: record.etag } : { onlyIfNew: true };
        const claim = await store.setJSON(key, { loadingUntil: now() + 12000 }, condition);
        if (claim.modified) {
          lease = claim.etag;
          break;
        }
      }
      if (now() >= deadline) break;
      await wait(Math.min(1000, 200 * (i + 1)));
    }
  } catch (error) {
    if (error instanceof CatalogueError) throw error;
    // Local development and storage failures can still use the process cache.
    console.warn("Viator directory cache unavailable");
    return load();
  }
  if (!lease) throw new CatalogueError("/destinations", "refresh in progress", 5);
  const commit = async (value: unknown) => {
    try { await store.setJSON(key, value, { onlyIfMatch: lease }); }
    catch { console.warn("Viator directory cache write unavailable"); }
  };
  try {
    console.info("Viator directory shared cache refresh");
    const directory = await load();
    await commit(directory);
    return directory;
  } catch (error) {
    const seconds = (error instanceof CatalogueError && error.retryAfter) || 5;
    await commit({ retryAt: now() + seconds * 1000 });
    throw error;
  }
}
