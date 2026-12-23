import {
  specFor,
  scaleIntervals,
  type ArrangementSpec,
  type BassVoice,
  type HarmonyVoice,
  type LeadVoice,
  type VariantMode,
} from "./arrangements";
import { score } from "./score";
import { curatedTrackFor } from "./soundtrack";
import type { Recap } from "./types";

export const rate = 44100;
export type StereoPair = [Float32Array, Float32Array];
export interface Stems {
  rhythm: StereoPair;
  harmony: StereoPair;
  melody: StereoPair;
  sampleRate: number;
  duration: number;
}
export interface RenderOptions {
  variant?: VariantMode;
  bars?: number;
  sampleRate?: number;
  signal?: AbortSignal;
}

const TABLE_SIZE = 2048;
const TABLE_MASK = TABLE_SIZE - 1;
const SIN = new Float32Array(TABLE_SIZE);
for (let i = 0; i < TABLE_SIZE; i++) {
  SIN[i] = Math.sin((2 * Math.PI * i) / TABLE_SIZE);
}
const sinAt = (phase: number) => SIN[phase & TABLE_MASK];
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
function sat(x: number) {
  if (x > 2.6) return 1;
  if (x < -2.6) return -1;
  const a = x * x;
  return (x * (27 + a)) / (27 + 9 * a);
}

function panGains(pan: number): [number, number] {
  const a = (Math.max(-1, Math.min(1, pan)) + 1) * (Math.PI * 0.25);
  return [Math.cos(a), Math.sin(a)];
}

function addStereoFX(
  left: Float32Array,
  right: Float32Array,
  sr: number,
  beat: number,
  energy: number,
  roomAmt: number,
  delayAmt: number,
  pumpAmt: number,
) {
  const n = left.length;
  const dL = Math.max(1, Math.round(beat * 0.75 * sr));
  const dR = Math.max(1, Math.round(beat * 0.5 * sr));
  const rL1 = Math.round(0.023 * sr),
    rL2 = Math.round(0.041 * sr);
  const rR1 = Math.round(0.029 * sr),
    rR2 = Math.round(0.053 * sr);
  const invBeatSamples = 1 / (beat * sr);
  let bPhase = 0;
  let lpL = 0,
    lpR = 0;
  for (let i = 0; i < n; i++) {
    let l = left[i];
    let r = right[i];
    if (roomAmt > 0) {
      const rl =
        (i >= rL1 ? left[i - rL1] * 0.55 : 0) +
        (i >= rL2 ? right[i - rL2] * 0.45 : 0);
      const rr =
        (i >= rR1 ? right[i - rR1] * 0.55 : 0) +
        (i >= rR2 ? left[i - rR2] * 0.45 : 0);
      l += rl * roomAmt;
      r += rr * roomAmt;
    }
    if (delayAmt > 0) {
      const dl = i >= dL ? right[i - dL] : 0;
      const dr = i >= dR ? left[i - dR] : 0;
      lpL += (dl - lpL) * 0.34;
      lpR += (dr - lpR) * 0.34;
      l += lpL * delayAmt;
      r += lpR * delayAmt;
    }
    if (pumpAmt > 0) {
      if (bPhase < 0.35) {
        const duck = 1 - pumpAmt * energy * (1 - bPhase * 2.857142857);
        l *= duck;
        r *= duck;
      }
      bPhase += invBeatSamples;
      if (bPhase >= 1) bPhase -= 1;
    }
    left[i] = l;
    right[i] = r;
  }
}

export async function renderStems(
  d: Recap,
  id = 19,
  options: RenderOptions = {},
): Promise<Stems> {
  const sr = options.sampleRate ?? rate;
  const bars = options.bars ?? 12;
  const variant = options.variant ?? 0;
  const signal = options.signal;
  const song = score(d);
  const {
    seed,
    root,
    tempo,
    style,
    melody: userMelody,
    instrument,
    variation,
    density,
    hold,
  } = song;
  const spec: ArrangementSpec = specFor(id, style, variant);
  const sceneBpm = id === 19 ? tempo : (spec.bpm ?? tempo);
  const beat = 60 / sceneBpm;
  const totalBeats = bars * 4;
  const totalSamples = Math.round(sr * beat * totalBeats);

  const rhyL = new Float32Array(totalSamples),
    rhyR = new Float32Array(totalSamples);
  const harL = new Float32Array(totalSamples),
    harR = new Float32Array(totalSamples);
  const melL = new Float32Array(totalSamples),
    melR = new Float32Array(totalSamples);

  const vNum = typeof variant === "number" ? variant % 5 : 0;
  const isSuspense = id === 5 && variant === "suspense";
  const isCelebration = id === 5 && variant === "celebration";
  const isOutro = id === 18 && variant === "outro";
  const isChill = vNum === 4 || isOutro;
  const isBreakdown = vNum === 2;
  const isLift = vNum === 1 || vNum === 3 || isCelebration;
  const isSignature = id === 19;

  let rng =
    (seed ^
      Math.imul(id + 1, 2654435761) ^
      Math.imul(
        typeof variant === "number" ? variant + 7 : variant.length * 19,
        1597334677,
      )) >>>
    0;
  const noise = () =>
    (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;

  const intervals = scaleIntervals[spec.mode];
  // Distinct per-scene key transpose kept in a punchy musical register (MIDI 53..64),
  // while Scene 19 preserves the user's exact personalized root.
  const sceneRoot =
    id === 19
      ? root
      : 53 + ((((root + (spec.rootOffset ?? 0) - 53) % 12) + 12) % 12);
  const modeRoot =
    id === 19 && (spec.mode === "major" || spec.mode === "lydian")
      ? sceneRoot + 3
      : sceneRoot;
  const degree = (i: number) =>
    modeRoot + 12 * Math.floor(i / 7) + intervals[(i + 70) % 7];
  const pulse = (s: string) => Array.from(s, (k) => parseInt(k, 16));

  function addDrum(
    kind:
      | "kick"
      | "snare"
      | "clap"
      | "hat"
      | "openHat"
      | "rim"
      | "shaker"
      | "ride",
    startBeat: number,
    gain: number,
    pan = 0,
  ) {
    const pos = Math.round(startBeat * beat * sr);
    if (pos < 0 || pos >= totalSamples) return;
    const isGatedSnare = kind === "snare" && spec.kit === "synthwave";
    const dur =
      kind === "kick"
        ? 0.28
        : isGatedSnare
          ? 0.29
          : kind === "snare"
            ? 0.21
            : kind === "clap"
              ? 0.16
              : kind === "ride"
                ? 0.26
                : kind === "openHat"
                  ? 0.22
                  : kind === "rim"
                    ? 0.055
                    : kind === "shaker"
                      ? 0.085
                      : 0.065;
    const n = Math.min(totalSamples - pos, Math.round(dur * sr));
    const [gL, gR] = panGains(pan);
    const outL = gain * gL,
      outR = gain * gR;
    const invSr = 1 / sr;
    if (kind === "kick") {
      let ph = 0,
        env = 1,
        clickEnv = 1,
        pitchEnv = 1;
      const envMul = Math.exp(-10.5 * invSr);
      const clickMul = Math.exp(-95 * invSr);
      const pitchMul = Math.exp(-44 * invSr);
      const baseHz = spec.kit === "synthwave" || spec.kit === "orchestral" ? 44 : 50;
      const sweepHz = spec.kit === "arcade" ? 190 : 125;
      for (let i = 0; i < n; i++) {
        const f = baseHz + sweepHz * pitchEnv;
        ph += (f * TABLE_SIZE) * invSr;
        const body = sinAt(ph) + 0.18 * sinAt(ph * 2) * pitchEnv;
        const click = noise() * 0.22 * clickEnv;
        const s = sat((body + click) * 1.3) * env;
        rhyL[pos + i] += s * outL;
        rhyR[pos + i] += s * outR;
        env *= envMul;
        clickEnv *= clickMul;
        pitchEnv *= pitchMul;
      }
      return;
    }
    if (kind === "snare" || kind === "clap") {
      let ph = 0,
        bodyEnv = 1,
        noiseEnv = 1,
        lp = 0,
        hpPrev = 0,
        hp = 0;
      const bodyMul = Math.exp(-24 * invSr);
      const noiseMul = Math.exp(
        -(isGatedSnare ? 5.2 : kind === "clap" ? 18 : 15) * invSr,
      );
      const gateCut = Math.round(n * 0.82);
      const bodyStep = (198 * TABLE_SIZE) * invSr;
      const burst2 = Math.round(0.012 * sr),
        burst3 = Math.round(0.025 * sr);
      for (let i = 0; i < n; i++) {
        const raw = noise();
        hp = 0.72 * (hp + raw - hpPrev);
        hpPrev = raw;
        lp += (hp - lp) * (isGatedSnare ? 0.56 : 0.42);
        let s = lp * noiseEnv * (isGatedSnare ? 0.92 : 0.85);
        if (isGatedSnare && i > gateCut) {
          s *= Math.max(0, 1 - (i - gateCut) / Math.max(1, n - gateCut));
        }
        if (kind === "snare") {
          ph += bodyStep;
          s += sinAt(ph) * 0.55 * bodyEnv;
        } else {
          const re =
            i < burst2
              ? 1 - i / burst2
              : i < burst3
                ? 0.92 * (1 - (i - burst2) / (burst3 - burst2))
                : 0.78;
          s *= re;
        }
        rhyL[pos + i] += s * outL;
        rhyR[pos + i] += s * outR;
        bodyEnv *= bodyMul;
        noiseEnv *= noiseMul;
      }
      return;
    }
    if (kind === "ride") {
      let ph1 = 0,
        ph2 = 0,
        env = 1,
        hp = 0,
        prev = 0;
      const mul = Math.exp(-11.5 * invSr);
      const step1 = (3180 * TABLE_SIZE) * invSr;
      const step2 = (4910 * TABLE_SIZE) * invSr;
      for (let i = 0; i < n; i++) {
        ph1 += step1;
        ph2 += step2;
        const raw = noise();
        hp = 0.82 * (hp + raw - prev);
        prev = raw;
        const bell = (0.42 * sinAt(ph1) + 0.3 * sinAt(ph2)) * Math.exp(-26 * i * invSr);
        const s = (bell + 0.45 * hp) * env;
        rhyL[pos + i] += s * outL;
        rhyR[pos + i] += s * outR;
        env *= mul;
      }
      return;
    }
    if (kind === "rim") {
      let ph1 = 0,
        ph2 = 0,
        env = 1;
      const mul = Math.exp(-62 * invSr);
      const step1 = (840 * TABLE_SIZE) * invSr;
      const step2 = (1420 * TABLE_SIZE) * invSr;
      for (let i = 0; i < n; i++) {
        ph1 += step1;
        ph2 += step2;
        const s = (0.72 * sinAt(ph1) + 0.28 * sinAt(ph2) + 0.14 * noise()) * env;
        rhyL[pos + i] += s * outL;
        rhyR[pos + i] += s * outR;
        env *= mul;
      }
      return;
    }
    // hat / openHat / shaker — crisp high-passed metallic noise
    let env = 1,
      hp1 = 0,
      hp2 = 0,
      prev1 = 0,
      prev2 = 0;
    const mul = Math.exp(
      -(kind === "openHat" ? 13 : kind === "shaker" ? 32 : 52) * invSr,
    );
    const attackN = kind === "shaker" ? Math.max(1, Math.round(0.018 * sr)) : 1;
    for (let i = 0; i < n; i++) {
      const raw = noise();
      hp1 = 0.78 * (hp1 + raw - prev1);
      prev1 = raw;
      hp2 = 0.78 * (hp2 + hp1 - prev2);
      prev2 = hp1;
      const atk = i < attackN ? i / attackN : 1;
      const s = hp2 * env * atk;
      rhyL[pos + i] += s * outL;
      rhyR[pos + i] += s * outR;
      env *= mul;
    }
  }

  function addBass(
    startBeat: number,
    lengthBeats: number,
    midi: number,
    voice: BassVoice,
    gain: number,
  ) {
    const pos = Math.round(startBeat * beat * sr);
    if (pos < 0 || pos >= totalSamples) return;
    const n = Math.min(totalSamples - pos, Math.round(lengthBeats * beat * sr));
    if (n <= 4) return;
    const invSr = 1 / sr;
    const f = hz(midi);
    const step = (f * TABLE_SIZE) * invSr;
    const step2 = step * 2,
      step3 = step * 3;
    let ph1 = 0,
      ph2 = 0,
      ph3 = 0;
    let filt = 0,
      fEnv = 1,
      ampEnv = 1;
    const atkN = Math.max(1, Math.round((voice === "upright" ? 0.012 : 0.004) * sr));
    const relN = Math.max(1, Math.round(0.028 * sr));
    const fMul = Math.exp(-(voice === "funk" ? 15 : voice === "synth" ? 9 : 7) * invSr);
    const ampMul = Math.exp(
      -(voice === "upright" ? 4.4 : voice === "funk" ? 3.2 : 1.4) * invSr,
    );
    const baseCut = voice === "sub" ? 0.1 : voice === "upright" ? 0.14 : 0.16;
    const envCut = voice === "funk" ? 0.56 : voice === "synth" ? 0.44 : 0.18;
    for (let i = 0; i < n; i++) {
      ph1 += step;
      ph2 += step2;
      ph3 += step3;
      const sub = sinAt(ph1);
      const raw =
        voice === "sub"
          ? sub + 0.22 * sinAt(ph2)
          : voice === "upright"
            ? sub + 0.34 * sinAt(ph2) + 0.14 * sinAt(ph3)
            : sub + 0.52 * sinAt(ph2) + 0.28 * sinAt(ph3) + 0.14 * sinAt(ph1 * 4);
      const cut = Math.min(0.85, baseCut + envCut * fEnv);
      filt += (raw - filt) * cut;
      const atk = i < atkN ? i / atkN : 1;
      const rel = i > n - relN ? (n - i) / relN : 1;
      const env = ampEnv * atk * rel;
      const s = (sub * 0.55 + filt * 0.55) * env * gain;
      const upper = (filt - sub * 0.4) * env * gain * (voice === "funk" || voice === "synth" ? 0.14 : 0.04);
      rhyL[pos + i] += s + upper;
      rhyR[pos + i] += s - upper;
      fEnv *= fMul;
      ampEnv *= ampMul;
    }
  }

  function addHarmony(
    startBeat: number,
    lengthBeats: number,
    midi: number,
    voice: HarmonyVoice | "supersaw",
    gain: number,
    pan: number,
  ) {
    const pos = Math.round(startBeat * beat * sr);
    if (pos < 0 || pos >= totalSamples) return;
    const n = Math.min(totalSamples - pos, Math.round(lengthBeats * beat * sr));
    if (n <= 4) return;
    const invSr = 1 / sr;
    const f = hz(midi);
    const s1 = (f * TABLE_SIZE) * invSr;
    const detune =
      voice === "supersaw"
        ? 1.0085
        : voice === "strings"
          ? 1.0045
          : voice === "pad"
            ? 1.0032
            : 1.0018;
    const s2 = s1 * detune;
    const s3 = s1 * (2 - detune);
    const s4 = s1 * (1 + (detune - 1) * 1.75);
    const s5 = s1 * (1 - (detune - 1) * 1.75);
    let p1 = 0,
      p2 = 0,
      p3 = 0,
      p4 = 0,
      p5 = 0,
      filt = 0,
      strike = 1,
      decay = 1;
    const atkSec =
      voice === "strings"
        ? 0.22
        : voice === "pad"
          ? 0.16
          : voice === "supersaw"
            ? 0.014
            : voice === "ukulele"
              ? 0.0025
              : 0.006;
    const atkN = Math.max(1, Math.round(atkSec * sr));
    const relN = Math.max(
      1,
      Math.round((voice === "pad" || voice === "strings" ? 0.16 : 0.045) * sr),
    );
    const strikeMul = Math.exp(
      -(voice === "ukulele" ? 28 : voice === "supersaw" ? 7.5 : 18) * invSr,
    );
    const decayMul = Math.exp(
      -(voice === "ukulele"
        ? 5.8
        : voice === "rhodes"
          ? 2.2
          : voice === "keys"
            ? 3.1
            : voice === "supersaw"
              ? 1.15
              : 0.45) * invSr,
    );
    const [gL, gR] = panGains(pan);
    const cut =
      voice === "supersaw"
        ? 0.34 + 0.38 * spec.brightness
        : voice === "strings"
          ? 0.28 + 0.24 * spec.brightness
          : voice === "pad"
            ? 0.22 + 0.18 * spec.brightness
            : 0.55;
    for (let i = 0; i < n; i++) {
      p1 += s1;
      p2 += s2;
      p3 += s3;
      let sample = 0;
      if (voice === "supersaw") {
        p4 += s4;
        p5 += s5;
        // 5-oscillator detuned supersaw stack for euphoric electro-pop / festival chords
        const stack =
          0.3 * (sinAt(p1) + 0.5 * sinAt(p1 * 2) + 0.3 * sinAt(p1 * 3) + 0.16 * sinAt(p1 * 4)) +
          0.22 * (sinAt(p2) + 0.45 * sinAt(p2 * 2) + 0.22 * sinAt(p2 * 3)) +
          0.22 * (sinAt(p3) + 0.45 * sinAt(p3 * 2) + 0.22 * sinAt(p3 * 3)) +
          0.13 * (sinAt(p4) + 0.4 * sinAt(p4 * 2)) +
          0.13 * (sinAt(p5) + 0.4 * sinAt(p5 * 2));
        sample = stack * 0.72;
      } else if (voice === "strings") {
        // Warm ensemble bow texture (detuned saw-harmonic stack filtered smoothly)
        const v1 = sinAt(p1) + 0.48 * sinAt(p1 * 2) + 0.26 * sinAt(p1 * 3) + 0.12 * sinAt(p1 * 4);
        const v2 = sinAt(p2) + 0.42 * sinAt(p2 * 2) + 0.2 * sinAt(p2 * 3);
        const v3 = sinAt(p3) + 0.35 * sinAt(p3 * 2);
        sample = (v1 * 0.42 + v2 * 0.32 + v3 * 0.26) * 0.72;
      } else if (voice === "pad") {
        sample =
          0.46 * sinAt(p1) +
          0.32 * sinAt(p2) +
          0.22 * sinAt(p3) +
          0.18 * sinAt(p1 * 2) * (0.4 + 0.6 * strike);
      } else if (voice === "ukulele") {
        sample =
          (0.62 * sinAt(p1) +
            0.34 * sinAt(p1 * 2) * (0.3 + 0.7 * strike) +
            0.22 * sinAt(p1 * 3) * strike +
            0.12 * sinAt(p1 * 4) * strike) +
          0.08 * noise() * strike;
      } else {
        // rhodes / keys: tine FM attack + warm bell body
        const fm = 0.68 * strike * sinAt(p1 * 2) * (TABLE_SIZE / (2 * Math.PI));
        sample =
          0.66 * sinAt(p1 + fm) +
          0.28 * sinAt(p2) +
          0.24 * sinAt(p1 * 2) * (0.25 + 0.75 * strike) +
          0.09 * strike * sinAt(p1 * 5);
      }
      filt += (sample - filt) * cut;
      const atk = i < atkN ? i / atkN : 1;
      const rel = i > n - relN ? (n - i) / relN : 1;
      const env = decay * atk * rel * gain;
      const out =
        (voice === "pad" || voice === "strings" || voice === "supersaw"
          ? filt
          : sample * 0.72 + filt * 0.28) * env;
      harL[pos + i] += out * gL;
      harR[pos + i] += out * gR;
      strike *= strikeMul;
      decay *= decayMul;
    }
  }

  function addLead(
    startBeat: number,
    lengthBeats: number,
    midi: number,
    voice: LeadVoice | "lead",
    gain: number,
    pan: number,
  ) {
    const pos = Math.round(startBeat * beat * sr);
    if (pos < 0 || pos >= totalSamples) return;
    const n = Math.min(totalSamples - pos, Math.round(lengthBeats * beat * sr));
    if (n <= 4) return;
    const invSr = 1 / sr;
    const f = hz(midi);
    const baseStep = (f * TABLE_SIZE) * invSr;
    const vibStep = (5.4 * TABLE_SIZE) * invSr;
    let ph = 0,
      ph2 = 0,
      vibPh = 0,
      filt = 0,
      modEnv = 1,
      ampEnv = 1;
    const atkSec =
      voice === "pad"
        ? 0.14
        : voice === "brass"
          ? 0.048
          : voice === "lead"
            ? 0.012
            : 0.003;
    const atkN = Math.max(1, Math.round(atkSec * sr));
    const relN = Math.max(1, Math.round(0.038 * sr));
    const modMul = Math.exp(
      -(voice === "pluck"
        ? 14
        : voice === "marimba"
          ? 18
          : voice === "glass"
            ? 5.5
            : voice === "keys"
              ? 16
              : 4.2) * invSr,
    );
    const ampMul = Math.exp(
      -(voice === "marimba"
        ? 6.2
        : voice === "pluck"
          ? 4.6
          : voice === "keys"
            ? 3.1
            : voice === "pad"
              ? 0.7
              : 1.8) * invSr,
    );
    const [gL, gR] = panGains(pan);
    const arcade = style === 1 || style === 6 || style === 14;
    const airy = style === 4 || style === 17;
    const lpCut =
      voice === "chip"
        ? 0.42
        : voice === "brass"
          ? 0.48
          : voice === "pad"
            ? 0.28
            : 0.68;
    for (let i = 0; i < n; i++) {
      vibPh += vibStep;
      const vib =
        voice === "brass" || voice === "reed" || voice === "lead"
          ? 1 + 0.0028 * sinAt(vibPh) * (1 - modEnv)
          : 1;
      const st = baseStep * vib;
      ph += st;
      ph2 += st * 0.9965;
      let sample = 0;
      switch (voice) {
        case "glass": {
          const fm = 1.15 * modEnv * sinAt(ph * 3) * (TABLE_SIZE / (2 * Math.PI));
          sample =
            0.72 * sinAt(ph + fm) +
            0.24 * sinAt(ph * 2) * modEnv +
            0.12 * sinAt(ph * 4) * modEnv;
          break;
        }
        case "pluck": {
          sample =
            0.66 * sinAt(ph) +
            0.34 * sinAt(ph * 2) * modEnv +
            0.22 * sinAt(ph * 3) * modEnv +
            0.14 * sinAt(ph * 4) * modEnv * modEnv;
          break;
        }
        case "reed": {
          const fm = 0.58 * sinAt(ph * 2) * (TABLE_SIZE / (2 * Math.PI));
          sample =
            0.65 * sinAt(ph + fm) +
            0.28 * sinAt(ph * 2) * (0.35 + 0.65 * modEnv) +
            0.18 * sinAt(ph * 3) * modEnv;
          break;
        }
        case "keys": {
          const fm = 0.72 * modEnv * sinAt(ph * 2) * (TABLE_SIZE / (2 * Math.PI));
          sample =
            0.68 * sinAt(ph + fm) +
            0.26 * sinAt(ph2) +
            0.22 * sinAt(ph * 2) * modEnv +
            0.08 * modEnv * sinAt(ph * 5);
          break;
        }
        case "marimba": {
          sample =
            0.72 * sinAt(ph) +
            0.48 * sinAt(ph * 4) * modEnv +
            0.14 * sinAt(ph * 7) * modEnv * modEnv +
            0.09 * noise() * modEnv * modEnv;
          break;
        }
        case "chip": {
          // Warmed musical pulse + subtle harmonic sparkle (no ear-piercing aliasing)
          sample =
            0.62 * sinAt(ph) +
            0.28 * sinAt(ph * 3) +
            0.15 * sinAt(ph * 5) * (0.4 + 0.6 * modEnv) +
            0.12 * sinAt(ph * 2) * modEnv;
          break;
        }
        case "brass": {
          const swell = Math.min(1, i / (atkN * 1.4));
          sample =
            (0.46 * sinAt(ph) +
              0.42 * sinAt(ph2) +
              0.32 * sinAt(ph * 2) * (0.4 + 0.6 * swell) +
              0.2 * sinAt(ph * 3) * swell +
              0.11 * sinAt(ph * 4) * swell) *
            0.82;
          break;
        }
        case "pad": {
          sample =
            0.52 * sinAt(ph) +
            0.48 * sinAt(ph2) +
            0.16 * sinAt(ph * 2) * (0.5 + 0.5 * modEnv);
          break;
        }
        case "lead": {
          const fm =
            style === 2
              ? 1.1 * modEnv * sinAt(ph * 1.5) * (TABLE_SIZE / (2 * Math.PI))
              : 0;
          const overtone =
            0.28 * sinAt(ph * (instrument + 2)) * (airy ? 0.65 : modEnv);
          sample =
            0.68 * sinAt(ph + fm) +
            overtone +
            (arcade ? 0.24 * sinAt(ph * 3) + 0.12 * sinAt(ph * 5) : 0.18 * sinAt(ph2));
          break;
        }
      }
      filt += (sample - filt) * lpCut;
      const atk = i < atkN ? i / atkN : 1;
      const rel = i > n - relN ? (n - i) / relN : 1;
      const env = ampEnv * atk * rel * gain;
      const out = (voice === "chip" || voice === "brass" || voice === "pad" ? filt : sample * 0.78 + filt * 0.22) * env;
      melL[pos + i] += out * gL;
      melR[pos + i] += out * gR;
      modEnv *= modMul;
      ampEnv *= ampMul;
    }
  }

  const activeChords = isBreakdown ? spec.altChords : spec.chords;
  const baseMotif =
    vNum === 1 || vNum === 3 || isCelebration ? spec.altMotif : spec.motif;
  const bassSteps = pulse(spec.bass);
  const kickSteps = pulse(spec.kick);

  for (let bar = 0; bar < bars; bar++) {
    signal?.throwIfAborted();
    const phrase = Math.floor(bar / 4);
    const turn = bar % 4;
    const isLastBar = bar === bars - 1;
    const chordSrc = phrase === 1 && !isBreakdown ? spec.altChords : activeChords;
    const chord = isLastBar ? 0 : +chordSrc[(turn + (vNum === 3 && phrase === 1 ? 1 : 0)) % 4];

    // Comedic jazz stop-time pause on Scene 14 bars 3 & 7
    const comedicStop = id === 14 && (bar === 3 || bar === 7);
    // Festival buildup (bars 0-1) -> massive drop (bar 2+) on Scene 10
    const festivalBuildup = id === 10 && vNum === 0 && bar < 2;
    const dropSilence = id === 10 && vNum === 0 && bar === 1;

    const rise = isLastBar
      ? isOutro
        ? 0.7
        : 0.68
      : festivalBuildup
        ? 0.65 + 0.18 * bar
        : id === 15
          ? 0.56 + 0.038 * bar
          : id === 5 && !isCelebration && !isSuspense && bar < 2
            ? 0.58
            : isChill
              ? 0.68
              : isBreakdown && bar < 2
                ? 0.62
                : 1;
    const e = spec.energy * rise;
    const at = (step: number) =>
      bar * 4 + step / 4 + (step % 2 ? spec.swing : 0);

    const top = degree(chord);
    const low = top - (top > 54 ? 24 : 12);

    // 1. HARMONY LAYER (Supersaws / Pads / Orchestral Strings / Rhodes / Ukulele / Piano)
    const chordIntervals =
      vNum === 1 || vNum === 3 || isCelebration
        ? [0, 2, 4, 6, 8]
        : isBreakdown || isChill
          ? [0, 4, 6, 8]
          : [0, 2, 4, 6];

    if (
      spec.supersaw ||
      spec.harmonyVoice === "pad" ||
      spec.harmonyVoice === "strings" ||
      isSuspense ||
      isOutro ||
      phrase === 1
    ) {
      const hVoice: HarmonyVoice | "supersaw" =
        isSuspense || isOutro || spec.harmonyVoice === "strings"
          ? "strings"
          : spec.supersaw && !isChill
            ? "supersaw"
            : "pad";
      const hGain =
        (isSuspense
          ? 0.088
          : isOutro
            ? 0.078
            : hVoice === "supersaw"
              ? 0.068
              : spec.harmonyVoice === "pad" || spec.harmonyVoice === "strings"
                ? 0.07
                : 0.038) *
        (0.75 + 0.25 * e);
      const chordLen = dropSilence ? 2.8 : 3.65 + hold * 0.35;
      chordIntervals.forEach((degOff, j) => {
        const pan = ((j / Math.max(1, chordIntervals.length - 1)) - 0.5) * 1.1;
        addHarmony(
          at(0) + 0.03 * j,
          chordLen,
          degree(chord + degOff) + (j === 0 ? 0 : 12),
          hVoice,
          hGain * (j >= 3 ? 0.62 : 1),
          pan,
        );
      });
    }

    if (
      spec.harmonyVoice === "rhodes" ||
      spec.harmonyVoice === "keys" ||
      spec.harmonyVoice === "ukulele" ||
      id === 18 ||
      id === 12 ||
      isSignature
    ) {
      const stabVoice: HarmonyVoice =
        spec.harmonyVoice === "ukulele"
          ? "ukulele"
          : spec.harmonyVoice === "keys"
            ? "keys"
            : "rhodes";
      const stabs = comedicStop
        ? [0, 11]
        : id === 14
          ? [3, 9, 14]
          : id === 6
            ? [0, 3, 6, 10, 14]
            : id === 8
              ? [2, 6, 10, 14]
              : isChill
                ? [0, 8]
                : [2, 7, 10, 14];
      for (const k of stabs) {
        if (k === 14 && turn === 3 && !comedicStop) continue;
        if (dropSilence && k >= 12) continue;
        const voicing = isLift ? [2, 4, 6, 8] : [2, 4, 6];
        voicing.forEach((degOff, j) => {
          const pan = (j - 1) * 0.26;
          addHarmony(
            at(k) + j * 0.008,
            stabVoice === "ukulele" ? 0.42 : id === 6 ? 0.52 : 0.44,
            degree(chord + degOff) + (j === 0 ? 12 : 0),
            stabVoice,
            (0.044 + 0.036 * e) * (1 + noise() * 0.08),
            pan,
          );
        });
      }
    }

    // 2. BASS LAYER (Rhythm Stem)
    const bassActive = (!isOutro || bar % 2 === 0) && !festivalBuildup;
    if (bassActive) {
      const steps =
        isSuspense
          ? [0, 8]
          : isOutro
            ? [0]
            : comedicStop
              ? [0, 12, 14]
              : vNum === 3
                ? [...bassSteps, ...(bassSteps.includes(14) ? [] : [14])].sort(
                    (a, b) => a - b,
                  )
                : bassSteps;
      for (let j = 0; j < steps.length; j++) {
        const k = steps[j];
        if (isLastBar && j > 0 && !isOutro) continue;
        const octaveJump =
          spec.bassVoice === "funk" && j > 0 && (j + bar) % 3 === 1
            ? 12
            : spec.bassVoice === "upright" && j > 0
              ? [0, 3, 5, 7][j % 4]
              : j === steps.length - 1 && turn % 2 === 1
                ? 7
                : 0;
        const nextK = steps[j + 1] ?? 16;
        const lenBeats =
          isLastBar || isOutro || isSuspense
            ? 3.4
            : Math.min(nextK - k, spec.bassVoice === "sub" ? 6 : 3.2) * 0.23;
        addBass(
          at(k),
          lenBeats,
          low + octaveJump,
          spec.bassVoice,
          (isOutro ? 0.14 : isSuspense ? 0.18 : 0.175 + e * 0.085) *
            (j === 0 ? 1 : 0.84),
        );
      }
    }

    // 3. DRUMS & PERCUSSION LAYER (Rhythm Stem)
    const drumsEnabled =
      !isOutro &&
      !(isBreakdown && bar < 2) &&
      !(isLastBar && !isLift) &&
      !(id === 1 && bar === 0 && vNum === 0);

    if (drumsEnabled) {
      if (festivalBuildup) {
        // Rising festival buildup: 8th-note snare build in bar 0 -> 16th-note roll in bar 1 -> beat 4 silence
        const rollSteps = bar === 0 ? [0, 4, 8, 10, 12, 14] : [0, 2, 4, 6, 8, 9, 10, 11];
        for (const k of rollSteps) {
          addDrum("snare", at(k), 0.075 + (bar * 16 + k) * 0.0042, (k % 2 ? 0.14 : -0.14));
        }
        if (bar === 0) addDrum("kick", at(0), 0.2, 0);
      } else if (isSuspense) {
        // Deep orchestral timpani pulse + tense quiet snare tick
        addDrum("kick", at(0), 0.22, 0);
        if (bar % 2 === 1) addDrum("kick", at(10), 0.14, 0);
        if (turn === 3) {
          for (let k = 12; k < 16; k++)
            addDrum("snare", at(k), 0.045 + (k - 12) * 0.018, 0.05);
        }
      } else {
        // Kicks
        const barKicks = comedicStop ? [0] : kickSteps;
        for (const k of barKicks) {
          if (phrase === 1 && k === 12 && !isLift) continue;
          addDrum(
            "kick",
            at(k),
            (0.2 + 0.14 * e) * (k === 0 ? 1 : 0.85) * (isChill ? 0.72 : 1),
            0,
          );
        }
        // Snares / Claps / Rimshots
        const backbeats = comedicStop
          ? [12]
          : spec.feel === "half"
            ? [8]
            : spec.kit === "tropical"
              ? [0, 3, 6, 10, 12]
              : [4, 12];
        for (const k of backbeats) {
          if (spec.kit === "tropical") {
            addDrum("rim", at(k), (k === 6 || k === 12 ? 0.12 : 0.08) + 0.04 * e, -0.18);
          } else {
            addDrum(
              "snare",
              at(k),
              (0.11 + 0.08 * e) * (isChill ? 0.65 : 1),
              0.04,
            );
            if (
              !isChill &&
              (spec.kit === "house" ||
                spec.kit === "funk" ||
                spec.kit === "orchestral" ||
                isCelebration)
            ) {
              addDrum("clap", at(k) + 0.015, 0.08 + 0.05 * e, -0.22);
              addDrum("clap", at(k) + 0.025, 0.065 + 0.04 * e, 0.24);
            }
          }
        }
        // Hi-Hats, Jazz Ride & Shakers
        for (let k = 0; k < 16; k++) {
          if (comedicStop && k >= 6 && k <= 10) continue;
          const offbeat = k % 4 === 2;
          const eighth = k % 2 === 0;
          const sixteenth =
            spec.feel === "double" ||
            (e > 0.75 && (phrase >= 1 || isLift) && k % 2 === 1);
          if (spec.kit === "jazz") {
            if (k === 0 || k === 4 || k === 7 || k === 8 || k === 12 || k === 15) {
              addDrum(
                "ride",
                at(k),
                (0.055 + 0.03 * e) * (k % 4 === 0 ? 1 : 0.76),
                0.28,
              );
            }
            if (k === 4 || k === 12) addDrum("hat", at(k), 0.042, -0.25);
          } else if (spec.kit === "tropical") {
            if (eighth || k % 4 === 3) {
              addDrum(
                "shaker",
                at(k),
                (0.042 + 0.032 * e) * (offbeat ? 1 : 0.65) * (1 + noise() * 0.14),
                k % 4 === 2 ? 0.3 : -0.24,
              );
            }
          } else if (offbeat) {
            addDrum(
              e > 0.78 && !isChill && k === 14 ? "openHat" : "hat",
              at(k),
              (0.048 + 0.036 * e) * (isChill ? 0.6 : 1),
              0.26,
            );
          } else if ((eighth && e > 0.52) || sixteenth) {
            addDrum(
              "hat",
              at(k),
              (0.024 + 0.022 * e) * (1 + noise() * 0.15) * (isChill ? 0.5 : 1),
              k % 2 ? -0.22 : 0.18,
            );
          }
        }
        // Phrase turnaround fills
        if (!isChill && (turn === 3 || (isBreakdown && bar === 1))) {
          const fillStart = vNum === 3 || spec.feel === "double" ? 10 : 12;
          for (let k = fillStart; k < 16; k++) {
            addDrum(
              k % 2 === 0 ? "snare" : "rim",
              at(k),
              0.048 + (k - fillStart) * 0.016,
              (k - 13) * 0.15,
            );
          }
        }
      }
    }

    // 4. LEAD & COUNTER-MELODY LAYER (Melody Stem)
    if (isSignature) {
      const mBar = userMelody[bar % userMelody.length];
      const nextBar = userMelody[(bar + 1) % userMelody.length];
      addLead(at(0), 1.35 + hold * 0.6, mBar + 12, "lead", 0.175, -0.1);
      addLead(at(8), 1.35, degree(chord + 2) + 12, "glass", 0.115, 0.34);
      if (density > 0.12)
        addLead(at(6), 0.52, mBar, "keys", 0.095, -0.32);
      if (variation > 0.14 || isLift)
        addLead(at(12), 0.5, nextBar + 12, "pluck", 0.088, 0.22);
      if (vNum >= 1 && vNum !== 4)
        addLead(at(4), 0.45, degree(chord + 4) + 12, "glass", 0.072, -0.38);
    } else if (isLastBar && !isOutro) {
      addLead(at(0), 3.4, degree(0) + 12, spec.voice, 0.16, 0);
      addLead(at(0.5), 3.0, degree(4) + 12, spec.counter, 0.09, 0.32);
    } else {
      const activeHooks =
        vNum === 1 || vNum === 3 || isCelebration || phrase === 1
          ? (spec.altHooks ?? spec.hooks)
          : spec.hooks;
      const hasHooks = !!activeHooks;
      const barMotif = activeHooks
        ? activeHooks[turn]
        : phrase === 1
          ? spec.altMotif
          : baseMotif;
      const steps = Array.from(barMotif, (ch, idx) => (ch === "." ? -1 : idx)).filter(
        (idx) => idx >= 0,
      );
      const leadPan = id === 12 ? -0.38 : -0.1;
      for (let j = 0; j < steps.length; j++) {
        const k = steps[j];
        if (comedicStop && k >= 6 && k <= 10) continue;
        if (dropSilence && k >= 12) continue;
        if (!hasHooks && turn === 3 && k > 10 && !isOutro) continue;
        if (!hasHooks && turn === 1 && j % 3 === 1 && !isLift && !isOutro) continue;
        if (isChill && j % 2 === 1 && !isOutro) continue;
        const deg = +barMotif[k] - 1;
        const answer = !hasHooks && (turn === 1 || turn === 3);
        const pitch =
          degree(
            (answer ? 7 - deg : deg) +
              (!hasHooks && phrase === 1 && !isOutro ? 2 : 0) +
              (!hasHooks && turn === 2 && !isOutro ? chord : 0),
          ) + 12;
        const nextStep = steps[j + 1] ?? 16;
        const lenBeats = Math.min(
          spec.voice === "pad" || isOutro ? 2.6 : 1.55,
          Math.max(0.24, (nextStep - k) * 0.235),
        );
        const vel =
          (isOutro ? 0.11 : isSuspense ? 0.085 : 0.125 + e * 0.045) *
          (j === 0 ? 1 : 0.88) *
          (1 + noise() * 0.06);
        addLead(at(k), lenBeats, pitch, spec.voice, vel, leadPan);
        // Peak octave shimmer on high-energy variants, supersaw scenes, or Scene 18 finale
        if (
          (vNum === 3 ||
            isCelebration ||
            (id === 18 && !isOutro && phrase >= 1)) &&
          j % 2 === 0
        ) {
          addLead(at(k), lenBeats * 0.85, pitch + 12, "glass", vel * 0.36, 0.35);
        }
      }

      // Fast 32nd-note arcade triad arpeggios for chiptune scenes (Scenes 7 & 16)
      if (spec.kit === "arcade" && !isChill && !isLastBar) {
        const arpTriad = [0, 2, 4, 7];
        for (let k = 0; k < 16; k += 2) {
          const deg = chord + arpTriad[(k / 2 + bar) % arpTriad.length];
          addLead(
            at(k),
            0.18,
            degree(deg) + 24,
            "chip",
            0.042 + 0.018 * e,
            k % 4 === 0 ? -0.38 : 0.38,
          );
        }
      }

      // Supporting stereo counter-melody (always on Scene 12 duet, Scene 18, and Lift/Peak/Breakdown variants)
      const useCounter =
        id === 12 ||
        id === 18 ||
        isCelebration ||
        isLift ||
        isBreakdown ||
        phrase >= 1;
      if (useCounter && !isSuspense) {
        const cSteps = Array.from(spec.counterMotif, (ch, idx) =>
          ch === "." ? -1 : idx,
        ).filter((idx) => idx >= 0);
        const cPan = id === 12 ? 0.42 : 0.36;
        for (let j = 0; j < cSteps.length; j++) {
          const k = cSteps[j];
          if (comedicStop && k >= 6 && k <= 10) continue;
          if (isChill && j % 2 === 1) continue;
          const deg = +spec.counterMotif[k] - 1;
          const pitch = degree(deg + (phrase === 1 ? 1 : 0)) + 12;
          addLead(
            at(k),
            0.55,
            pitch,
            spec.counter,
            (0.062 + 0.028 * e) * (id === 12 ? 1.25 : 1),
            cPan,
          );
        }
      }

      // Subtle personal signature quote at phrase turnarounds
      if (turn === 3 && !isSuspense && !comedicStop) {
        addLead(
          at(11),
          1.1,
          userMelody[bar % userMelody.length] + 12,
          "glass",
          0.092,
          0.24,
        );
      }
    }

    if (typeof window !== "undefined")
      await new Promise<void>((r) => setTimeout(r, 0));
  }

  // Stem-specific stereo FX & mastering headroom
  addStereoFX(rhyL, rhyR, sr, beat, spec.energy, 0.06, 0, 0);
  addStereoFX(
    harL,
    harR,
    sr,
    beat,
    spec.energy,
    isOutro || isSuspense ? 0.26 : 0.16,
    0.08,
    isSuspense || isOutro ? 0 : 0.14,
  );
  addStereoFX(
    melL,
    melR,
    sr,
    beat,
    spec.energy,
    isOutro ? 0.24 : 0.14,
    isOutro ? 0.22 : 0.15,
    isSuspense || isOutro ? 0 : 0.07,
  );

  // Gentle saturation & anti-clipping fade-out on each stem
  const fadeLen = Math.max(1, Math.round(sr * 0.06));
  const fadeStart = totalSamples - fadeLen;
  for (const [l, r] of [
    [rhyL, rhyR],
    [harL, harR],
    [melL, melR],
  ] as StereoPair[]) {
    for (let i = 0; i < totalSamples; i++) {
      const endFade = i > fadeStart ? (totalSamples - i) / fadeLen : 1;
      l[i] = sat(l[i] * 1.32) * 0.84 * endFade;
      r[i] = sat(r[i] * 1.32) * 0.84 * endFade;
    }
  }

  return {
    rhythm: [rhyL, rhyR],
    harmony: [harL, harR],
    melody: [melL, melR],
    sampleRate: sr,
    duration: totalSamples / sr,
  };
}

export function mixStems(
  stems: Stems,
  gains: { rhythm?: number; harmony?: number; melody?: number } = {},
): StereoPair {
  const gR = gains.rhythm ?? 1,
    gH = gains.harmony ?? 1,
    gM = gains.melody ?? 1;
  const n = stems.rhythm[0].length;
  const left = new Float32Array(n),
    right = new Float32Array(n);
  const rL = stems.rhythm[0],
    rR = stems.rhythm[1],
    hL = stems.harmony[0],
    hR = stems.harmony[1],
    mL = stems.melody[0],
    mR = stems.melody[1];
  for (let i = 0; i < n; i++) {
    left[i] = sat((rL[i] * gR + hL[i] * gH + mL[i] * gM) * 1.15) * 0.84;
    right[i] = sat((rR[i] * gR + hR[i] * gH + mR[i] * gM) * 1.15) * 0.84;
  }
  return [left, right];
}

export async function renderStereo(
  d: Recap,
  id = 19,
  options: RenderOptions = {},
): Promise<StereoPair> {
  const stems = await renderStems(d, id, options);
  return mixStems(stems);
}

export async function renderSong(
  d: Recap,
  id = 19,
  signal?: AbortSignal,
  variant: VariantMode = 0,
): Promise<Float32Array> {
  const [left, right] = await renderStereo(d, id, {
    bars: 12,
    variant,
    sampleRate: rate,
    signal,
  });
  const mono = new Float32Array(left.length);
  for (let i = 0; i < left.length; i++) {
    mono[i] = (left[i] + right[i]) * 0.5;
  }
  return mono;
}

let cachedMono: { d: Recap; result: Promise<Float32Array> } | undefined;
export function music(d: Recap) {
  if (cachedMono?.d !== d) cachedMono = { d, result: renderSong(d) };
  return cachedMono.result;
}

let cachedStereo: { d: Recap; result: Promise<StereoPair> } | undefined;
export function musicStereo(d: Recap) {
  if (cachedStereo?.d !== d)
    cachedStereo = { d, result: renderStereo(d, 19, { bars: 12 }) };
  return cachedStereo.result;
}

export function musicSource(ctx: AudioContext, pcm: Float32Array) {
  const buffer = ctx.createBuffer(1, pcm.length, rate);
  buffer.getChannelData(0).set(pcm);
  const node = ctx.createBufferSource();
  node.buffer = buffer;
  node.loop = true;
  return node;
}

export function musicSourceStereo(
  ctx: AudioContext,
  stereo: StereoPair,
  sampleRate = rate,
) {
  const buffer = ctx.createBuffer(2, stereo[0].length, sampleRate);
  buffer.getChannelData(0).set(stereo[0]);
  buffer.getChannelData(1).set(stereo[1]);
  const node = ctx.createBufferSource();
  node.buffer = buffer;
  node.loop = true;
  return node;
}

export function wav(pcm: Float32Array | StereoPair, sampleRate = rate) {
  const isStereo = Array.isArray(pcm);
  const channels = isStereo ? 2 : 1;
  const frames = isStereo ? pcm[0].length : pcm.length;
  const dataBytes = frames * channels * 2;
  const bytes = new ArrayBuffer(44 + dataBytes),
    v = new DataView(bytes);
  function label(pos: number, s: string) {
    for (let i = 0; i < s.length; i++) v.setUint8(pos + i, s.charCodeAt(i));
  }
  label(0, "RIFF");
  v.setUint32(4, 36 + dataBytes, true);
  label(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * channels * 2, true);
  v.setUint16(32, channels * 2, true);
  v.setUint16(34, 16, true);
  label(36, "data");
  v.setUint32(40, dataBytes, true);
  if (isStereo) {
    const [L, R] = pcm;
    for (let i = 0; i < frames; i++) {
      const off = 44 + i * 4;
      v.setInt16(off, Math.round(Math.min(1, Math.max(-1, L[i])) * 32767), true);
      v.setInt16(
        off + 2,
        Math.round(Math.min(1, Math.max(-1, R[i])) * 32767),
        true,
      );
    }
  } else {
    for (let i = 0; i < frames; i++) {
      v.setInt16(
        44 + i * 2,
        Math.round(Math.min(1, Math.max(-1, pcm[i])) * 32767),
        true,
      );
    }
  }
  return new Blob([bytes], { type: "audio/wav" });
}

async function loadCuratedStereo(
  id: number,
  style: number,
  sampleRate: number,
  signal?: AbortSignal,
): Promise<StereoPair | null> {
  if (typeof window === "undefined" || typeof AudioContext !== "function")
    return null;
  const curated = curatedTrackFor(id, style);
  if (!curated) return null;
  try {
    const res = await fetch(curated.file, { signal });
    if (!res.ok) return null;
    const raw = await res.arrayBuffer();
    signal?.throwIfAborted();
    const Ctor =
      typeof OfflineAudioContext === "function"
        ? OfflineAudioContext
        : AudioContext;
    const decoder =
      Ctor === OfflineAudioContext
        ? new OfflineAudioContext(2, 1, sampleRate)
        : new AudioContext({ sampleRate });
    try {
      const buf = await decoder.decodeAudioData(raw);
      signal?.throwIfAborted();
      const L = buf.getChannelData(0).slice();
      const R = (
        buf.numberOfChannels > 1 ? buf.getChannelData(1) : buf.getChannelData(0)
      ).slice();
      return [L, R];
    } finally {
      if ("close" in decoder && typeof decoder.close === "function")
        void decoder.close();
    }
  } catch (err) {
    if (signal?.aborted) throw err;
    return null;
  }
}

/** Stereo timeline stitcher shared by video exports and continuous demos. */
export async function cutMusicStereo(
  d: Recap,
  ids: number[],
  duration: number,
  signal?: AbortSignal,
  sampleRate = rate,
): Promise<StereoPair> {
  const total = Math.round(sampleRate * duration);
  const outL = new Float32Array(total),
    outR = new Float32Array(total);
  if (!ids.length) return [outL, outR];
  const width = total / ids.length,
    fade = Math.min(Math.round(sampleRate * 1.25), Math.floor(width * 0.85));
  const visits = new Map<number, number>();
  const style = score(d).style;
  let start = 0;
  while (start < ids.length) {
    signal?.throwIfAborted();
    let end = start + 1;
    const part = ids[start];
    while (end < ids.length && ids[end] === part) end++;
    const seen = visits.get(part) ?? 0;
    visits.set(part, seen + 1);
    const variant: VariantMode =
      part === 5 ? "celebration" : seen > 0 ? seen % 3 : 0;
    const studioTrack = await loadCuratedStereo(part, style, sampleRate, signal);
    const suspense =
      !studioTrack && part === 5
        ? await renderStereo(d, 5, {
            variant: "suspense",
            bars: 8,
            sampleRate,
            signal,
          })
        : null;
    const src =
      studioTrack ??
      (part === 19 && sampleRate === rate && seen === 0
        ? await musicStereo(d)
        : await renderStereo(d, part, {
            variant,
            bars: 12,
            sampleRate,
            signal,
          }));
    const a = Math.round(width * start),
      b = Math.round(width * end);
    const len = src[0].length;
    for (let i = a; i < Math.min(b + fade, total); i++) {
      const local = i / width,
        frac = local % 1;
      const inAward = ids[Math.floor(local)] === 5;
      const dip = inAward
        ? Math.min(1, Math.max(0, Math.abs(frac - 0.3) - 0.025) * 20)
        : 1;
      const env =
        dip *
        Math.min(1, (i - a) / fade, (b + fade - i) / fade, (total - i) / fade);
      const useSus = inAward && suspense && frac < 0.3;
      const buf = useSus ? suspense : src;
      const bLen = buf[0].length;
      outL[i] += buf[0][i % bLen] * env;
      outR[i] += buf[1][i % bLen] * env;
    }
    start = end;
  }
  const award = ids.indexOf(5);
  if (award >= 0) {
    const root = score(d).root + 3;
    const notes = [0, 7, 12, 16, 19];
    for (let j = 0; j < notes.length; j++) {
      const step = notes[j];
      const onset = Math.round((award + 0.36) * width + j * 0.085 * sampleRate);
      const f = hz(root + step);
      const [gL, gR] = panGains((j - 2) * 0.25);
      const len = Math.round(sampleRate * 0.54);
      for (let t = 0; t < len && t + onset < total; t++) {
        const u = t / len;
        const p = (f * 2 * Math.PI * t) / sampleRate;
        const s =
          0.078 *
          Math.min(1, u * 22) *
          (1 - u) *
          (1 - u) *
          (Math.sin(p) + 0.35 * Math.sin(2 * p) + 0.15 * Math.sin(3 * p));
        outL[t + onset] += s * gL;
        outR[t + onset] += s * gR;
      }
    }
  }
  for (let i = 0; i < total; i++) {
    outL[i] = Math.max(-0.96, Math.min(0.96, outL[i]));
    outR[i] = Math.max(-0.96, Math.min(0.96, outR[i]));
  }
  return [outL, outR];
}

/** Backwards-compatible mono offline stitcher preserving exact renderSong phase offsets. */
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
  const award = ids.indexOf(5);
  if (award >= 0) {
    const root = score(d).root;
    for (const [j, step] of [0, 7, 12, 15, 19].entries()) {
      const onset = Math.round((award + 0.38) * width + j * 0.09 * rate);
      for (let t = 0; t < rate * 0.48 && t + onset < out.length; t++) {
        const u = t / (rate * 0.48),
          p = (hz(root + step) * 2 * Math.PI * t) / rate;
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
