import { test } from "node:test";
import assert from "node:assert/strict";
import { demoData } from "./demo";
import { aura } from "./aura";
import { selectCodec, videoType } from "./reel";
import { recapURL, siteHost, siteOrigin } from "./print";

test("aura depends on activity and ignores language property order", () => {
  const d = demoData(2026);
  const first = aura(d);
  assert.equal(
    first,
    aura({
      ...d,
      languages: Object.fromEntries(Object.entries(d.languages!).reverse()),
    }),
  );
  for (const changes of [
    { languages: { Go: 120 } },
    { year: 2025 },
    { activeDays: 8 },
    { repoCount: 99 },
    { streak: 28 },
    { username: "other" },
  ]) {
    assert.notEqual(first, aura({ ...d, ...changes }));
  }
  assert(
    !aura({ ...d, username: "<script>alert(0)</script>" }).includes("<script>"),
  );
});
test("choose supported local video codec, including fallback and silent capability detection", () => {
  assert.equal(videoType(), undefined);
  assert.equal(
    selectCodec(() => false),
    undefined,
  );
  assert.equal(
    selectCodec((t) => t.includes("mp4") || t.includes("webm"))?.split(";")[0],
    "video/mp4",
  );
  assert.equal(
    selectCodec((t) => t.includes("webm") && t.includes("opus"), true),
    "video/webm;codecs=vp8,opus",
  );
  assert.equal(
    selectCodec((t) => t.includes("opus")),
    undefined,
  );
});
test("siteOrigin, siteHost and recapURL derive trusted hostnames across environments", () => {
  const d = demoData(2026);
  assert.equal(siteOrigin("http://127.0.0.1:3000/demo"), "http://127.0.0.1:3000");
  assert.equal(siteHost("http://127.0.0.1:3000/demo"), "127.0.0.1:3000");
  assert.equal(
    siteHost("https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/?demo=1"),
    "gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app",
  );
  assert.equal(
    siteHost("https://gitwrapped-ten.vercel.app"),
    "gitwrapped-ten.vercel.app",
  );
  assert.equal(siteHost(""), "gitwrapped");
  assert.equal(siteHost("javascript:alert(1)"), "gitwrapped");
  assert.equal(siteOrigin("javascript:alert(1)"), "");
  assert.equal(siteOrigin("not a url"), "");
  assert.equal(
    recapURL(d, true, "http://127.0.0.1:3000"),
    "http://127.0.0.1:3000/?demo=1",
  );
  assert.equal(
    recapURL(d, false, "https://preview.example.vercel.app"),
    "https://preview.example.vercel.app/?user=" + encodeURIComponent(d.username),
  );
});
