import { score } from "./score";
import { order } from "./chapters";
import { sceneEnergy, specFor, type VariantMode } from "./arrangements";
import { curatedTrackFor } from "./soundtrack";
import type { Recap } from "./types";

type Layer = [
  number,
  number,
  number,
  number,
  OscillatorType | "noise",
  number?,
  number?,
];

export const effects: Record<string, Layer[]> = {
  anticipate: [[0, 190, 920, 0.33, "noise", 0.061]],
  ribbon: [
    [0, 340, 2120, 0.23, "noise", 0.11, -0.42],
    [0.1, 410, 740, 0.32, "sine", 0.048, 0.5],
  ],
  page: [
    [0, 2100, 770, 0.18, "noise", 0.14],
    [0.07, 900, 2600, 0.08, "noise", 0.12],
  ],
  domino: [
    [0, 320, 145, 0.096, "triangle"],
    [0.009, 2260, 770, 0.063, "noise", 0.13],
  ],
  clock: [
    [0, 1160, 920, 0.046, "sine"],
    [0, 2600, 1850, 0.06, "noise", 0.11],
  ],
  birds: [
    [0, 1200, 2100, 0.19, "sine", 0.06, -0.55],
    [0.14, 1980, 1730, 0.14, "sine", 0.054, -0.55],
    [0.72, 1580, 2290, 0.19, "sine", 0.048, 0.55],
    [0.87, 1660, 1980, 0.12, "sine", 0.05, 0.55],
  ],
  merge: [
    [0, 440, 550, 0.16, "sine", 0.092, -0.35],
    [0.13, 550, 660, 0.3, "triangle", 0.092, 0.35],
  ],
  stamp: [
    [0, 1020, 230, 0.13, "noise", 0.24],
    [0, 190, 85, 0.28, "triangle", 0.18],
  ],
  gavel: [
    [0, 590, 370, 0.08, "noise", 0.19],
    [0, 635, 447, 0.22, "triangle", 0.12],
    [0.08, 400, 140, 0.24, "sine", 0.088],
  ],
  envelope: [
    [0, 1680, 5500, 0.18, "noise", 0.17, -0.3],
    [0.08, 630, 340, 0.19, "noise", 0.15, 0.5],
  ],
  drum: [
    [0, 4100, 780, 0.16, "noise", 0.15],
    [0, 185, 125, 0.16, "triangle", 0.084],
  ],
  trophy: [
    [0, 340, 59, 0.72, "sine", 0.21],
    [0, 937, 924, 0.58, "sine", 0.059],
    [0.01, 2700, 1150, 0.091, "noise", 0.18],
  ],
  sticker: [
    [0, 1300, 3220, 0.09, "noise", 0.11],
    [0.065, 530, 125, 0.17, "triangle", 0.13],
  ],
  vinyl: [
    [0, 310, 70, 0.46, "triangle", 0.073],
    [0, 4600, 1380, 0.4, "noise", 0.086],
    [0.33, 2120, 1200, 0.059, "noise", 0.12],
  ],
  stop: [
    [0, 190, 59, 0.31, "triangle", 0.138],
    [0, 1000, 120, 0.19, "noise", 0.21],
  ],
  startup: [
    [0, 220, 220, 0.4, "triangle"],
    [0.09, 330, 330, 0.5, "sine"],
    [0.18, 440, 660, 0.5, "sine"],
    [0.27, 880, 880, 0.4, "sine"],
  ],
  key0: [
    [0, 2300, 600, 0.034, "noise"],
    [0, 180, 132, 0.07, "triangle"],
  ],
  key1: [
    [0, 1500, 780, 0.044, "noise"],
    [0.012, 275, 130, 0.04, "sine"],
  ],
  key2: [
    [0, 3000, 1550, 0.019, "noise"],
    [0.01, 320, 155, 0.06, "triangle"],
  ],
  down: [[0, 310, 140, 0.052, "sine"]],
  up: [[0, 420, 535, 0.05, "triangle", 0.04]],
  submit: [
    [0, 330, 495, 0.09, "triangle"],
    [0.075, 660, 660, 0.19, "sine"],
  ],
  processing: [
    [0, 180, 210, 0.13, "sine"],
    [0.15, 240, 290, 0.13, "sine"],
    [0.3, 360, 420, 0.15, "sine"],
  ],
  ready: [
    [0, 523, 523, 0.25, "sine"],
    [0.065, 784, 784, 0.31, "sine"],
  ],
  forward: [
    [0, 410, 4200, 0.18, "noise", 0.09, 0.6],
    [0, 170, 370, 0.17, "sine", 0.04],
  ],
  backward: [
    [0, 3600, 260, 0.22, "noise", 0.09, -0.6],
    [0, 300, 140, 0.19, "sine", 0.04],
  ],
  tick: [[0, 1120, 830, 0.043, "triangle", 0.036]],
  impact: [
    [0, 245, 52, 0.42, "sine", 0.19],
    [0, 540, 113, 0.11, "noise"],
  ],
  block: [
    [0, 460, 320, 0.14, "triangle"],
    [0, 1200, 490, 0.06, "noise"],
  ],
  streak: [
    [0, 247, 494, 0.3, "triangle"],
    [0.12, 494, 988, 0.3, "triangle"],
    [0.24, 988, 988, 0.45, "sine"],
  ],
  achievement: [
    [0, 523, 523, 0.25, "sine"],
    [0.07, 659, 659, 0.31, "sine"],
    [0.15, 784, 784, 0.42, "sine"],
    [0.22, 1046, 1046, 0.55, "sine"],
  ],
  collect: [
    [0, 880, 1320, 0.12, "triangle"],
    [0.06, 1760, 1760, 0.16, "sine"],
  ],
  repo: [
    [0, 128, 256, 0.35, "triangle"],
    [0.06, 384, 384, 0.47, "sine"],
    [0.21, 512, 512, 0.2, "sine"],
  ],
  star: [
    [0, 1244, 1244, 0.23, "sine", 0.065, -0.6],
    [0.08, 1865, 1865, 0.33, "sine", 0.05, 0.6],
    [0.16, 2488, 2488, 0.24, "sine", 0.03],
  ],
  branch: [
    [0, 220, 330, 0.16, "sine", 0.1, -0.7],
    [0.09, 440, 330, 0.16, "sine", 0.1, 0.7],
    [0.17, 660, 660, 0.23, "sine"],
  ],
  scratch: [
    [0, 640, 110, 0.21, "sawtooth", 0.034],
    [0, 2600, 230, 0.18, "noise", 0.13],
    [0.16, 150, 1300, 0.125, "noise"],
  ],
  glitch: [
    [0, 281, 110, 0.061, "square", 0.034],
    [0.053, 112, 731, 0.04, "noise"],
    [0.11, 760, 180, 0.042, "square", 0.025],
  ],
  buildup: [
    [0, 110, 440, 0.85, "triangle", 0.11],
    [0.13, 220, 880, 0.82, "sine", 0.09],
    [0.21, 430, 6100, 0.72, "noise", 0.11],
  ],
  bass: [
    [0, 133, 45, 0.75, "sine", 0.23],
    [0.012, 230, 91, 0.4, "triangle", 0.09],
  ],
  pack: [
    [0, 1400, 5700, 0.12, "noise", 0.18, -0.5],
    [0.065, 4000, 700, 0.31, "noise", 0.18, 0.5],
    [0.1, 135, 69, 0.25, "sine", 0.18],
  ],
  shimmer: [
    [0, 1760, 1760, 0.5, "sine", 0.053, -0.8],
    [0.05, 2217, 2217, 0.5, "sine", 0.041],
    [0.12, 2637, 2637, 0.5, "sine", 0.035, 0.8],
  ],
  flip: [
    [0, 230, 3000, 0.09, "noise", 0.16, -0.5],
    [0.072, 3100, 250, 0.12, "noise", 0.14, 0.5],
  ],
  shutter: [
    [0, 3100, 520, 0.055, "noise", 0.21],
    [0.09, 2000, 240, 0.07, "noise", 0.17],
    [0.09, 330, 160, 0.06, "triangle"],
  ],
  download: [
    [0, 659, 659, 0.24, "sine"],
    [0.082, 988, 988, 0.32, "sine"],
    [0.19, 1318, 1318, 0.31, "triangle", 0.051],
  ],
  victory: [
    [0, 392, 392, 0.27, "triangle"],
    [0.09, 494, 494, 0.3, "triangle"],
    [0.18, 587, 587, 0.35, "triangle"],
    [0.26, 784, 784, 0.72, "sine"],
  ],
};

// Stable scene ID -> primary entry SFX cue (index 8 = Touch grass, index 14 = Famous last words).
export const sceneCues: readonly string[] = [
  "",
  "key1",
  "block",
  "tick",
  "ribbon",
  "repo",
  "page",
  "domino",
  "birds",
  "clock",
  "tick",
  "block",
  "branch",
  "star",
  "scratch",
  "forward",
  "sticker",
  "buildup",
  "bass",
  "vinyl",
];

const defaults = {
  on: false,
  fx: true,
  music: true,
  volume: 0.58,
  fxLevel: 0.85,
  musicLevel: 0.82,
  available: true,
  playing: false,
};
let state = defaults;
export const snapshot = () => state;
export const server = () => defaults;
const listeners = new Set<() => void>();
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const update = (changes: Partial<typeof defaults>) => {
  state = { ...state, ...changes };
  listeners.forEach((fn) => fn());
};

interface StemBuffers {
  rhythm?: AudioBuffer;
  harmony?: AudioBuffer;
  melody?: AudioBuffer;
  track?: AudioBuffer;
  bpm: number;
  duration: number;
}
interface Deck {
  sources: AudioBufferSourceNode[];
  gains: { rhythm: GainNode; harmony: GainNode; melody: GainNode };
  out: GainNode;
  sceneId: number;
  variant: VariantMode;
  bpm: number;
  duration: number;
}

let ctx: AudioContext | undefined,
  master: GainNode | undefined,
  bed: GainNode | undefined,
  analyser: AnalyserNode | undefined;
let noise: AudioBuffer | undefined;
let profile: Recap | undefined,
  scene = 0,
  paused = false,
  manual = false,
  request = 0;
let activeDeck: Deck | undefined,
  retiringDeck: Deck | undefined;
let activeVariant: VariantMode = 0;
const visits = new Map<number, number>();

const voices = new Map<AudioScheduledSourceNode, GainNode>(),
  timers = new Set<number>();
let evolveTimer = 0;

function clearEvolution() {
  if (evolveTimer) {
    clearTimeout(evolveTimer);
    evolveTimer = 0;
  }
}

function later(ms: number, fn: () => void) {
  const id = window.setTimeout(() => {
    timers.delete(id);
    fn();
  }, ms);
  timers.add(id);
}

function cancel() {
  if (ctx && duck) {
    duck.gain.cancelScheduledValues(ctx.currentTime);
    duck.gain.setTargetAtTime(1, ctx.currentTime, 0.055);
  }
  timers.forEach((id) => clearTimeout(id));
  timers.clear();
  for (const [node, env] of voices) {
    const t = ctx!.currentTime;
    env.gain.cancelScheduledValues(t);
    env.gain.setTargetAtTime(0.0001, t, 0.005);
    node.stop(t + 0.022);
  }
  voices.clear();
}

function layer(
  [delay, from, to, duration, kind, level = 0.092, pan = 0]: Layer,
  route?: GainNode,
) {
  if (
    !master ||
    !ctx ||
    !state.on ||
    (!state.fx && route !== bed) ||
    !active() ||
    document.hidden ||
    voices.size > 24
  )
    return;
  const start = ctx.currentTime + delay,
    end = start + duration;
  const filter = ctx.createBiquadFilter(),
    env = ctx.createGain(),
    stereo = ctx.createStereoPanner();
  let node: AudioScheduledSourceNode;
  if (kind === "noise") {
    const n = ctx.createBufferSource();
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const a = noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    n.buffer = noise;
    node = n;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, end);
  } else {
    const o = ctx.createOscillator();
    o.type = kind;
    o.frequency.setValueAtTime(from, start);
    o.frequency.exponentialRampToValueAtTime(to, end);
    o.detune.value = Math.random() * 7 - 3.5;
    node = o;
    filter.frequency.value = 3700;
  }
  stereo.pan.value = pan;
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(
    level,
    start + Math.min(0.03, duration * 0.1),
  );
  env.gain.exponentialRampToValueAtTime(0.0001, end);
  node
    .connect(filter)
    .connect(env)
    .connect(stereo)
    .connect(route ?? foley ?? master);
  voices.set(node, env);
  node.onended = () => {
    voices.delete(node);
    node.disconnect();
    filter.disconnect();
    env.disconnect();
    stereo.disconnect();
  };
  node.start(start);
  node.stop(end + 0.003);
}

export function cue(key: string) {
  if (!state.on || !state.fx || !active()) return;
  const route =
    key === "birds"
      ? ambient
      : [
            "forward",
            "backward",
            "scratch",
            "vinyl",
            "buildup",
            "shimmer",
          ].includes(key)
        ? transitions
        : foley;
  effects[key]?.forEach((l) => layer(l, route));
  if (
    ["impact", "achievement", "gavel", "stop", "scratch", "buildup"].includes(
      key,
    )
  )
    duckMusic(0.24);
  if (key === "anticipate") duckMusic(0.285, 0.035);
  if (key === "pack") duckMusic(0.68, 0.11);
}

export async function victory(d: Recap) {
  if (!state.on || !state.fx || !active()) return;
  const id = scene;
  if (id !== scene || paused) return;
  const { root, melody } = score(d);
  [root, root + 7, melody[3], root + 12, root + 19].forEach((m, i) => {
    const f = 440 * 2 ** ((m - 69) / 12);
    layer([
      i * 0.11,
      f,
      f,
      0.75,
      i % 2 ? "sine" : "triangle",
      0.11,
      (i - 2) * 0.25,
    ]);
  });
}

let ambient: GainNode | undefined,
  transitions: GainNode | undefined,
  foley: GainNode | undefined,
  duck: GainNode | undefined;
let part = -1,
  awardOpen = false;

function duckMusic(seconds: number, amount = 0.28) {
  if (!ctx || !duck) return;
  const g = duck.gain,
    t = ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(amount, t, 0.018);
  g.setTargetAtTime(1, t + seconds, 0.119);
}

export async function awardCue(step: "open" | "win") {
  if (scene !== 5) return;
  awardOpen = true;
  if (step === "open" && profile && ctx && state.on && state.music) {
    // Pre-warm the triumphant celebration groove during the envelope pause.
    void bufferFor(5, profile, ctx, "celebration").catch(() => {});
  }
  if (!state.on || !active()) return;
  if (state.fx) cancel();
  if (step === "open") {
    if (state.fx) cue("envelope");
    duckMusic(1.08, 0);
  } else {
    if (state.fx) {
      cue("trophy");
      if (profile) {
        const before = profile;
        if (scene !== 5 || profile !== before || paused) return;
        const { root } = score(before);
        [0, 7, 12, 16, 19].forEach((m, i) => {
          const f = 440 * 2 ** ((root + 3 + m - 69) / 12);
          layer([i * 0.11, f, f, 1.15, "triangle", 0.13, i * 0.2 - 0.4]);
          layer([i * 0.11 + 0.03, f * 1.004, f, 1.05, "sine", 0.075, 0.4 - i * 0.2]);
        });
      }
      duckMusic(0.75, 0.38);
      later(600, () => cue("shimmer"));
    }
    // Transition from ceremony suspense into the post-reveal celebration groove.
    activeVariant = "celebration";
    if (state.music) void resume(true);
  }
}

let tone: BiquadFilterNode | undefined;
let starts = 0,
  contexts = 0,
  origin = 0,
  idleAt = 0;
let virtualStart = 0,
  virtualOffset = 0,
  tempo = 100;
let suspended = false;

const bins = new Float32Array(128);
const active = () => !paused && !suspended && !manual;

function elapsed() {
  if (activeDeck && ctx) return Math.max(0, ctx.currentTime - origin);
  return (
    virtualOffset +
    (active() && profile ? performance.now() / 1000 - virtualStart : 0)
  );
}

export function beatClock() {
  const time = elapsed(),
    pulse = (time * tempo) / 60,
    beat = Math.floor(pulse);
  let peak = 0;
  if (analyser && activeDeck && state.playing) {
    analyser.getFloatTimeDomainData(bins);
    for (let i = 0; i < bins.length; i++)
      peak = Math.max(peak, Math.abs(bins[i]));
  }
  const style = profile ? score(profile).style : 0;
  return {
    time,
    beat,
    bar: Math.floor(beat / 4),
    phase: pulse - beat,
    accent: beat % 4 === 0,
    section: part,
    part,
    offset: lastOffset,
    crossfade: fade,
    switches,
    layers: Number(!!activeDeck) + Number(!!retiringDeck),
    stems: activeDeck ? 3 : 0,
    variation: activeVariant,
    channels: 2,
    scene,
    energy: sceneEnergy(scene, style),
    playing: state.playing,
    starts,
    contexts,
    voices: voices.size,
    pending: timers.size,
    peak,
    running: ctx?.state === "running",
    duration: activeDeck?.duration ?? 0,
  };
}

function retune() {
  if (!ctx || !bed) return;
  const t = ctx.currentTime;
  const level =
    state.music && !manual
      ? state.musicLevel *
        (scene === 19
          ? 1
          : scene === 5
            ? activeVariant === "celebration"
              ? 0.78
              : 0.48
            : scene === 18
              ? 0.82
              : 0.72)
      : 0;
  const gain = bed.gain;
  gain.cancelScheduledValues(t);
  gain.setTargetAtTime(level * (t >= idleAt ? 0.42 : 1), t, 0.08);
  if (t < idleAt) gain.setTargetAtTime(level * 0.42, idleAt, 1.4);
}

// Bounded LRU cache of rendered stereo 3-stem phrases.
const cache = new Map<
  string,
  { promise: Promise<StemBuffers>; abort: AbortController }
>();
let lastOffset = 0,
  fade = 0,
  switches = 0;

function liveRate() {
  if (typeof navigator === "undefined") return 44100;
  const mem =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return mem <= 3 ? 24000 : 44100;
}

function cacheKey(id: number, variant: VariantMode) {
  return id + ":" + String(variant);
}

function makeStereoBuffer(
  context: AudioContext,
  pair: [Float32Array, Float32Array],
  sr: number,
) {
  const buf = context.createBuffer(2, pair[0].length, sr);
  buf.getChannelData(0).set(pair[0]);
  buf.getChannelData(1).set(pair[1]);
  return buf;
}

function bufferFor(
  id: number,
  d: Recap,
  context: AudioContext,
  variant: VariantMode = 0,
) {
  const s = score(d);
  const curated = curatedTrackFor(id, s.style);
  const key = curated ? `track:${curated.slug}` : cacheKey(id, variant);
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit.promise;
  }
  const abort = new AbortController();
  const sr = liveRate();
  const bars = id === 19 ? 12 : 8;
  const fallbackProcedural = () =>
    import("./music").then(async (m) => {
      const stems = await m.renderStems(d, id, {
        variant,
        bars,
        sampleRate: sr,
        signal: abort.signal,
      });
      abort.signal.throwIfAborted();
      const bpm =
        id === 19 ? s.tempo : (specFor(id, s.style, variant).bpm ?? s.tempo);
      return {
        rhythm: makeStereoBuffer(context, stems.rhythm, sr),
        harmony: makeStereoBuffer(context, stems.harmony, sr),
        melody: makeStereoBuffer(context, stems.melody, sr),
        bpm,
        duration: stems.duration,
      };
    });

  const promise: Promise<StemBuffers> =
    curated && typeof fetch === "function"
      ? fetch(curated.file, { signal: abort.signal })
          .then((res) => {
            if (!res.ok) throw new Error("audio fetch " + res.status);
            return res.arrayBuffer();
          })
          .then((raw) => {
            abort.signal.throwIfAborted();
            return context.decodeAudioData(raw);
          })
          .then((decoded) => {
            abort.signal.throwIfAborted();
            return {
              track: decoded,
              bpm: curated.bpm,
              duration: decoded.duration,
            };
          })
          .catch((err) => {
            if (abort.signal.aborted) throw err;
            return fallbackProcedural();
          })
      : fallbackProcedural();

  cache.set(key, { promise, abort });
  promise.catch(() => {
    if (cache.get(key)?.promise === promise) cache.delete(key);
  });
  const activeCurated = profile
    ? curatedTrackFor(scene, score(profile).style)
    : null;
  const activeKey = activeCurated
    ? `track:${activeCurated.slug}`
    : cacheKey(scene, activeVariant);
  while (cache.size > 3) {
    const first = [...cache.keys()].find((k) => k !== activeKey && k !== key)!;
    if (!first) break;
    cache.get(first)?.abort.abort();
    cache.delete(first);
  }
  return promise;
}

export function initialVariantFor(id: number, visitCount: number): VariantMode {
  if (id === 5) return "suspense";
  if (visitCount <= 0) return 0;
  return visitCount % 3;
}

export function nextVariantFor(id: number, current: VariantMode): VariantMode {
  if (id === 5) {
    if (current === "suspense") return "suspense";
    if (current === "celebration") return 1;
    return typeof current === "number" ? (current >= 4 ? 1 : current + 1) : 1;
  }
  if (id === 18) {
    if (current === 0) return "outro";
    if (current === "outro") return 4;
    return "outro";
  }
  if (typeof current !== "number") return 1;
  return current >= 4 ? 1 : current + 1;
}

export async function prepareMusic(id: number, d: Recap) {
  if (ctx && profile === d && state.on && state.music) {
    const seen = visits.get(id) ?? 0;
    await bufferFor(id, d, ctx, initialVariantFor(id, seen));
  }
}

function disposeDeck(deck: Deck | undefined) {
  if (!deck) return;
  for (const s of deck.sources) {
    try {
      s.onended = null;
      s.stop();
    } catch {
      /* already stopped */
    }
    s.disconnect();
  }
  deck.gains.rhythm.disconnect();
  deck.gains.harmony.disconnect();
  deck.gains.melody.disconnect();
  deck.out.disconnect();
}

function stopTransport() {
  ++request;
  clearEvolution();
  for (const item of cache.values()) item.abort.abort();
  cache.clear();
  visits.clear();
  disposeDeck(activeDeck);
  disposeDeck(retiringDeck);
  activeDeck = retiringDeck = undefined;
  part = -1;
  activeVariant = 0;
  virtualOffset = 0;
  virtualStart = performance.now() / 1000;
  if (state.playing) update({ playing: false });
}

function status() {
  const playing =
    !!activeDeck &&
    active() &&
    state.on &&
    state.music &&
    ctx?.state === "running";
  if (state.playing !== playing) update({ playing });
}

function scheduleEvolution(deck: Deck) {
  clearEvolution();
  if (!state.on || !state.music || !active() || !profile) return;
  const nextVar = nextVariantFor(deck.sceneId, deck.variant);
  if (nextVar === deck.variant) return;
  const delayMs = Math.max(4000, Math.round((deck.duration - 0.9) * 1000));
  const targetScene = deck.sceneId;
  const targetProfile = profile;
  evolveTimer = window.setTimeout(() => {
    evolveTimer = 0;
    if (
      scene !== targetScene ||
      profile !== targetProfile ||
      !state.on ||
      !state.music ||
      !active()
    )
      return;
    activeVariant = nextVar;
    void resume(true);
  }, delayMs);
}

async function resume(forceVariant = false) {
  if (
    !ctx ||
    !state.on ||
    !state.music ||
    !profile ||
    !active() ||
    !scene ||
    (!forceVariant &&
      part === scene &&
      activeDeck &&
      activeDeck.variant === activeVariant)
  )
    return;
  const ticket = ++request,
    context = ctx,
    id = scene,
    variant = activeVariant;
  try {
    const stems = await bufferFor(id, profile, context, variant);
    if (
      ticket !== request ||
      scene !== id ||
      activeVariant !== variant ||
      !active() ||
      !state.on ||
      !state.music ||
      !bed
    )
      return;

    const nextBpm = stems.bpm;
    tempo = nextBpm;
    const t = context.currentTime,
      time = elapsed(),
      beat = 60 / tempo;
    const when =
      t + (activeDeck ? Math.min(0.09, (beat - (time % beat)) % beat) : 0);

    const out = context.createGain();
    const gRhythm = context.createGain(),
      gHarmony = context.createGain(),
      gMelody = context.createGain();
    out.connect(bed);
    gRhythm.connect(out);
    gHarmony.connect(out);
    gMelody.connect(out);

    const sources: AudioBufferSourceNode[] = [];
    if (stems.track) {
      const src = context.createBufferSource();
      src.buffer = stems.track;
      src.loop = true;
      src.connect(gHarmony);
      sources.push(src);
    } else {
      const srcR = context.createBufferSource(),
        srcH = context.createBufferSource(),
        srcM = context.createBufferSource();
      srcR.buffer = stems.rhythm!;
      srcH.buffer = stems.harmony!;
      srcM.buffer = stems.melody!;
      srcR.loop = srcH.loop = srcM.loop = true;
      srcR.connect(gRhythm);
      srcH.connect(gHarmony);
      srcM.connect(gMelody);
      sources.push(srcR, srcH, srcM);
    }

    const deck: Deck = {
      sources,
      gains: { rhythm: gRhythm, harmony: gHarmony, melody: gMelody },
      out,
      sceneId: id,
      variant,
      bpm: nextBpm,
      duration: stems.duration,
    };

    sources[0].onended = () => {
      disposeDeck(deck);
      if (deck === retiringDeck) retiringDeck = undefined;
    };

    const sameScene = activeDeck?.sceneId === id;
    const tempoShift = !!activeDeck && Math.abs(activeDeck.bpm - nextBpm) >= 3;
    fade = activeDeck
      ? Math.max(
          0.65,
          Math.min(
            1.45,
            beat *
              (sameScene
                ? 2.0
                : [5, 18, 13, 8].includes(id)
                  ? 2.7
                  : 1.75),
          ),
        )
      : 0.21;

    if (retiringDeck) {
      disposeDeck(retiringDeck);
      retiringDeck = undefined;
    }

    if (activeDeck) {
      const old = activeDeck;
      // DJ-style crossfade across tempo shifts: clear outgoing melody & drums fast so
      // two different BPMs never clash rhythmically, while harmony bridges smoothly.
      const melOut = Math.max(0.22, fade * (tempoShift ? 0.36 : 0.55));
      const rhyOut = Math.max(0.28, fade * (tempoShift ? 0.44 : 1));
      for (const [node, dur] of [
        [old.gains.melody, melOut],
        [old.gains.rhythm, rhyOut],
        [old.gains.harmony, fade],
      ] as const) {
        const g = node.gain;
        const cur = g.value;
        g.cancelScheduledValues(t);
        g.setValueAtTime(cur, when);
        g.linearRampToValueAtTime(0, when + dur);
      }
      for (const s of old.sources) s.stop(when + fade + 0.02);
      retiringDeck = old;
      switches++;
    } else {
      // Tiny 2 ms anchor ensures every started stem buffer offset is strictly > 0.
      origin = t - Math.max(time, 0.002);
      starts++;
    }

    // Independent incoming layer shaping for special scenes & tempo shifts
    const rhyDelay = tempoShift && !sameScene ? Math.min(0.24, fade * 0.28) : 0;
    const melDelay = sameScene
      ? 0
      : Math.min(0.28, fade * (tempoShift ? 0.32 : 0.2));
    out.gain.setValueAtTime(1, t);

    if (id === 10 && !sameScene) {
      // Weekday Warrior: buildup filter + rhythm first, then explosive drop at ~1.15s
      gRhythm.gain.setValueAtTime(0, t);
      gRhythm.gain.setValueAtTime(0, when + rhyDelay);
      gRhythm.gain.linearRampToValueAtTime(0.88, when + 0.35 + rhyDelay);
      gRhythm.gain.setValueAtTime(1, when + 1.12);
      gHarmony.gain.setValueAtTime(0, t);
      gHarmony.gain.setValueAtTime(0, when);
      gHarmony.gain.linearRampToValueAtTime(0.75, when + 0.72);
      gHarmony.gain.linearRampToValueAtTime(1, when + 1.15);
      gMelody.gain.setValueAtTime(0, t);
      gMelody.gain.setValueAtTime(0, when);
      gMelody.gain.linearRampToValueAtTime(0.28, when + 0.75);
      gMelody.gain.linearRampToValueAtTime(1, when + 1.15);
    } else if (id === 12 && !sameScene) {
      // Team Player: layers progressively connect with the Git branch animation
      gRhythm.gain.setValueAtTime(0, t);
      gRhythm.gain.setValueAtTime(0, when + rhyDelay);
      gRhythm.gain.linearRampToValueAtTime(1, when + Math.min(0.45, fade) + rhyDelay);
      gHarmony.gain.setValueAtTime(0, t);
      gHarmony.gain.setValueAtTime(0, when + 0.25);
      gHarmony.gain.linearRampToValueAtTime(1, when + 0.78);
      gMelody.gain.setValueAtTime(0, t);
      gMelody.gain.setValueAtTime(0, when + 0.65);
      gMelody.gain.linearRampToValueAtTime(1, when + 1.15);
    } else {
      gRhythm.gain.setValueAtTime(0, t);
      gRhythm.gain.setValueAtTime(0, when + rhyDelay);
      gRhythm.gain.linearRampToValueAtTime(1, when + fade);
      gHarmony.gain.setValueAtTime(0, t);
      gHarmony.gain.setValueAtTime(0, when);
      gHarmony.gain.linearRampToValueAtTime(1, when + fade);
      gMelody.gain.setValueAtTime(0, t);
      gMelody.gain.setValueAtTime(0, when + melDelay);
      gMelody.gain.linearRampToValueAtTime(1, when + fade);
    }

    const rawOff = (when - origin) % stems.duration;
    // Start curated studio tracks cleanly near their hook (offset > 0 for continuity)
    // while keeping procedural stems locked to the continuous album clock.
    lastOffset = stems.track
      ? Math.max(0.01, (rawOff * 0.25) % Math.max(1, stems.duration * 0.25))
      : rawOff > 0.001
        ? rawOff
        : 0.002;
    for (const src of sources) src.start(when, lastOffset);

    activeDeck = deck;
    part = id;

    const cutoff = tone!.frequency;
    cutoff.cancelScheduledValues(t);
    if (id === 10 && !sameScene) {
      cutoff.setValueAtTime(1400, t);
      cutoff.exponentialRampToValueAtTime(3200, when + 0.75);
      cutoff.setTargetAtTime(11000, when + 1.12, 0.05);
    } else if (id === 5 && variant === "suspense") {
      cutoff.setTargetAtTime(1600, t, 0.25);
    } else if (id === 17 && !sameScene) {
      // Build anticipation during the 2.1s verdict reveal, then open full brightness
      cutoff.setValueAtTime(1500, t);
      cutoff.exponentialRampToValueAtTime(3600, when + 1.65);
      cutoff.setTargetAtTime(11500, when + 2.05, 0.08);
    } else {
      const targetHz = variant === "outro" ? 4200 : 12000;
      cutoff.setTargetAtTime(targetHz, t, 0.22);
    }
    cutoff.setTargetAtTime(1800, Math.max(t, idleAt), 1.8);

    retune();
    status();
    // Only schedule procedural variant rotation for procedural tracks (Scene 19 / offline)
    if (!stems.track) scheduleEvolution(deck);
  } catch {
    if (ticket === request && !activeDeck) update({ music: false });
  }
}

function sync() {
  if (!ctx) return;
  const context = ctx;
  if (!active()) {
    clearEvolution();
    if (context.state === "running")
      void context
        .suspend()
        .then(() => {
          if (active() && state.on && context === ctx) sync();
        })
        .catch(() => {});
  } else if (state.on || activeDeck) {
    if (context.state !== "running") {
      void context
        .resume()
        .then(() => {
          if (!active() && context === ctx) sync();
          if (activeDeck && active() && state.on && state.music)
            scheduleEvolution(activeDeck);
          status();
        })
        .catch(() => update({ on: false }));
    } else if (activeDeck && state.on && state.music && !evolveTimer) {
      scheduleEvolution(activeDeck);
    }
    void resume();
  }
  status();
}

function setPaused(p: boolean, hidden: boolean, stopped: boolean) {
  const time = elapsed();
  paused = p;
  suspended = hidden;
  manual = stopped;
  virtualOffset = time;
  virtualStart = performance.now() / 1000;
  if (!active()) {
    cancel();
    clearEvolution();
  }
  sync();
}

export function levels(dest: Uint8Array<ArrayBuffer>) {
  if (analyser && activeDeck) analyser.getByteFrequencyData(dest);
  else dest.fill(0);
}

export function configure(changes: Partial<typeof defaults>) {
  if (changes.music === true) manual = false;
  if (changes.on && typeof AudioContext === "undefined") {
    update({ available: false });
    return;
  }
  update(changes);
  if (state.on) {
    try {
      if (!ctx) {
        ctx = new AudioContext();
        contexts++;
        ctx.onstatechange = () => {
          status();
          if (String(ctx?.state) === "interrupted" && active() && state.on)
            update({ on: false });
        };
        master = ctx.createGain();
        bed = ctx.createGain();
        analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 12;
        limiter.ratio.value = 8;
        limiter.attack.value = 0.004;
        limiter.release.value = 0.14;
        duck = ctx.createGain();
        foley = ctx.createGain();
        ambient = ctx.createGain();
        transitions = ctx.createGain();
        foley.gain.value = 0.85;
        ambient.gain.value = 0.65;
        transitions.gain.value = 0.72;
        for (const b of [foley, ambient, transitions]) b.connect(master);
        tone = ctx.createBiquadFilter();
        tone.type = "lowpass";
        tone.frequency.value = 4200;
        tone.Q.value = 0.45;
        bed.connect(tone).connect(duck).connect(analyser).connect(master);
        master.connect(limiter).connect(ctx.destination);
        const debug = window as Window & {
          __GW_AUDIO_TEST__?: boolean;
          __gwRecord?: () => MediaStream;
        };
        if (debug.__GW_AUDIO_TEST__)
          debug.__gwRecord = () => {
            const output = limiter.context as AudioContext;
            const dest = output.createMediaStreamDestination();
            limiter.connect(dest);
            return dest.stream;
          };
      }
    } catch {
      update({ available: false, on: false });
      return;
    }
  }
  if (!state.on || !state.fx) {
    cancel();
  }
  if (!state.on || !state.music) {
    clearEvolution();
  }
  sync();
  if (!ctx || !master) return;
  foley?.gain.setTargetAtTime(state.fxLevel, ctx.currentTime, 0.015);
  ambient?.gain.setTargetAtTime(state.fxLevel * 0.75, ctx.currentTime, 0.015);
  transitions?.gain.setTargetAtTime(
    state.fxLevel * 0.85,
    ctx.currentTime,
    0.015,
  );
  retune();
  master.gain.setTargetAtTime(
    state.on ? state.volume : 0,
    ctx.currentTime,
    0.016,
  );
}

export function listen(on: boolean, reprise = false) {
  setPaused(paused, suspended, !on);
  if (on) configure({ on: true, music: true });
  if (reprise && profile) {
    // Reprise the personal hook on the running grid without seeking the album.
    cancel();
    const { melody } = score(profile);
    const seconds = 60 / tempo,
      offset = seconds * (1 - beatClock().phase);
    melody.slice(0, 4).forEach((m, i) => {
      const f = 440 * 2 ** ((m + 12 - 69) / 12);
      layer(
        [offset + seconds * i, f, f, seconds * 0.93, "triangle", 0.14],
        bed,
      );
    });
  }
}

export function pauseScene(value: boolean) {
  if (paused !== value) setPaused(value, suspended, manual);
}

export function restartAudio() {
  cancel();
  stopTransport();
  manual = false;
  if (profile) sync();
}

export function stopScene() {
  disarmUnlock();
  cancel();
  stopTransport();
  profile = undefined;
  scene = 0;
  part = -1;
  paused = manual = false;
  sync();
}

const MUTE_KEY = "gw:muted";
let unlockArmed = false;

export function isMutedPref() {
  try {
    return typeof window !== "undefined" && localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setMutedPref(muted: boolean) {
  if (muted) disarmUnlock();
  try {
    if (typeof window === "undefined") return;
    if (muted) localStorage.setItem(MUTE_KEY, "1");
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    /* private mode or storage unavailable */
  }
}

function onFirstGesture(e: Event) {
  const target = e.target instanceof Element ? e.target : null;
  // Let the settings menu audio controls manage explicit mute/unmute toggles.
  if (target?.closest(".trackMix")) return;
  if (isMutedPref()) {
    disarmUnlock();
    return;
  }
  disarmUnlock();
  configure({ on: true });
}

function armUnlock() {
  if (unlockArmed || typeof window === "undefined" || isMutedPref()) return;
  unlockArmed = true;
  window.addEventListener("pointerdown", onFirstGesture, true);
  window.addEventListener("click", onFirstGesture, true);
  window.addEventListener("keydown", onFirstGesture, true);
  window.addEventListener("touchstart", onFirstGesture, {
    capture: true,
    passive: true,
  });
}

function disarmUnlock() {
  if (!unlockArmed || typeof window === "undefined") return;
  unlockArmed = false;
  window.removeEventListener("pointerdown", onFirstGesture, true);
  window.removeEventListener("click", onFirstGesture, true);
  window.removeEventListener("keydown", onFirstGesture, true);
  window.removeEventListener("touchstart", onFirstGesture, true);
}

/**
 * Enable audio automatically for visitors who have not muted GitWrapped.
 * Attempts immediate playback where browser policy allows; otherwise unlocks
 * cleanly on the first valid user interaction (click, tap, swipe, or key).
 */
export function autoActivate() {
  if (typeof AudioContext !== "function" || isMutedPref()) return;
  if (state.on && ctx?.state === "running") return;
  configure({ on: true });
  if (ctx && ctx.state === "running") {
    disarmUnlock();
    return;
  }
  const activeCtx = ctx;
  if (!activeCtx) return;
  void activeCtx
    .resume()
    .then(() => {
      if (ctx !== activeCtx || isMutedPref()) return;
      if (activeCtx.state === "running") {
        disarmUnlock();
        if (!state.on) configure({ on: true });
      } else {
        // Autoplay policy blocked unprompted audio; accurately reflect inactive
        // state on the Sound icon until the first user gesture unlocks it.
        if (state.on) update({ on: false, playing: false });
        armUnlock();
      }
    })
    .catch(() => {
      if (ctx !== activeCtx || isMutedPref()) return;
      if (state.on) update({ on: false, playing: false });
      armUnlock();
    });
  // Synchronous fallback if browser keeps context suspended without resolving resume()
  if (activeCtx.state !== "running") {
    armUnlock();
    window.setTimeout(() => {
      if (ctx === activeCtx && activeCtx.state !== "running" && !isMutedPref()) {
        if (state.on) update({ on: false, playing: false });
      }
    }, 120);
  }
}

let keyIndex = 0;
export function play(id = 0, d?: Recap) {
  if (!id) {
    cue("key" + (keyIndex++ % 3));
    return;
  }
  const sequence: readonly number[] = order;
  const back = sequence.indexOf(id) < sequence.indexOf(scene);

  cancel();
  clearEvolution();

  if (d !== profile) {
    stopTransport();
    profile = d;
    tempo = d ? score(d).tempo : 100;
  }
  if (scene === 19 && id !== 19) manual = false;

  const seen = visits.get(id) ?? 0;
  if (id !== scene) visits.set(id, seen + 1);
  scene = id;
  activeVariant = initialVariantFor(id, seen);
  if (profile) {
    const s = score(profile);
    tempo =
      id === 19
        ? s.tempo
        : (specFor(id, s.style, activeVariant).bpm ?? s.tempo);
  }
  awardOpen = false;
  idleAt = (ctx?.currentTime ?? 0) + (id === 18 ? 38 : 64);
  retune();
  sync();

  if (!state.on || !state.fx) return;
  if (id === 1) cue("startup");
  else if (back) cue("backward");

  later(230, () => cue(sceneCues[id]));
  const hits = (key: string, ...times: number[]) =>
    times.forEach((ms) => later(ms, () => cue(key)));
  if (id === 1) {
    hits("key0", 427, 581, 781);
    hits("ready", 1110);
  }
  if (id === 2) {
    hits("shimmer", 115);
    hits("block", 420, 597);
    hits("impact", 1300);
  }
  if (id === 3) {
    hits("impact", 100);
    hits("tick", 380, 510, 630, 720, 778);
    hits("stop", 850);
  }
  if (id === 5) {
    layer([0, 350, 2300, 1.4, "noise", 0.12]);
    duckMusic(1.5, 0.22);
    for (let i = 0; i < 12; i++)
      later(1800 + i * (105 - 2 * i), () => {
        if (!awardOpen) cue("drum");
      });
  }
  if (id === 6) hits("page", 416, 544, 660);
  if (id === 7) hits("domino", 416, 569, 690, 780);
  if (id === 8) hits("birds", 600, 4100);
  if (id === 9) hits("clock", 1230, 2230);
  if (id === 10) {
    later(790, () => duckMusic(0.345, 0.03));
    hits("impact", 1150);
  }
  if (id === 11) hits("page", 120, 235);
  if (id === 12) hits("merge", 885);
  if (id === 14) {
    hits("stamp", 420);
    hits("glitch", 720);
    hits("gavel", 1040, 1400);
  }
  if (id === 15) hits("glitch", 150);
  if (id === 16) hits("sticker", 130, 260, 390, 520, 650);
  if (id === 17) {
    later(1750, () => duckMusic(0.32, 0.02));
    hits("bass", 2100);
  }
  if (id === 18) {
    hits("pack", 140);
    hits("shimmer", 420);
  }
}

export function releaseAudio() {
  stopScene();
  if (ctx) {
    ctx.onstatechange = null;
    void ctx.close();
  }
  ctx = undefined;
  master = bed = ambient = transitions = foley = duck = undefined;
  tone = undefined;
  noise = undefined;
  analyser = undefined;
  update({ on: false });
}

export function visibility(hide = document.hidden) {
  setPaused(paused, hide, manual);
}

export function checkAudio() {
  const debug = window as Window & {
    __GW_AUDIO_TEST__?: boolean;
    __gwClock?: typeof beatClock;
  };
  if (debug.__GW_AUDIO_TEST__ || process.env.NODE_ENV === "development")
    debug.__gwClock = beatClock;
  update({ available: typeof AudioContext === "function" });
}
