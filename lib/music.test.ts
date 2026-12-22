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

import {
  arrangementFor,
  personalitySpecs,
  sceneEnergy,
  specFor,
} from "./arrangements";
import {
  cutMusicStereo,
  mixStems,
  renderStems,
  renderStereo,
} from "./music";
import {
  beatClock,
  initialVariantFor,
  nextVariantFor,
  sceneCues,
} from "./music-engine";
import { personas } from "./identity";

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

test("18 personality specs are bespoke, distinct, and drive Scene 17 beatClock energy", () => {
  assert.equal(personalitySpecs.length, personas.length);
  assert.equal(new Set(personalitySpecs.map((s) => s.title)).size, 18);
  assert.equal(new Set(personalitySpecs.map((s) => s.motif)).size, 18);
  const sceneMotifs = new Set(
    order.filter((id) => id !== 17).map((id) => specFor(id, 0).motif),
  );
  for (const spec of personalitySpecs) {
    assert(!sceneMotifs.has(spec.motif), "recycled motif: " + spec.title);
  }
  const nightOwl = d; // demo is Night Owl (style 0)
  const ghost = {
    ...d,
    commits: 1,
    prs: 0,
    issues: 0,
    reviews: 0,
    activeDays: 1,
    streak: 1,
    months: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    contributions: 1,
  };
  play(17, nightOwl);
  const eOwl = beatClock().energy;
  play(17, ghost);
  const eGhost = beatClock().energy;
  stopScene();
  assert.equal(eOwl, sceneEnergy(17, score(nightOwl).style));
  assert.equal(eGhost, sceneEnergy(17, score(ghost).style));
  assert.notEqual(eOwl, eGhost);
});

test("stereo 44.1 kHz 3-stem rendering is deterministic, separated in L/R, and encodes 16-bit stereo WAV", async () => {
  assert.equal(rate, 44100);
  const stems = await renderStems(d, 12, { bars: 4 });
  const again = await renderStems({ ...d }, 12, { bars: 4 });
  assert.deepEqual(stems.rhythm, again.rhythm);
  assert.deepEqual(stems.harmony, again.harmony);
  assert.deepEqual(stems.melody, again.melody);
  for (const pair of [stems.rhythm, stems.harmony, stems.melody]) {
    let peak = 0;
    for (let i = 0; i < pair[0].length; i++) {
      peak = Math.max(peak, Math.abs(pair[0][i]), Math.abs(pair[1][i]));
    }
    assert.ok(peak > 0.05 && peak < 0.96, "stem peak out of range: " + peak);
  }
  const [L, R] = mixStems(stems);
  let stereoDiff = 0;
  for (let i = 0; i < L.length; i++)
    stereoDiff = Math.max(stereoDiff, Math.abs(L[i] - R[i]));
  assert.ok(stereoDiff > 0.02, "expected stereo separation, got " + stereoDiff);

  const file = wav([L, R]);
  const v = new DataView(await file.arrayBuffer());
  assert.equal(file.type, "audio/wav");
  assert.equal(v.getUint32(0), 0x52494646);
  assert.equal(v.getUint32(8), 0x57415645);
  assert.equal(v.getUint16(22, true), 2);
  assert.equal(v.getUint32(24, true), rate);
  assert.equal(v.getUint16(34, true), 16);
  assert.equal(v.getUint32(40, true), L.length * 4);
  assert.equal(file.size, 44 + L.length * 4);
});

test("extended listening produces 5 distinct deterministic variations and revisit entries advance", async () => {
  const clips = await Promise.all(
    [0, 1, 2, 3, 4].map((variant) => renderStereo(d, 4, { bars: 4, variant })),
  );
  for (let i = 0; i < clips.length; i++) {
    for (let j = 0; j < i; j++) {
      assert.notDeepEqual(clips[i][0].slice(0, 8000), clips[j][0].slice(0, 8000));
    }
  }
  assert.equal(initialVariantFor(4, 0), 0);
  assert.equal(initialVariantFor(4, 1), 1);
  assert.equal(initialVariantFor(4, 2), 2);
  assert.equal(initialVariantFor(5, 0), "suspense");
  assert.equal(nextVariantFor(4, 0), 1);
  assert.equal(nextVariantFor(4, 3), 4);
  assert.equal(nextVariantFor(4, 4), 1);
});

test("Scene 5 ceremony suspense vs celebration, Scene 18 finale vs outro, and Scene 14 scratch cue", async () => {
  const sus = await renderStems(d, 5, { bars: 4, variant: "suspense" });
  const cel = await renderStems(d, 5, { bars: 4, variant: "celebration" });
  const rms = (a: Float32Array) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * a[i];
    return Math.sqrt(s / a.length);
  };
  assert.ok(rms(cel.melody[0]) > rms(sus.melody[0]) * 1.4);
  assert.ok(rms(cel.rhythm[0]) > rms(sus.rhythm[0]) * 1.15);

  const fin = await renderStems(d, 18, { bars: 4, variant: 0 });
  const out = await renderStems(d, 18, { bars: 4, variant: "outro" });
  assert.ok(rms(fin.rhythm[0]) > rms(out.rhythm[0]) * 1.3);
  assert.equal(nextVariantFor(18, 0), "outro");

  assert.equal(sceneCues[8], "birds");
  assert.equal(sceneCues[14], "scratch");
});

test("cutMusicStereo stitches stereo scenes cleanly without clipping and honors abort", async () => {
  const [L, R] = await cutMusicStereo(d, [1, 5, 18], 4.5, undefined, 24000);
  assert.equal(L.length, Math.round(24000 * 4.5));
  assert.equal(R.length, L.length);
  let peak = 0,
    diff = 0;
  for (let i = 0; i < L.length; i++) {
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    diff = Math.max(diff, Math.abs(L[i] - R[i]));
  }
  assert.ok(peak > 0.15 && peak <= 0.96);
  assert.ok(diff > 0.01);
  const cancel = new AbortController();
  cancel.abort();
  await assert.rejects(
    cutMusicStereo(d, [1, 2], 2, cancel.signal, 24000),
    { name: "AbortError" },
  );
});
