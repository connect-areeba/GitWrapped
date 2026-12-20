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
