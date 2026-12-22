import { demoData } from "../lib/demo.ts";
import { renderSong, cutMusic, wav, rate } from "../lib/music.ts";
import { arrangementFor } from "../lib/arrangements.ts";
import { score } from "../lib/score.ts";
import { scenes } from "../lib/scenes.ts";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const d = demoData(2026),
  list = scenes(d),
  root = "docs/phase6";
await mkdir(root + "/samples", { recursive: true });
const rows = [];
async function save(name, samples) {
  let peak = 0,
    power = 0;
  for (const x of samples) {
    peak = Math.max(peak, Math.abs(x));
    power += x * x;
  }
  assert(peak < 1 && peak > 0.07);
  await writeFile(
    root + "/" + name + ".wav",
    Buffer.from(await wav(samples).arrayBuffer()),
  );
  return { peak, rms: Math.sqrt(power / samples.length) };
}
for (const [i, s] of list.entries()) {
  const file =
    "samples/" +
    String(i + 1).padStart(2, "0") +
    "-" +
    s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const song = await renderSong(d, s.id);
  const clip = song.slice(0, rate * 8);
  for (let j = 0; j < 4000; j++) clip[clip.length - 1 - j] *= j / 4000;
  const [title, voice, chords, hook, bass, kick, energy] = arrangementFor(
    s.id,
    score(d).style,
  );
  rows.push({
    id: s.id,
    scene: s.title,
    file: file + ".wav",
    title,
    voice,
    chords,
    hook,
    bass,
    kick,
    energy,
    ...(await save(file, clip)),
  });
}
const mix = await cutMusic(
  d,
  list.map((s) => s.id),
  114,
);
const stats = await save("continuous", mix);
console.log("19 WAV excerpts and 114s continuous demo", stats);
await writeFile(
  root + "/arrangements.json",
  JSON.stringify({ tempo: score(d).tempo, stats, rows }, null, 2),
);
