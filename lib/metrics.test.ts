import test from "node:test";
import assert from "node:assert/strict";
import {
  METRIC_EVENTS,
  STATS_KEY,
  fieldsForEvent,
  incrementMetric,
  isMetricEvent,
  resetMetricsCooldown,
} from "./metrics";
import { POST } from "../app/api/metrics/route";

test("metric allowlist accepts only known anonymous events and maps cleanly to Redis fields", () => {
  for (const ev of METRIC_EVENTS) {
    assert.equal(isMetricEvent(ev), true);
    assert(fieldsForEvent(ev).length >= 1);
  }
  assert.equal(isMetricEvent("unknown_event"), false);
  assert.equal(isMetricEvent(""), false);
  assert.equal(isMetricEvent(null), false);
  assert.deepEqual(fieldsForEvent("card_downloaded"), [
    "exports_card",
    "exports_total",
  ]);
  assert.deepEqual(fieldsForEvent("video_exported"), [
    "exports_video",
    "exports_total",
  ]);
});

test("POST /api/metrics validates payloads, strips extra fields, and increments anonymous Redis counters", async () => {
  const originalFetch = globalThis.fetch;
  const origUrl = process.env.UPSTASH_REDIS_REST_URL;
  const origToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const sent: unknown[][] = [];

  try {
    resetMetricsCooldown();
    process.env.UPSTASH_REDIS_REST_URL = "https://metrics-test.invalid";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    globalThis.fetch = (async (_url, init) => {
      const body = JSON.parse(String(init?.body || "[]"));
      sent.push(body);
      return new Response(
        JSON.stringify(body.map(() => ({ result: 1 }))),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    // Invalid event rejected with 400 and never touches Redis
    const bad = await POST(
      new Request("https://example.test/api/metrics", {
        method: "POST",
        body: JSON.stringify({ event: "bogus" }),
      }),
    );
    assert.equal(bad.status, 400);
    assert.equal(sent.length, 0);

    // Oversized body rejected with 400
    const huge = await POST(
      new Request("https://example.test/api/metrics", {
        method: "POST",
        body: JSON.stringify({ event: "demo_started", junk: "x".repeat(300) }),
      }),
    );
    assert.equal(huge.status, 400);
    assert.equal(sent.length, 0);

    // Valid event with extra PII field strips extra field and increments only anonymous hash field
    const ok = await POST(
      new Request("https://example.test/api/metrics", {
        method: "POST",
        body: JSON.stringify({ event: "recap_started", username: "secret" }),
      }),
    );
    assert.equal(ok.status, 204);
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0], [["HINCRBY", STATS_KEY, "recaps_personal", 1]]);
  } finally {
    globalThis.fetch = originalFetch;
    if (origUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = origUrl;
    if (origToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = origToken;
    resetMetricsCooldown();
  }
});

test("incrementMetric fails silently and opens cooldown when Redis is unreachable", async () => {
  const originalFetch = globalThis.fetch;
  const origUrl = process.env.UPSTASH_REDIS_REST_URL;
  const origToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  let calls = 0;

  try {
    resetMetricsCooldown();
    process.env.UPSTASH_REDIS_REST_URL = "https://metrics-down.invalid";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    globalThis.fetch = (async () => {
      calls++;
      throw new Error("network down");
    }) as typeof fetch;

    assert.equal(await incrementMetric("demo_started"), false);
    // Second call during cooldown short-circuits without hitting fetch
    assert.equal(await incrementMetric("demo_started"), false);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = originalFetch;
    if (origUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = origUrl;
    if (origToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = origToken;
    resetMetricsCooldown();
  }
});
