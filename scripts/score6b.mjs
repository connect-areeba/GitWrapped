import { performance } from "node:perf_hooks";
import { copyFile, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { demoData } from "../lib/demo.ts";
import {
  cutMusicStereo,
  mixStems,
  rate,
  renderStems,
  renderStereo,
  wav,
} from "../lib/music.ts";
import { personalitySpecs, specFor } from "../lib/arrangements.ts";
import { score } from "../lib/score.ts";
import { scenes } from "../lib/scenes.ts";
import { personas } from "../lib/identity.ts";

const d = demoData(2026);
const list = scenes(d);
const root = "docs/phase6b";
await mkdir(root + "/samples", { recursive: true });
await mkdir(root + "/personalities", { recursive: true });

function analyzeStereo([L, R]) {
  let peak = 0,
    power = 0,
    diff = 0;
  for (let i = 0; i < L.length; i++) {
    const a = Math.abs(L[i]),
      b = Math.abs(R[i]);
    if (a > peak) peak = a;
    if (b > peak) peak = b;
    const dLR = Math.abs(L[i] - R[i]);
    if (dLR > diff) diff = dLR;
    power += 0.5 * (L[i] * L[i] + R[i] * R[i]);
  }
  return {
    peak: +peak.toFixed(4),
    rms: +Math.sqrt(power / L.length).toFixed(4),
    stereoDiff: +diff.toFixed(4),
    durationSec: +(L.length / rate).toFixed(2),
  };
}

function fadeOut([L, R], fadeSamples = Math.round(rate * 0.15)) {
  const outL = L.slice(),
    outR = R.slice();
  const n = Math.min(fadeSamples, outL.length);
  for (let i = 0; i < n; i++) {
    const g = i / n;
    outL[outL.length - 1 - i] *= g;
    outR[outR.length - 1 - i] *= g;
  }
  return [outL, outR];
}

function stitchSegments(segments, fadeSec = 0.85) {
  const fade = Math.round(rate * fadeSec);
  const total =
    segments.reduce((acc, [L]) => acc + L.length, 0) -
    fade * Math.max(0, segments.length - 1);
  const outL = new Float32Array(total),
    outR = new Float32Array(total);
  let cursor = 0;
  for (let s = 0; s < segments.length; s++) {
    const [L, R] = segments[s];
    for (let i = 0; i < L.length; i++) {
      let g = 1;
      if (s > 0 && i < fade) g = i / fade;
      if (s < segments.length - 1 && i >= L.length - fade)
        g = Math.min(g, (L.length - 1 - i) / fade);
      outL[cursor + i] += L[i] * g;
      outR[cursor + i] += R[i] * g;
    }
    cursor += L.length - fade;
  }
  for (let i = 0; i < total; i++) {
    outL[i] = Math.max(-0.96, Math.min(0.96, outL[i]));
    outR[i] = Math.max(-0.96, Math.min(0.96, outR[i]));
  }
  return [outL, outR];
}

async function saveStereo(relPath, pair) {
  const stats = analyzeStereo(pair);
  assert(
    stats.peak > 0.08 && stats.peak <= 0.96,
    relPath + " peak out of bounds: " + stats.peak,
  );
  await writeFile(
    root + "/" + relPath + ".wav",
    Buffer.from(await wav(pair, rate).arrayBuffer()),
  );
  return stats;
}

// 1. Copy Phase 6 baseline continuous WAV for direct before/after comparison
await copyFile("docs/phase6/continuous.wav", root + "/before-continuous.wav");

// 2. Render all 19 individual stereo scene samples + benchmark 8-bar 3-stem latency
const rows = [];
const m0 = process.memoryUsage().heapUsed;
const benchStart = performance.now();
let firstMs = 0;

for (const [i, s] of list.entries()) {
  const slug =
    String(i + 1).padStart(2, "0") +
    "-" +
    s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const t0 = performance.now();
  const stems = await renderStems(d, s.id, {
    bars: 8,
    variant: s.id === 5 ? "celebration" : 0,
  });
  const dt = performance.now() - t0;
  if (i === 0) firstMs = dt;
  const full = mixStems(stems);
  const clipLen = Math.min(full[0].length, rate * 8);
  const clip = fadeOut([full[0].slice(0, clipLen), full[1].slice(0, clipLen)]);
  const spec = specFor(s.id, score(d).style, s.id === 5 ? "celebration" : 0);
  const stats = await saveStereo("samples/" + slug, clip);
  rows.push({
    playOrder: i + 1,
    id: s.id,
    scene: s.title,
    file: "samples/" + slug + ".wav",
    title: spec.title,
    voice: spec.voice,
    counter: spec.counter,
    bassVoice: spec.bassVoice,
    harmonyVoice: spec.harmonyVoice,
    kit: spec.kit,
    mode: spec.mode,
    feel: spec.feel,
    energy: spec.energy,
    render8BarMs: +dt.toFixed(1),
    ...stats,
  });
}
const all19Ms = performance.now() - benchStart;
const m1 = process.memoryUsage().heapUsed;

// 3. 114-second continuous stereo soundtrack across all 19 demo scenes
const continuous = await cutMusicStereo(
  d,
  list.map((s) => s.id),
  114,
);
const continuousStats = await saveStereo("after-continuous", continuous);

// 4. Extended listening demonstration (60 s evolution through variants 0 -> 1 -> 2 -> 3 -> 4 on Scene 4)
const extSegments = [];
for (const variant of [0, 1, 2, 3, 4]) {
  const pair = await renderStereo(d, 4, { bars: 6, variant });
  extSegments.push(pair);
}
const extended = fadeOut(stitchSegments(extSegments, 0.9));
const extendedStats = await saveStereo("extended-evolution", extended);

// 5. Revisit variation demonstration (Scene 4 Visit 1 [v0] -> Scene 6 -> Scene 4 Revisit 1 [v1] -> Scene 4 Revisit 2 [v2])
const revSegs = [
  (await renderStereo(d, 4, { bars: 4, variant: 0 })),
  (await renderStereo(d, 6, { bars: 2, variant: 0 })),
  (await renderStereo(d, 4, { bars: 4, variant: 1 })),
  (await renderStereo(d, 4, { bars: 4, variant: 2 })),
];
const revisit = fadeOut(stitchSegments(revSegs, 0.75));
const revisitStats = await saveStereo("revisit-variation", revisit);

// 6. Complete Favourite Child musical ceremony (suspense -> brief silence -> brass fanfare -> celebration groove)
const susClip = await renderStereo(d, 5, { bars: 4, variant: "suspense" });
const celClip = await renderStereo(d, 5, { bars: 6, variant: "celebration" });
const silence = [
  new Float32Array(Math.round(rate * 0.9)),
  new Float32Array(Math.round(rate * 0.9)),
];
// Add triumphant stereo brass fanfare at the end of the silence leading into celebration
const fanfareRoot = score(d).root + 3;
for (const [j, step] of [0, 7, 12, 16, 19].entries()) {
  const onset = Math.round((0.35 + j * 0.09) * rate);
  const f = 440 * Math.pow(2, (fanfareRoot + step - 69) / 12);
  const len = Math.round(rate * 0.45);
  const a = ((j - 2) * 0.25 + 1) * (Math.PI * 0.25);
  const gL = Math.cos(a),
    gR = Math.sin(a);
  for (let t = 0; t < len && onset + t < silence[0].length; t++) {
    const u = t / len;
    const ph = (2 * Math.PI * f * t) / rate;
    const s =
      0.16 *
      Math.min(1, u * 20) *
      (1 - u) *
      (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.16 * Math.sin(3 * ph));
    silence[0][onset + t] += s * gL;
    silence[1][onset + t] += s * gR;
  }
}
const ceremony = fadeOut(stitchSegments([susClip, silence, celClip], 0.22));
const ceremonyStats = await saveStereo("award-ceremony", ceremony);

// 7. Personality arrangement samples (6 flagship archetypes)
const flagshipIndices = [0, 1, 2, 4, 5, 13];
const personalitySamples = [];
for (const idx of flagshipIndices) {
  const p = personas[idx];
  const spec = personalitySpecs[idx];
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // Build a deterministic Recap matching this personality id via renderStereo override
  // (using demo base data, temporarily rendering the exact spec via personality index)
  const sampleRecap =
    idx === 0
      ? d
      : idx === 1
        ? { ...d, hour: 14, commits: 2400, activeDays: 200 }
        : idx === 2
          ? {
              ...d,
              hour: 14,
              commits: 60,
              activeDays: 40,
              repoCount: 12,
              languages: { TypeScript: 20, Python: 20, Rust: 20 },
              streak: 3,
              reviews: 0,
              issues: 0,
              created: 1,
              external: 0,
            }
          : idx === 4
            ? {
                ...d,
                hour: null,
                sampleSize: 0,
                commits: 2,
                prs: 0,
                issues: 0,
                reviews: 0,
                activeDays: 2,
                streak: 1,
                contributions: 2,
                months: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
              }
            : idx === 5
              ? {
                  ...d,
                  hour: 14,
                  commits: 90,
                  activeDays: 60,
                  streak: 45,
                  reviews: 0,
                  issues: 0,
                  created: 1,
                  external: 0,
                  repoCount: 2,
                  languages: { TypeScript: 90 },
                }
              : {
                  ...d,
                  hour: 14,
                  commits: 120,
                  activeDays: 90,
                  streak: 5,
                  reviews: 0,
                  issues: 0,
                  created: 1,
                  external: 0,
                  repoCount: 6,
                  languages: { TypeScript: 80, CSS: 40 },
                  months: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                };
  const pair = await renderStereo(sampleRecap, 17, { bars: 4 });
  const stats = await saveStereo("personalities/" + slug, fadeOut(pair));
  personalitySamples.push({
    personalityId: p.id,
    personality: p.name,
    file: "personalities/" + slug + ".wav",
    title: spec.title,
    voice: spec.voice,
    mode: spec.mode,
    energy: spec.energy,
    ...stats,
  });
}

// 8. Finale-to-outro demonstration (Scene 18 Daybreak Redux -> Evolving Sunset Outro)
const finA = await renderStereo(d, 18, { bars: 6, variant: 0 });
const finOutro = await renderStereo(d, 18, { bars: 6, variant: "outro" });
const finaleOutro = fadeOut(stitchSegments([finA, finOutro], 1.1));
const finaleOutroStats = await saveStereo("finale-outro", finaleOutro);

// 9. Measure production bundle chunks for performance comparison
let chunkFiles = 0,
  chunkBytes = 0;
try {
  const dir = ".next/static/chunks";
  const entries = await readdir(dir, { recursive: true });
  for (const e of entries) {
    if (!e.endsWith(".js")) continue;
    const s = await stat(dir + "/" + e);
    chunkFiles++;
    chunkBytes += s.size;
  }
} catch {
  /* build dir optional */
}

const performanceReport = {
  baseline_331cbb8: {
    sampleRate: 24000,
    channels: 1,
    stemsPerScene: 1,
    firstRenderMs: 288.2,
    all19Ms: 4972.7,
    avgRenderMs: 261.7,
    heapDeltaMB: 1.73,
    nextChunkFiles: 21,
    nextChunkBytes: 1574342,
  },
  phase6b: {
    sampleRate: rate,
    channels: 2,
    stemsPerScene: 3,
    barsPerLivePhrase: 8,
    first8Bar3StemMs: +firstMs.toFixed(1),
    all19_8Bar3StemMs: +all19Ms.toFixed(1),
    avg8Bar3StemMs: +(all19Ms / 19).toFixed(1),
    heapDeltaMB: +((m1 - m0) / 1048576).toFixed(2),
    nextChunkFiles: chunkFiles,
    nextChunkBytes: chunkBytes,
    chunkByteDelta: chunkBytes ? chunkBytes - 1574342 : null,
  },
};

await writeFile(
  root + "/arrangements.json",
  JSON.stringify(
    {
      tempo: score(d).tempo,
      sampleRate: rate,
      channels: 2,
      continuous: continuousStats,
      extended: extendedStats,
      revisit: revisitStats,
      ceremony: ceremonyStats,
      finaleOutro: finaleOutroStats,
      rows,
      personalitySamples,
      all18Personalities: personalitySpecs.map((spec, i) => ({
        id: i + 1,
        personality: personas[i].name,
        title: spec.title,
        voice: spec.voice,
        counter: spec.counter,
        bassVoice: spec.bassVoice,
        harmonyVoice: spec.harmonyVoice,
        kit: spec.kit,
        mode: spec.mode,
        feel: spec.feel,
        energy: spec.energy,
      })),
    },
    null,
    2,
  ),
);

await writeFile(
  root + "/performance.json",
  JSON.stringify(performanceReport, null, 2),
);

console.log(
  "Generated Phase 6B stereo review suite:",
  JSON.stringify({
    continuousStats,
    extendedStats,
    revisitStats,
    ceremonyStats,
    finaleOutroStats,
    performance: performanceReport.phase6b,
  }),
);
