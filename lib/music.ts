import { arrangementFor } from "./arrangements";
import { score } from "./score";
import type { Recap } from "./types";

export const rate = 24000;
const tau = 2 * Math.PI;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Voice = string;
export async function renderSong(d: Recap, id = 19, signal?: AbortSignal) {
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
    airy = style === 4 || style === 17;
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
        case "glass":
        case "chip":
        case "reed":
        case "pluck": {
          const snap = voice === "pluck" ? 13 : 4;
          const filter = Math.exp(-snap * t);
          const mod =
            voice === "glass"
              ? Math.sin(p * 3.002) * 1.25 * filter
              : voice === "reed"
                ? 0.52 * Math.sin(2 * p)
                : 0;
          const upper =
            voice === "chip"
              ? 0.32 * Math.sin(3 * p) + 0.18 * Math.sin(5 * p)
              : 0.29 * Math.sin(p * 2.003) + 0.16 * Math.sin(p * 3.001);
          sample =
            (Math.sin(p + mod) + upper * filter) *
            (0.26 + 0.74 * Math.exp(-snap * t * 0.55));
          break;
        }
        case "keys": {
          // Tine attack, soft detuned body and a short damper release.
          const strike = Math.exp(-t * 23);
          sample =
            (0.7 * Math.sin(p + 0.78 * strike * Math.sin(p * 2)) +
              0.3 * Math.sin(p * 1.002) +
              0.36 * Math.sin(2 * p) * Math.exp(-7 * t) +
              0.085 * strike * Math.sin(5.01 * p)) *
            Math.exp(-3.1 * t);
          break;
        }
        case "marimba": {
          const tap = Math.exp(-60 * t);
          sample =
            (Math.sin(p) +
              0.6 * Math.sin(p * 4.01) * Math.exp(-19 * t) +
              0.19 * tap * Math.sin(p * 7)) *
              Math.exp(-6.4 * t) +
            0.12 * tap * noise();
          break;
        }
        case "brass":
          sample =
            (0.55 * Math.sin(p) +
              0.45 * Math.sin(p * 0.996) +
              0.35 * Math.sin(2 * p) +
              0.21 * Math.sin(3 * p) +
              0.105 * Math.sin(4.01 * p) +
              0.06 * Math.sin(5 * p)) *
            Math.min(1, t / 0.044);
          break;
        case "bass":
          sample =
            Math.sin(p) +
            0.35 * Math.sin(2 * p) * Math.exp(-5 * t) +
            0.11 * Math.sin(3 * p);
          break;
        case "pad":
          sample = 0.52 * Math.sin(p) + 0.48 * Math.sin(p * 1.004);
          break;
        case "kick":
          sample =
            (Math.sin(329 * t + 12 * (1 - Math.exp(-72 * t))) +
              0.24 * Math.sin(658 * t) * Math.exp(-10 * t)) *
            Math.exp(-11 * t);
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
  const [, voice, progression, motif, bassSteps, kicks, energy] =
    arrangementFor(id, style);
  const scale = [0, 2, 3, 5, 7, 8, 10];
  const degree = (i: number) =>
    root + 12 * Math.floor(i / 7) + scale[(i + 70) % 7];
  const pulse = (s: string) => Array.from(s, (k) => parseInt(k, 16));
  const swing = id === 14 ? 0.092 : [3, 4, 8, 11].includes(id) ? 0.062 : 0;
  const signature = id === 19;
  for (let bar = 0; bar < 12; bar++) {
    signal?.throwIfAborted();
    const phrase = Math.floor(bar / 4),
      turn = bar % 4;
    const chord =
      bar === 11 ? 0 : +progression[(turn + (phrase === 1 ? 1 : 0)) % 4];
    const rise =
      bar === 11
        ? 0.58
        : id === 15
          ? 0.52 + 0.04 * bar
          : id === 5 && bar < 2
            ? 0.55
            : 1;
    const e = energy * rise;
    const at = (step: number) => bar * 4 + step / 4 + (step % 2 ? swing : 0);
    const top = degree(chord);
    const low = top - (top > 55 ? 24 : 12);
    const pad =
      voice === "pad" || id === 5 || id === 18 || id === 1 || signature;
    const piano = voice === "keys" || id === 11 || id === 3;
    const drums =
      bar !== 11 && !(id === 1 && bar === 0) && !(id === 5 && bar === 0);
    if (pad || phrase === 1) {
      for (const [j, n] of [0, 2, 4, 6].entries())
        note(
          at(0) + 0.036 * j,
          3.35 + hold * 0.4,
          degree(chord + n) + (j === 0 ? 0 : 12),
          "pad",
          (pad ? 0.063 : 0.028) * (j === 3 ? 0.5 : 1),
        );
    }
    if (piano || id === 8 || id === 12 || id === 18) {
      for (const k of id === 14
        ? [3, 9]
        : id === 6
          ? [0, 6, 10, 14]
          : [2, 7, 10, 14]) {
        if (k === 14 && turn === 3) continue;
        for (const j of [2, 4, 6])
          note(
            at(k) + (j - 2) * 0.006,
            id === 6 ? 0.68 : 0.35,
            degree(chord + j) + (j === 2 ? 12 : 0),
            "keys",
            (0.036 + 0.036 * e) * (1 + noise() * 0.1),
          );
      }
    }
    const bass = pulse(bassSteps);
    for (const [j, k] of bass.entries()) {
      if (bar === 11 && j > 0) continue;
      const offset =
        j === 0
          ? 0
          : j === bass.length - 1 && turn % 2
            ? 7
            : (j + phrase) % 3 === 1
              ? 12
              : 0;
      const len =
        bar === 11
          ? 3.65
          : Math.min((bass[j + 1] ?? 16) - k, voice === "pad" ? 7 : 3.1) *
            0.225;
      note(
        at(k),
        len,
        low + offset,
        "bass",
        (0.133 + e * 0.096) * (j === 0 ? 1 : 0.81),
      );
    }
    if (drums) {
      for (const k of pulse(kicks))
        if (phrase !== 1 || k !== 12)
          note(at(k), 0.54, 0, "kick", (0.16 + 0.155 * e) * (k ? 0.86 : 1));
      for (const k of id === 8
        ? [6, 14]
        : id === 5 || voice === "pad"
          ? [8]
          : [4, 12]) {
        note(at(k), 0.28, 0, "snare", 0.065 + e * 0.067);
        if (id === 6 || id === 10 || id === 4)
          note(at(k) + 0.034, 0.22, 0, "snare", 0.058);
      }
      for (let k = 1; k < 16; k++) {
        if (
          k % 4 === 2 ||
          (e > 0.66 && k % 4 === 0) ||
          (e > 0.85 && phrase === 2 && k % 2 === 1)
        )
          note(
            at(k),
            k % 4 === 2 ? 0.23 : 0.105,
            0,
            "hat",
            (0.023 + e * 0.029) *
              (k % 4 === 2 ? 1 : 0.53) *
              (1 + noise() * 0.17),
          );
      }
      if (turn === 3 || (id === 5 && bar === 1))
        for (let k = 12; k < 16; k++)
          note(at(k), 0.17, 0, "snare", 0.035 + (k - 12) * 0.02);
    }
    if (signature) {
      note(at(0), 1.3 + hold, melody[bar] + 12, "lead", 0.162);
      note(at(8), 1.38, degree(chord + 2) + 12, "glass", 0.096);
      if (density > 0.12) note(at(6), 0.49, melody[bar], "keys", 0.092);
      if (variation > 0.15)
        note(at(14), 0.46, melody[(bar + 1) % 12] + 12, "lead", 0.077);
    } else if (bar === 11) {
      note(at(0), 3.45, root + 12, voice, 0.158);
    } else {
      const notes = Array.from(motif, (v, i) => (v === "." ? -1 : i)).filter(
        (i) => i >= 0,
      );
      for (const [j, k] of notes.entries()) {
        if (
          (turn === 3 && k > 9) ||
          (turn === 1 && j % 3 === 1) ||
          (id === 5 && bar === 0)
        )
          continue;
        const n = +motif[k] - 1;
        const answer = turn === 1 || turn === 3;
        const pitch =
          degree(
            (answer ? 7 - n : n) +
              (phrase === 1 ? 2 : 0) +
              (turn === 2 ? chord : 0),
          ) + 12;
        const length = Math.min(
          voice === "pad" ? 2.8 : 1.7,
          ((notes[j + 1] ?? 16) - k) * 0.227,
        );
        const velocity =
          (0.103 + e * 0.04) * (j ? 0.84 : 1) * (1 + noise() * 0.066);
        note(at(k), length, pitch, voice, velocity);
        if (
          (id === 12 || id === 18 || (phrase === 2 && e > 0.8)) &&
          k < 13 &&
          j % 2 === 0
        )
          note(at(k) + 0.53, 0.46, pitch - 12, "marimba", 0.078);
      }
      if (turn === 3) note(at(11), 1.12, melody[bar] + 12, "glass", 0.113);
    }
    if (typeof window !== "undefined")
      await new Promise<void>((r) => setTimeout(r, 0));
  }
  const delay = Math.round(beat * 0.75 * rate);
  for (let i = 0; i < pcm.length; i++) {
    const room = Math.round(rate * 0.041);
    const pump = 1 - 0.1 * energy * Math.exp(-9 * ((i / (rate * beat)) % 1));
    const mixed =
      (pcm[i] +
        (i >= room ? pcm[i - room] * 0.095 : 0) +
        (i >= delay ? pcm[i - delay] * 0.145 : 0)) *
      pump;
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
    const part = ids[start];
    while (end < ids.length && ids[end] === part) end++;
    const src =
      part === 19 ? await music(d) : await renderSong(d, part, signal);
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
