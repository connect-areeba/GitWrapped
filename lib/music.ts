import { score, arrangement } from "./score";
import type { Recap } from "./types";

export const rate = 24000;
const tau = 2 * Math.PI;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Voice = "bass" | "lead" | "pad" | "kick" | "hat" | "snare" | "brass";
export async function renderSong(d: Recap, chapter = 5, signal?: AbortSignal) {
  const song = score(d);
  const {
    seed,
    root,
    tempo,
    style,
    melody,
    instrument,
    variation,
    density,
    hold,
  } = song;
  const beat = 60 / tempo;
  const pcm = new Float32Array(Math.round(rate * beat * 48));
  let rng = seed;
  const noise = () =>
    (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
  const arcade = style === 1 || style === 6,
    airy = style === 4 || style === 17,
    cinema = style === 13;
  function note(
    start: number,
    length: number,
    midi: number,
    voice: Voice,
    gain: number,
  ) {
    const pos = Math.round(start * beat * rate),
      n = Math.round(length * beat * rate);
    const speed = (hz(midi) * tau) / rate;
    const attack = voice === "pad" ? 0.17 : voice === "lead" ? 0.012 : 0.003;
    let last = 0;
    for (let i = 0; i < n && i + pos < pcm.length; i++) {
      const t = i / rate,
        p = i * speed,
        u = i / n;
      let sample = 0;
      switch (voice) {
        case "brass":
          sample =
            (Math.sin(p) + 0.42 * Math.sin(2 * p) + 0.21 * Math.sin(3 * p)) *
            Math.min(1, t / 0.065);
          break;
        case "bass":
          sample = Math.sin(p) + 0.17 * Math.sin(2 * p);
          break;
        case "pad":
          sample = 0.52 * Math.sin(p) + 0.48 * Math.sin(p * 1.004);
          break;
        case "kick":
          sample =
            Math.sin(316 * t + 8 * (1 - Math.exp(-65 * t))) * Math.exp(-12 * t);
          break;
        case "hat":
        case "snare": {
          const value = noise();
          sample = (value - last) * Math.exp(-t * (voice === "hat" ? 42 : 19));
          last = value;
          if (voice === "snare")
            sample += Math.sin(t * 1194) * Math.exp(-24 * t);
          break;
        }
        case "lead": {
          const decay = Math.exp(-u * (airy ? 1 : 3.8));
          const phase = style === 2 ? p + 1.4 * Math.sin(1.5 * p) * decay : p;
          const overtone = 0.28 * Math.sin((instrument + 2) * p) * decay;
          sample =
            (Math.sin(phase) +
              overtone +
              (arcade ? 0.32 * Math.sin(3 * p) + 0.16 * Math.sin(5 * p) : 0)) *
            decay;
          break;
        }
      }
      pcm[i + pos] +=
        gain *
        sample *
        Math.min(1, t / attack, (n - i) / (rate * 0.035)) *
        (voice === "pad" ? Math.sqrt(1 - u) : 1 - u);
    }
  }
  // i – VI – III – VII. Keep the hook pentatonic and anchor each bar to a chord tone.
  const chords = [
    [0, 3, 7],
    [-4, 0, 3],
    [-9, -5, -2],
    [-2, 2, 5],
  ];
  const progressions = [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [1, 0, 3, 2],
    [2, 3, 1, 0],
  ];
  const hook = [0, 7, 3, 12];
  for (let m = 0; m < 12; m++) {
    if (signal?.aborted) throw signal.reason;
    const section = Math.floor(m / 4);
    const index = (section + (seed % 3)) % 4;
    const chord = chords[m === 11 ? 0 : progressions[index][m % 4]];
    const bar = 4 * m,
      amount = song.energy[m];
    const bass = root + chord[0] - 12;
    const rest = chapter === 0 || chapter === 1;
    const finale = chapter === 6;
    const strings = chapter === 4 || finale;
    const glitch = chapter === 3;
    const groove = chapter === 2;
    const sparse = rest || (chapter === 5 && airy);
    const landing = m === 11;
    const light = !landing && m % 4 === 3;
    const beatDrop = light || landing;
    const octaveLead = melody[m] + 12;
    const shuffle = (seed >>> (m % 10)) % 3;
    chord.forEach((x, i) =>
      note(
        bar + (strings ? i * 0.1 : 0),
        2.45 + hold * 1.3 + (landing ? 0.8 : 0),
        root + x + (i ? 12 : 0),
        "pad",
        strings || cinema ? 0.105 : rest ? 0.08 : 0.053,
      ),
    );
    note(bar, landing ? 3.85 : 1.4 + hold, bass, "bass", sparse ? 0.09 : 0.16);
    if (!sparse && !beatDrop) {
      note(
        bar + [2.5, 1.75, 2][(section + shuffle) % 3],
        1,
        bass + 7,
        "bass",
        0.11,
      );
      if (groove || glitch) note(bar + 3.25, 0.4, bass + 12, "bass", 0.09);
    }
    if (chapter === 1 || finale) {
      note(bar, 2, root + 12 + hook[m % 4], "lead", 0.14);
      if (!landing) note(bar + 2.5, 1, melody[m], "lead", 0.11);
    } else {
      note(bar, 1.3 + hold, landing ? root + 12 : octaveLead, "lead", 0.15);
      if (!landing) {
        note(bar + 2, 1.5, root + 12 + chord[shuffle], "lead", 0.105);
        if (density > 0.12 || arcade)
          note(bar + (glitch ? 0.75 : 1.5), 0.45, melody[m], "lead", 0.093);
        if (!light && (amount > 0.4 || cinema))
          note(bar + 3.5, 0.45, melody[(m + 1) % 12] + 12, "lead", 0.075);
      }
    }
    if (!beatDrop && (groove || strings))
      for (let j = 0; j < 4; j++)
        note(
          bar + 0.5 + j,
          0.42,
          root + 12 + chord[(j + shuffle) % 3],
          "lead",
          groove ? 0.084 : 0.061,
        );
    if (!sparse && !landing) {
      note(bar, 0.6, 0, "kick", 0.24);
      if (glitch || strings)
        note(bar + 1.5, 0.55, root + chord[1], "brass", 0.105);
      if (!light) {
        note(bar + (arcade || groove ? 2 : 2.5), 0.5, 0, "kick", 0.2);
        note(bar + 3, 0.32, 0, "snare", 0.085);
        if (glitch || variation > 0.22 || style === 9)
          note(bar + 1, 0.3, 0, "snare", 0.084);
        if (glitch && section !== 1) note(bar + 1.75, 0.24, 0, "kick", 0.15);
        for (let j = 0; j < 8; j++)
          if (j % 2 || density > 0.65 || style === 9)
            note(bar + j * 0.5, 0.16, 0, "hat", 0.025 + variation * 0.036);
      } else {
        for (let j = 0; j < 4; j++)
          note(bar + 2 + j * 0.25, 0.24, 0, "snare", 0.035 + j * 0.018);
      }
    }
    if (typeof window !== "undefined")
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  const delay = Math.round(beat * 0.75 * rate);
  for (let i = 0; i < pcm.length; i++) {
    const mixed = pcm[i] + (i >= delay ? pcm[i - delay] * 0.18 : 0);
    pcm[i] =
      Math.tanh(mixed * 1.44) *
      0.85 *
      Math.min(1, (pcm.length - i) / (rate * 0.12));
  }
  return pcm;
}

let cached: { d: Recap; result: Promise<Float32Array> } | undefined;
export function music(d: Recap) {
  if (cached?.d !== d) cached = { d, result: renderSong(d) };
  return cached.result;
}
export function musicSource(ctx: AudioContext, pcm: Float32Array) {
  const buffer = ctx.createBuffer(1, pcm.length, rate);
  buffer.getChannelData(0).set(pcm);
  const node = ctx.createBufferSource();
  node.buffer = buffer;
  node.loop = true;
  return node;
}
export function wav(pcm: Float32Array) {
  const bytes = new ArrayBuffer(44 + pcm.length * 2),
    v = new DataView(bytes);
  function label(pos: number, s: string) {
    for (let i = 0; i < s.length; i++) v.setUint8(pos + i, s.charCodeAt(i));
  }
  label(0, "RIFF");
  v.setUint32(4, bytes.byteLength - 8, true);
  label(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  label(36, "data");
  v.setUint32(40, pcm.length * 2, true);
  pcm.forEach((sample, i) =>
    v.setInt16(
      i * 2 + 44,
      Math.round(Math.min(1, Math.max(-1, sample)) * 32767),
      true,
    ),
  );
  return new Blob([bytes], { type: "audio/wav" });
}

/** Mix to the exact offline timeline. Render one chapter at a time so memory stays bounded. */
export async function cutMusic(
  d: Recap,
  ids: number[],
  duration: number,
  signal?: AbortSignal,
) {
  const out = new Float32Array(Math.round(rate * duration));
  if (!ids.length) return out;
  const width = out.length / ids.length,
    fade = Math.min(Math.round(rate * 1.25), Math.floor(width * 0.85));
  let start = 0;
  while (start < ids.length) {
    signal?.throwIfAborted();
    let end = start + 1;
    const part = arrangement(ids[start]);
    while (end < ids.length && arrangement(ids[end]) === part) end++;
    const src = part === 5 ? await music(d) : await renderSong(d, part, signal);
    const a = Math.round(width * start),
      b = Math.round(width * end);
    for (let i = a; i < Math.min(b + fade, out.length); i++) {
      const local = i / width,
        frac = local % 1;
      const dip =
        ids[Math.floor(local)] === 5
          ? Math.min(1, Math.max(0, Math.abs(frac - 0.3) - 0.025) * 20)
          : 1;
      out[i] +=
        src[i % src.length] *
        dip *
        Math.min(
          1,
          (i - a) / fade,
          (b + fade - i) / fade,
          (out.length - i) / fade,
        );
    }
    start = end;
  }
  // A short brass cadence resolves the envelope at the same local beat as the trophy.
  const award = ids.indexOf(5);
  if (award >= 0) {
    const root = score(d).root;
    for (const [j, step] of [0, 7, 12, 15, 19].entries()) {
      const onset = Math.round((award + 0.38) * width + j * 0.09 * rate);
      for (let t = 0; t < rate * 0.48 && t + onset < out.length; t++) {
        const u = t / (rate * 0.48),
          p = (hz(root + step) * tau * t) / rate;
        out[t + onset] +=
          0.069 *
          Math.min(1, u * 24) *
          (1 - u) ** 2 *
          (Math.sin(p) + 0.32 * Math.sin(2 * p));
      }
    }
  }
  for (let i = 0; i < out.length; i++)
    out[i] = Math.max(-0.97, Math.min(0.97, out[i]));
  return out;
}
