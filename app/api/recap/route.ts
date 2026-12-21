import { createHash } from "node:crypto";
import {
  boundedJSON,
  fetchRecap,
  RecapError,
} from "../../../lib/server-github";
import type { Recap } from "../../../lib/types";

type Entry = { value: Recap | null; until: number };
const local = new Map<string, Entry>();
const pending = new Map<string, Promise<Entry>>();
const buckets = new Map<string, number>();
const ttl = Math.min(
  86400,
  Math.max(1, Math.floor(Number(process.env.CACHE_TTL_SECONDS) || 21600)),
);
const grace = Math.min(3600, ttl);
const maxBytes = 16384;
let redisCooldown = 0;

async function pipeline(...commands: (string | number)[][]) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } =
    process.env;
  if (!url?.startsWith("https://") || !token || Date.now() < redisCooldown)
    return [];
  try {
    const response = await fetch(url + "/pipeline", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
    });
    if (!response.ok) {
      if (response.status === 429) redisCooldown = Date.now() + 60000;
      throw new Error();
    }
    const results: { result: string | number | null; error?: string }[] =
      await boundedJSON(response, maxBytes * 2);
    if (
      results.length !== commands.length ||
      results.some((item) => item.error)
    )
      throw new Error();
    return results.map((item) => item.result);
  } catch {
    // Short circuit repeated failures instead of blocking every lookup.
    redisCooldown = Math.max(redisCooldown, Date.now() + 15000);
    return [];
  }
}

function readEntry(
  raw: string,
  username: string,
  year: number,
): Entry | undefined {
  try {
    if (Buffer.byteLength(raw) > maxBytes) return;
    const { until, value } = JSON.parse(raw);
    if (!Number.isFinite(until) || until > Date.now() + (ttl + 60) * 1000)
      return;
    if (value === null) return { until, value: null };
    if (
      value.year !== year ||
      value.username.toLowerCase() !== username ||
      value.months.length !== 12
    )
      return;
    return { value, until };
  } catch {
    return;
  }
}

function stale(entry: Entry | undefined) {
  if (
    entry?.value &&
    entry.until + grace * 1000 > Date.now() &&
    !entry.value.stale
  )
    return {
      value: { ...entry.value, stale: true },
      until: Math.min(entry.until + grace * 1000, Date.now() + 30000),
    };
}

async function load(
  key: string,
  username: string,
  year: number,
  ip: string,
): Promise<Entry> {
  const [cached] = await pipeline(["GET", key]);
  const entry =
    (typeof cached === "string"
      ? readEntry(cached, username, year)
      : undefined) ?? local.get(key);
  if (entry && entry.until > Date.now()) return entry;
  // A process-local backstop survives Redis eviction and failures. Bound
  // key cardinality as well as upstream queries. Never store raw IPs.
  const digest = createHash("sha256").update(ip).digest("hex").slice(0, 24);
  const minute = Math.floor(Date.now() / 60000);
  const limitKey = "gw:limit:" + minute + ":" + digest;
  if (buckets.size >= 512)
    for (const k of buckets.keys())
      if (!k.startsWith("gw:limit:" + minute + ":")) buckets.delete(k);
  const attempts = (buckets.get(limitKey) ?? 0) + 1;
  const rateError = new RecapError(
    429,
    "Too many lookups. Try again in a minute.",
  );
  if (attempts > 8 || (!buckets.has(limitKey) && buckets.size >= 512))
    throw rateError;
  buckets.set(limitKey, attempts);
  const [count] = await pipeline(["INCR", limitKey], ["EXPIRE", limitKey, 120]);
  if (Number(count) > 8 || (typeof count !== "number" && attempts > 3))
    throw rateError;

  let value: Recap | null;
  try {
    value = await fetchRecap(username, year);
  } catch (error) {
    if (error instanceof RecapError && error.status === 404) value = null;
    else {
      const fallback = stale(entry);
      if (fallback) return fallback;
      throw error;
    }
  }
  const seconds = value
    ? value.partial
      ? Math.min(ttl, 600)
      : ttl
    : Math.min(ttl, 300);
  const result = { value, until: Date.now() + seconds * 1000 };
  let json = JSON.stringify(result);
  while (Buffer.byteLength(json) > maxBytes && value?.projects?.length) {
    value.projects.pop();
    json = JSON.stringify(result);
  }
  if (Buffer.byteLength(json) > maxBytes) throw new Error("Recap too large");
  await pipeline(["SET", key, json, "EX", seconds + (value ? grace : 0)]);
  return result;
}

export async function GET(request: Request) {
  try {
    const username = new URL(request.url).searchParams
      .get("username")
      ?.trim()
      .replace(/^@/, "")
      .toLowerCase();
    if (
      !username ||
      !/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/.test(username)
    )
      throw new RecapError(400, "Enter a valid GitHub username.");
    const year = Number(
      process.env.WRAPPED_YEAR || new Date().getUTCFullYear(),
    );
    const key = "gw:v4:" + year + ":" + username;
    let entry = local.get(key);
    if (!entry || entry.until <= Date.now()) {
      let task = pending.get(key);
      if (!task) {
        if (pending.size >= 6)
          throw new RecapError(503, "Recaps are busy. Please retry shortly.");
        const ip =
          request.headers
            .get("x-vercel-forwarded-for")
            ?.split(",")[0]
            ?.trim() || "local";
        task = load(key, username, year, ip).finally(() => pending.delete(key));
        pending.set(key, task);
      }
      entry = await task;
      if (local.size >= 256 && !local.has(key))
        local.delete(local.keys().next().value!);
      local.set(key, entry);
    }
    if (!entry.value)
      throw new RecapError(
        404,
        "GitHub user not found. Check the spelling and try again.",
      );
    return Response.json(entry.value, {
      headers: {
        "Cache-Control": entry.value.stale
          ? "no-store"
          : "public, max-age=0, s-maxage=" +
            Math.max(0, Math.floor((entry.until - Date.now()) / 1000)),
      },
    });
  } catch (error) {
    const failure =
      error instanceof RecapError
        ? error
        : new RecapError(
            503,
            "Recaps are temporarily unavailable. Try again shortly.",
          );
    return Response.json(
      { error: failure.message },
      { status: failure.status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
