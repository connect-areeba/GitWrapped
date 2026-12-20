import { test } from "node:test";
import assert from "node:assert/strict";
import { demoData } from "./demo";
import { aura } from "./aura";
import { selectCodec, videoType } from "./reel";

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
