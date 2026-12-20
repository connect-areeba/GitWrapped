import { createHash } from "node:crypto";
import { fetchRecap, RecapError } from "../../../lib/server-github";
import type { Recap } from "../../../lib/types";

type Entry = { value: Recap | null; until: number };
const local = new Map<string, Entry>();
const pending = new Map<string, Promise<Entry>>();
const ttl = Math.max(
  1,
  Math.min(86400, Number(process.env.CACHE_TTL_SECONDS) || 21600),
);

async function pipeline(...commands: (string | number)[][]) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } =
    process.env;
  if (!url || !token) throw new Error();
  const response = await fetch(url + "/pipeline", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
  });
  if (!response.ok) throw new Error();
  const results: { result: string | number | null; error?: string }[] =
    await response.json();
  if (results.some((item) => item.error)) throw new Error();
  return results.map((item) => item.result);
}

async function load(
  key: string,
  username: string,
  year: number,
  ip: string,
): Promise<Entry> {
  const [cached] = await pipeline(["GET", key]);
  if (typeof cached === "string") {
    const entry: Entry = JSON.parse(cached);
    if (entry.until > Date.now()) return entry;
  }

  // Charge only cold lookups. Never send raw addresses to Redis.
  const digest = createHash("sha256").update(ip).digest("hex").slice(0, 24);
  const limitKey = "gw:limit:" + digest + ":" + Math.floor(Date.now() / 60000);
  const [count] = await pipeline(["INCR", limitKey], ["EXPIRE", limitKey, 120]);
  if (Number(count) > 8)
    throw new RecapError(429, "Too many lookups. Try again in a minute.");

  const value = await fetchRecap(username, year).catch((error) => {
    if (error instanceof RecapError && error.status === 404) return null;
    throw error;
  });
  const seconds = value ? ttl : Math.min(ttl, 300);
  const entry = { value, until: Date.now() + seconds * 1000 };
  await pipeline(["SET", key, JSON.stringify(entry), "EX", seconds]).catch(
    () => {},
  );
  return entry;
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
    const key = "gw:v1:" + year + ":" + username;
    let entry = local.get(key);
    if (!entry || entry.until <= Date.now()) {
      let task = pending.get(key);
      if (!task) {
        const ip =
          request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
          "local";
        task = load(key, username, year, ip).finally(() => pending.delete(key));
        pending.set(key, task);
      }
      entry = await task;
      if (local.size >= 256) local.delete(local.keys().next().value!);
      local.set(key, entry);
    }
    if (!entry.value)
      throw new RecapError(
        404,
        "GitHub user not found. Check the spelling and try again.",
      );
    return Response.json(entry.value, {
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=" +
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
