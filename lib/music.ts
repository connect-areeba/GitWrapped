import { score } from "./score";
import type { Recap } from "./types";

export const rate = 24000;
const tau = 2 * Math.PI;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Voice = "bass" | "lead" | "pad" | "kick" | "hat" | "snare";
export async function renderSong(d: Recap) {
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
  for (let m = 0; m < 12; m++) {
    const bar = m * 4,
      chord = chords[m % 4],
      amount = song.energy[m];
    const bass = root + chord[0] - 12;
    chord.forEach((x, i) =>
      note(
        bar,
        2.6 + hold * 1.8,
        root + x + (i === 0 ? 0 : 12),
        "pad",
        cinema ? 0.104 : 0.06,
      ),
    );
    note(bar, 1.6 + hold, bass, "bass", 0.18);
    if (!airy) note(bar + 2.5, 1.25, bass + 7, "bass", 0.105);
    note(bar, 1.3 + hold, melody[m] + 12, "lead", 0.145);
    note(bar + 2, 1.5, root + 12 + chord[(seed + m) % 3], "lead", 0.113);
    if (density > 0.12 || arcade)
      note(bar + 1.5, 0.45, melody[m], "lead", 0.095);
    if (amount > 0.4 || cinema)
      note(bar + 3.5, 0.45, melody[(m + 1) % 12] + 12, "lead", 0.075);
    if (!airy || m % 2 === 0) note(bar, 0.55, 0, "kick", 0.26);
    if (!airy) {
      note(bar + (arcade ? 2 : 2.5), 0.5, 0, "kick", 0.21);
      note(bar + 3, 0.32, 0, "snare", 0.09);
      if (variation > 0.22 || style === 9)
        note(bar + 1, 0.3, 0, "snare", 0.083);
      for (let j = 0; j < 8; j++)
        if (j % 2 || density > 0.65 || style === 9)
          note(bar + j * 0.5, 0.16, 0, "hat", 0.028 + variation * 0.038);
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
