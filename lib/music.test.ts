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

import { chapter, order, arrangement } from "./chapters";
import { cutMusic } from "./music";
import { play, stopScene, releaseAudio, pauseScene } from "./music-engine";

test("chapter handoffs follow story order, with a separate pasture break", () => {
  assert.deepEqual([...new Set(order.map(chapter))], [1, 2, 3, 4, 5, 6]);
  assert.equal(arrangement(8), 0);
  assert.equal(chapter(5), 4);
  assert.equal(chapter(19), 5);
});
test("each arrangement has a distinct rendered phrase and award pause respects skipped scenes", async () => {
  const ids = [1, 2, 7, 8, 5, 19, 18];
  const edit = await cutMusic(d, ids, 7);
  assert.equal(edit.length, 7 * rate);
  const phrases = ids.map((_, i) =>
    edit.slice(i * rate + rate / 2, (i + 1) * rate),
  );
  for (let i = 0; i < phrases.length; i++) {
    assert.ok(phrases[i].some((v) => Math.abs(v) > 0.02));
    for (let j = 0; j < i; j++) assert.notDeepEqual(phrases[i], phrases[j]);
  }
  assert.equal(edit[4 * rate + Math.round(0.3 * rate)], 0);
  const cancel = new AbortController();
  cancel.abort();
  await assert.rejects(cutMusic(d, ids, 7, cancel.signal), {
    name: "AbortError",
  });
  await assert.rejects(renderSong(d, 4, cancel.signal), { name: "AbortError" });
});
test("muted intro, rapid skips, holds and shutdown allocate zero timers", () => {
  const timers = new Set<number>();
  let counter = 0;
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const oldClear = globalThis.clearTimeout;
  try {
    Object.defineProperty(globalThis, "window", {
      value: {
        setTimeout() {
          timers.add(++counter);
          return counter;
        },
      },
      configurable: true,
    });
    globalThis.clearTimeout = ((id: number) => {
      timers.delete(id);
    }) as typeof clearTimeout;
    play(1, d);
    assert.equal(timers.size, 0);
    play(5, d);
    assert.equal(timers.size, 0);
    play(1, d);
    pauseScene(true);
    assert.equal(timers.size, 0);
    stopScene();
    assert.equal(timers.size, 0);
    releaseAudio();
    assert.equal(timers.size, 0);
    assert.equal(snapshot().on, false);
  } finally {
    globalThis.clearTimeout = oldClear;
    if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("offline crossfades preserve score phase in forward and reverse order", async () => {
  const ids = [1, 2, 1];
  const mix = await cutMusic(d, ids, 9);
  const opening = await renderSong(d, 1);
  const groove = await renderSong(d, 2);
  for (const [t, phrase] of [
    [2, opening],
    [5, groove],
    [7.5, opening],
  ] as const) {
    const start = Math.floor(t * rate);
    assert.deepEqual(
      mix.slice(start, start + 100),
      phrase.slice(start, start + 100),
    );
    assert.notDeepEqual(mix.slice(start, start + 100), phrase.slice(0, 100));
  }
});

import { arrangementFor } from "./arrangements";
test("all available scenes have individual arrangement recipes and 18 personality variants", () => {
  const unique = (rows: unknown[]) =>
    new Set(rows.map((x) => JSON.stringify(x))).size;
  assert.equal(unique(order.map((id) => arrangementFor(id, 0).slice(1))), 19);
  assert.equal(
    unique(Array.from({ length: 18 }, (_, i) => arrangementFor(17, i))),
    18,
  );
  for (let i = 0; i < 18; i++) {
    const chart = arrangementFor(17, i);
    assert.equal(chart[3].length, 16);
    assert(chart[6] > 0 && chart[6] <= 1);
  }
});
