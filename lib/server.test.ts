import test from "node:test";
import assert from "node:assert/strict";
import { summarizeDays, fetchRecap } from "./server-github";
import { GET } from "../app/api/recap/route";

test("commit streaks span months, leap days and gaps", () => {
  const stats = summarizeDays(
    new Map([
      ["2024-03-04", 1],
      ["2024-02-28", 3],
      ["2024-03-01", 2],
      ["2024-02-29", 1],
    ]),
    2024,
  );
  assert.equal(stats.streak, 3);
  assert.equal(stats.activeDays, 4);
  assert.equal(stats.commits, 7);
  assert.deepEqual(stats.months.slice(0, 3), [0, 4, 3]);
  assert.equal(summarizeDays(new Map(), 2024).streak, 0);
});

test("reject invalid usernames before network access", async () => {
  for (const name of ["", "a/b", "a--b", "x-", "-x", "a".repeat(40)]) {
    const response = await GET(
      new Request("https://example.org/api/recap?username=" + name),
    );
    assert.equal(response.status, 400);
  }
});

test("private repositories are excluded and the configured request budget is respected", async (t) => {
  const token = process.env.GITHUB_TOKEN;
  const limit = process.env.MAX_GITHUB_REQUESTS_PER_RECAP;
  process.env.GITHUB_TOKEN = "test";
  process.env.MAX_GITHUB_REQUESTS_PER_RECAP = "1";
  t.after(() => {
    if (token === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = token;
    if (limit === undefined) delete process.env.MAX_GITHUB_REQUESTS_PER_RECAP;
    else process.env.MAX_GITHUB_REQUESTS_PER_RECAP = limit;
  });
  const groups = ["PUBLIC", "PRIVATE"].map((visibility, i) => ({
    repository: { visibility, nameWithOwner: "user/" + i },
    contributions: {
      totalCount: 1,
      nodes: [{ occurredAt: "2026-02-02T00:00:00Z", commitCount: i + 1 }],
    },
  }));
  const calls = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      data: {
        user: {
          login: "user",
          name: "  Test\u202e User ",
          avatarUrl: "https://other.invalid/avatar",
          activity: {
            commits: groups,
            issues: groups,
            prs: groups,
            reviews: groups,
          },
        },
      },
    }),
  );
  const result = await fetchRecap("user", 2026);
  assert.equal(calls.mock.callCount(), 1);
  assert.equal(result.commits, 1);
  assert.equal(result.displayName, "Test User");
  assert.equal(result.avatar, undefined);
  assert.equal(result.daily?.[32], 1);
  assert.equal(
    result.daily?.reduce((a, b) => a + b, 0),
    1,
  );
  assert.equal(result.repo, "user/0");
  assert.equal(result.prs, 1);
  assert.equal(result.issues, 1);
  assert.equal(result.reviews, 1);
  assert.equal(result.hour, null);
});

test("concurrent cold requests share work, warm results skip Redis and limits stop GitHub calls", async (t) => {
  const settings = {
    UPSTASH_REDIS_REST_URL: "https://cache.invalid",
    UPSTASH_REDIS_REST_TOKEN: "dummy",
    GITHUB_TOKEN: "dummy",
    WRAPPED_YEAR: "2026",
  };
  const restore = Object.keys(settings).map(
    (k) => [k, process.env[k]] as const,
  );
  Object.assign(process.env, settings);
  t.after(() => {
    for (const [key, value] of restore) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  let commands = 0,
    queries = 0,
    limited = false;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (url === "https://cache.invalid/pipeline") {
      const batch: string[][] = JSON.parse(String(init.body));
      commands += batch.length;
      return Response.json(
        batch.map(([cmd]) => ({
          result: cmd === "GET" ? null : cmd === "INCR" && limited ? 9 : 1,
        })),
      );
    }
    queries++;
    return Response.json({
      data: {
        user: {
          login: "cache-user",
          activity: { commits: [], prs: [], issues: [], reviews: [] },
        },
      },
    });
  });
  const lookup = (name = "cache-user") =>
    GET(new Request("https://example.org/api/recap?username=" + name));
  const pair = await Promise.all([lookup(), lookup("Cache-User")]);
  assert.deepEqual(
    pair.map((r) => r.status),
    [200, 200],
  );
  assert.equal((await lookup()).status, 200);
  assert.equal(commands, 4);
  limited = true;
  assert.equal((await lookup("another-user")).status, 429);
  assert.equal(queries, 1);
});

import {
  periods,
  boundedJSON,
  analyzeSample,
  RecapError,
} from "./server-github";
import type { TestContext } from "node:test";

function credentials(t: TestContext, budget = 15) {
  const values = {
    GITHUB_TOKEN: "example",
    WRAPPED_YEAR: "2025",
    MAX_GITHUB_REQUESTS_PER_RECAP: String(budget),
    UPSTASH_REDIS_REST_URL: "https://cache.invalid",
    UPSTASH_REDIS_REST_TOKEN: "example",
  };
  const previous = Object.keys(values).map(
    (key) => [key, process.env[key]] as const,
  );
  Object.assign(process.env, values);
  t.after(() => {
    for (const [key, value] of previous)
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
  });
}

test("YTD and previous dates handle leap days, completed years and invalid ranges", () => {
  const now = new Date("2024-02-29T17:10:30Z");
  assert.equal(periods(2024, now).elapsed, 60);
  assert.equal(periods(2024, now).previousTo, "2023-02-28T17:10:30.000Z");
  assert.equal(periods(2023, now).elapsed, 365);
  assert.equal(periods(2020, now).elapsed, 366);
  assert.equal(periods(2023, now).to, "2023-12-31T23:59:59.999Z");
  assert.throws(() => periods(2025, now));
  assert.throws(() => periods(NaN, now));
});

test("Sunday-first weekday totals exclude invalid dates and zero counts", () => {
  const days = new Map([
    ["2025-01-05", 7],
    ["2025-01-04", 2],
    ["2025-01-07", 0],
    ["2024-12-31", 1],
    ["2025-invalid", 3],
  ] as [string, number][]);
  const result = summarizeDays(days, 2025);
  assert.equal(result.activeDays, 2);
  assert.equal(result.streak, 2);
  assert.deepEqual(result.weekdays, [7, 0, 0, 0, 0, 0, 2]);
});

test("sample hour uses UTC and only approved repeated categories escape", () => {
  const sample = analyzeSample([
    {
      committedDate: "2025-03-01T23:04:00-05:00",
      messageHeadline: "fix(api): private example",
    },
    { committedDate: "2025-02-01T04:59:00Z", messageHeadline: "FIXES #12" },
    {
      committedDate: "2025-01-01T03:00:00Z",
      messageHeadline: "arbitrary user text",
    },
  ]);
  assert.deepEqual(sample, {
    sampleSize: 3,
    pattern: "Fixes",
    hour: 4,
    hourly: sample.hourly,
  });
  assert.equal(sample.hourly[4], 2);
  assert.equal(
    sample.hourly.reduce((a, b) => a + b, 0),
    3,
  );
  assert.equal(analyzeSample([]).hour, null);
  assert.equal(
    analyzeSample([
      { committedDate: "2025-01-01T03:00:00Z", messageHeadline: "fix" },
    ]).pattern,
    undefined,
  );
});

test("payload limits reject both declared and actual oversized responses", async () => {
  await assert.rejects(
    boundedJSON(
      new Response("{}", { headers: { "content-length": "30" } }),
      10,
    ),
  );
  await assert.rejects(boundedJSON(Response.json({ x: "aa".repeat(10) }), 10));
  assert.deepEqual(await boundedJSON(Response.json({ x: 3 }), 10), { x: 3 });
});

const empty = { commits: [], prs: [], issues: [], reviews: [] };
function success(login: string) {
  return Response.json({ data: { user: { login, activity: empty } } });
}

test("GitHub transient failures use one retry, missing users and quota errors do not", async (t) => {
  credentials(t);
  let mode = 0;
  const requests = t.mock.method(globalThis, "fetch", async () => {
    mode++;
    if (mode === 1) return new Response("", { status: 503 });
    if (mode === 2) return success("example");
    if (mode === 3)
      return Response.json({ errors: [{ type: "NOT_FOUND", path: ["user"] }] });
    return new Response("", { status: 429 });
  });
  const r = await fetchRecap("example", 2025);
  assert.equal(r.contributions, 0);
  assert.equal(r.previous, undefined);
  await assert.rejects(
    fetchRecap("missing", 2025),
    (e) => e instanceof RecapError && e.status === 404,
  );
  await assert.rejects(
    fetchRecap("limited", 2025),
    (e) => e instanceof RecapError && e.status === 503,
  );
  assert.equal(requests.mock.callCount(), 4);
});

test("quarter slices recombine the same public repo and cursor pages sum current owned stars", async (t) => {
  credentials(t);
  function group(date: string, totalCount = 1) {
    return {
      repository: {
        visibility: "PUBLIC",
        nameWithOwner: "other/example",
        primaryLanguage: { name: "C++" },
      },
      contributions: {
        totalCount,
        nodes: [{ occurredAt: date, commitCount: 1 }],
      },
    };
  }
  const first = {
    nodes: [
      {
        visibility: "PUBLIC",
        createdAt: "2025-01-01T00:00:00Z",
        stargazerCount: 5,
      },
    ],
    pageInfo: { hasNextPage: true, endCursor: "next" },
  };
  const second = {
    nodes: [
      {
        visibility: "PUBLIC",
        createdAt: "2024-01-01T00:00:00Z",
        stargazerCount: 7,
      },
    ],
    pageInfo: { hasNextPage: false, endCursor: null },
  };
  let running = 0,
    max = 0;
  const requests = t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      const { query, variables } = JSON.parse(String(init.body));
      if (variables.cursor === "next")
        return Response.json({ data: { user: { owned: second } } });
      if (query.includes("history("))
        return Response.json({
          data: { repository: { visibility: "PRIVATE" } },
        });
      if (variables.previousFrom)
        return Response.json({
          data: {
            user: {
              login: "example",
              prior: { commits: [group("2024-01-01", 22)] },
              owned: first,
              activity: { ...empty, commits: [group("2025-01-01", 4)] },
            },
          },
        });
      running++;
      max = Math.max(running, max);
      await new Promise((resolve) => setTimeout(resolve, 10));
      running--;
      return Response.json({
        data: {
          user: { activity: { ...empty, commits: [group(variables.from)] } },
        },
      });
    },
  );
  const result = await fetchRecap("example", 2025);
  assert.equal(requests.mock.callCount(), 7);
  assert.equal(max, 2);
  assert.equal(result.partial, false);
  assert.equal(result.repoCount, 1);
  assert.equal(result.external, 4);
  assert.deepEqual(result.languages, { "C++": 4 });
  assert.equal(result.previous, 22);
  assert.equal(result.activeDays, 4);
  assert.equal(result.stars, 12);
  assert.equal(result.created, 1);
  assert.equal(result.hour, null);
});

function lookup(name: string, ip: string) {
  return GET(
    new Request("https://example.org/api/recap?username=" + name, {
      headers: { "x-vercel-forwarded-for": ip },
    }),
  );
}

test("failed refresh allows bounded stale data only for the matching user and year", async (t) => {
  credentials(t);
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (url.includes("cache.invalid")) {
      const commands = JSON.parse(String(init.body));
      return Response.json(
        commands.map(([cmd, key]: string[]) => ({
          result:
            cmd === "GET"
              ? JSON.stringify({
                  until: Date.now() - (key.endsWith("old") ? 5000000 : 1000),
                  value: {
                    username: key.endsWith("wrong")
                      ? "bad"
                      : key.split(":").pop(),
                    year: 2025,
                    months: Array(12).fill(0),
                  },
                })
              : 1,
        })),
      );
    }
    return new Response("", { status: 429 });
  });
  const response = await lookup("stale", "10.0.0.1");
  assert.equal((await response.json()).stale, true);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal((await lookup("old", "10.0.0.1")).status, 503);
  assert.equal((await lookup("wrong", "10.0.0.1")).status, 503);
});

test("evicted counters cannot bypass the per-process backstop", async (t) => {
  credentials(t);
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (url.includes("cache.invalid"))
      return Response.json(
        JSON.parse(String(init.body)).map(([cmd]: string[]) => ({
          result: cmd === "GET" ? null : 1,
        })),
      );
    return success("sample");
  });
  t.mock.method(Date, "now", () => 1760000000000);
  for (let i = 0; i < 8; i++)
    assert.equal((await lookup("evicted" + i, "10.0.0.2")).status, 200);
  assert.equal((await lookup("evicted9", "10.0.0.2")).status, 429);
});

test("Redis outage opens circuit breaker, allows limited cold work and caches locally", async (t) => {
  credentials(t);
  let redis = 0,
    github = 0;
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.includes("cache.invalid")) {
      redis++;
      return new Response("", { status: 429 });
    }
    github++;
    return success("example");
  });
  t.mock.method(Date, "now", () => 1760000000000);
  for (const name of ["offline1", "offline1", "offline2", "offline3"])
    assert.equal((await lookup(name, "10.0.0.3")).status, 200);
  assert.equal((await lookup("offline4", "10.0.0.3")).status, 429);
  assert.equal(redis, 1);
  assert.equal(github, 3);
});
