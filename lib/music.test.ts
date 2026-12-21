import { test } from "node:test";
import assert from "node:assert/strict";
import { demoData } from "./demo";
import { effects, snapshot } from "./music-engine";
import { renderSong, rate, wav } from "./music";
import { score, trackTitle, signature } from "./score";

const d = demoData(2026);
test("audio starts muted with distinct layered presets", () => {
  assert.equal(snapshot().on, false);
  const presets = Object.values(effects);
  assert.ok(new Set(presets.map((item) => JSON.stringify(item))).size >= 28);
  for (const layers of presets)
    for (const [
      offset,
      start,
      end,
      duration,
      ,
      volume = 0.092,
      pan = 0,
    ] of layers) {
      assert.ok(
        offset >= 0 &&
          duration > 0 &&
          start > 0 &&
          end > 0 &&
          volume < 0.3 &&
          Math.abs(pan) <= 1,
      );
    }
});
test("score is reproducible across language key order and username casing", () => {
  const same = {
    ...d,
    username: d.username.toUpperCase(),
    languages: Object.fromEntries(Object.entries(d.languages!).reverse()),
  };
  assert.deepEqual(score(d), score(same));
  assert.equal(trackTitle(d), trackTitle(same));
  assert.equal(signature(d), signature(same));
  const profiles = Array.from({ length: 24 }, (_, i) => ({
    ...d,
    username: "music" + i,
    activeDays: i + 1,
    languages: { Rust: i + 20 },
  }));
  assert.equal(
    new Set(profiles.map((p) => score(p).seed)).size,
    profiles.length,
  );
  assert.ok(new Set(profiles.map((p) => score(p).instrument)).size >= 3);
  assert.ok(new Set(profiles.map(trackTitle)).size >= 20);
});
test("commit levels, activity frequency, variation and streak shape the arrangement", () => {
  const months = Array.from({ length: 12 }, (_, i) => (i % 2 ? 200 : 0));
  const high = score({ ...d, months });
  const low = score({
    ...d,
    activeDays: 1,
    streak: 1,
    months: months.map(() => 1),
  });
  assert.ok(high.melody[0] < high.melody[1]);
  assert.ok(
    high.density > low.density &&
      high.hold > low.hold &&
      high.variation > low.variation,
  );
  assert.equal(
    score({
      ...d,
      commits: 0,
      prs: 0,
      issues: 0,
      reviews: 0,
      months: months.map(() => 0),
    }).genre,
    "Ambient drift",
  );
});
test("deterministic signal, bounded peaks and 16-bit mono WAV", async () => {
  const pcm = await renderSong(d);
  assert.deepEqual(pcm, await renderSong({ ...d }));
  assert.equal(pcm.length, Math.round(rate * (60 / score(d).tempo) * 48));
  const peak = pcm.reduce((x, y) => Math.max(x, Math.abs(y)), 0);
  assert.ok(peak > 0.2 && peak < 0.86);
  const file = wav(pcm),
    v = new DataView(await file.arrayBuffer());
  assert.equal(file.type, "audio/wav");
  assert.equal(v.getUint32(0), 0x52494646);
  assert.equal(v.getUint32(8), 0x57415645);
  assert.equal(v.getUint32(24, true), rate);
  assert.equal(v.getUint16(22, true), 1);
  assert.equal(v.getUint16(34, true), 16);
  assert.equal(v.getUint32(40, true), pcm.length * 2);
  assert.equal(file.size, 44 + pcm.length * 2);
});
