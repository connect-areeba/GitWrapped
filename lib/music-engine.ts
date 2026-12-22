import { score } from "./score";
import { order } from "./chapters";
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
    [0, 440, 550, 0.16, "sine"],
    [0.13, 550, 660, 0.3, "triangle"],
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
let ctx: AudioContext | undefined,
  master: GainNode | undefined,
  bed: GainNode | undefined,
  analyser: AnalyserNode | undefined;
let source: AudioBufferSourceNode | undefined, noise: AudioBuffer | undefined;
let profile: Recap | undefined,
  scene = 0,
  paused = false,
  manual = false,
  request = 0;
const voices = new Map<AudioScheduledSourceNode, GainNode>(),
  timers = new Set<number>();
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
  if (scene !== 5 || !state.on || !state.fx || !active()) return;
  awardOpen = true;
  cancel();
  if (step === "open") {
    cue("envelope");
    duckMusic(1.08, 0);
  } else {
    cue("trophy");
    if (profile) {
      const before = profile;

      if (scene !== 5 || profile !== before || paused) return;
      const { root } = score(before);
      [0, 7, 12, 15, 19].forEach((m, i) => {
        const f = 440 * 2 ** ((root + m - 69) / 12);
        layer([i * 0.12, f, f, 1.1, "triangle", 0.13, i * 0.18 - 0.4]);
        layer([i * 0.12 + 0.03, f * 1.005, f, 1.05, "sine", 0.074]);
      });
    }
    duckMusic(0.87);
    later(600, () => cue("shimmer"));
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
  if (source && ctx) return Math.max(0, ctx.currentTime - origin);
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
  if (analyser && source && state.playing) {
    analyser.getFloatTimeDomainData(bins);
    for (let i = 0; i < bins.length; i++)
      peak = Math.max(peak, Math.abs(bins[i]));
  }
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
    layers: Number(!!source) + Number(!!retiring),
    scene,
    energy:
      [
        0, 0.48, 0.81, 0.77, 0.75, 0.87, 0.85, 0.94, 0.39, 0.54, 0.93, 0.7,
        0.59, 0.4, 0.57, 0.76, 0.84, 0.66, 0.96, 0.69,
      ][scene] ?? 0,
    playing: state.playing,
    starts,
    contexts,
    voices: voices.size,
    pending: timers.size,
    peak,
    running: ctx?.state === "running",
    duration: source?.buffer?.duration ?? 0,
  };
}
function retune() {
  if (!ctx || !bed) return;
  const t = ctx.currentTime;
  const level =
    state.music && !manual
      ? state.musicLevel *
        (scene === 19 ? 1 : scene === 5 ? 0.41 : scene === 18 ? 0.78 : 0.67)
      : 0;
  const gain = bed.gain;
  gain.cancelScheduledValues(t);
  gain.setTargetAtTime(level * (t >= idleAt ? 0.32 : 1), t, 0.08);
  if (t < idleAt) gain.setTargetAtTime(level * 0.32, idleAt, 1.2);
}
// Render only the active neighborhood. Cached PCM is never the clock.
const cache = new Map<
  number,
  { promise: Promise<AudioBuffer>; abort: AbortController }
>();
let currentGain: GainNode | undefined;
let retiring: AudioBufferSourceNode | undefined;
let lastOffset = 0,
  fade = 0,
  switches = 0;
function bufferFor(id: number, d: Recap, context: AudioContext) {
  const hit = cache.get(id);
  if (hit) {
    cache.delete(id);
    cache.set(id, hit);
    return hit.promise;
  }
  const abort = new AbortController();
  const promise = import("./music").then(async (m) => {
    const samples =
      id === 19 ? await m.music(d) : await m.renderSong(d, id, abort.signal);
    abort.signal.throwIfAborted();
    const clip = context.createBuffer(1, samples.length, m.rate);
    clip.getChannelData(0).set(samples);
    return clip;
  });
  cache.set(id, { promise, abort });
  promise.catch(() => {
    if (cache.get(id)?.promise === promise) cache.delete(id);
  });
  while (cache.size > 4) {
    const first = [...cache.keys()].find((k) => k !== scene && k !== id)!;
    cache.get(first)?.abort.abort();
    cache.delete(first);
  }
  return promise;
}
export async function prepareMusic(id: number, d: Recap) {
  if (ctx && profile === d && state.on && state.music)
    await bufferFor(id, d, ctx);
}
function stopTransport() {
  ++request;
  for (const item of cache.values()) item.abort.abort();
  cache.clear();
  for (const node of [source, retiring]) {
    node?.stop();
    node?.disconnect();
  }
  source = retiring = undefined;
  currentGain = undefined;
  part = -1;
  virtualOffset = 0;
  virtualStart = performance.now() / 1000;
  if (state.playing) update({ playing: false });
}
function status() {
  const playing =
    !!source && active() && state.on && state.music && ctx?.state === "running";
  if (state.playing !== playing) update({ playing });
}
async function resume() {
  if (
    !ctx ||
    !state.on ||
    !state.music ||
    !profile ||
    !active() ||
    !scene ||
    (part === scene && source)
  )
    return;
  const ticket = ++request,
    context = ctx,
    id = scene;
  try {
    const clip = await bufferFor(id, profile, context);
    if (
      ticket !== request ||
      scene !== id ||
      !active() ||
      !state.on ||
      !state.music ||
      !bed
    )
      return;
    const t = context.currentTime,
      time = elapsed(),
      beat = 60 / tempo;
    const when =
      t + (source ? Math.min(0.09, (beat - (time % beat)) % beat) : 0);
    const next = context.createBufferSource();
    next.buffer = clip;
    next.loop = true;
    const gain = context.createGain();
    const pan = context.createStereoPanner();
    pan.pan.value = ((id % 5) - 2) * 0.042;
    next.connect(gain).connect(pan).connect(bed);
    next.onended = () => {
      next.disconnect();
      gain.disconnect();
      pan.disconnect();
      if (next === retiring) retiring = undefined;
    };
    fade = source
      ? Math.min(1.45, beat * ([5, 18, 13, 8].includes(id) ? 2.7 : 1.65))
      : 0.21;
    retiring?.stop();
    if (source && currentGain) {
      const old = currentGain.gain;
      const level = old.value;
      old.cancelScheduledValues(t);
      old.setValueAtTime(level, when);
      old.linearRampToValueAtTime(0, when + fade);
      source.stop(when + fade + 0.015);
      retiring = source;
      switches++;
    } else {
      origin = t - time;
      starts++;
    }
    gain.gain.setValueAtTime(0, t);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(1, when + fade);
    lastOffset = (when - origin) % clip.duration;
    next.start(when, lastOffset);
    source = next;
    currentGain = gain;
    part = id;
    const cutoff = tone!.frequency;
    cutoff.cancelScheduledValues(t);
    cutoff.setTargetAtTime([1, 9, 13].includes(id) ? 3600 : 8500, t, 0.24);
    cutoff.setTargetAtTime(1200, Math.max(t, idleAt), 1.5);
    retune();
    status();
  } catch {
    if (ticket === request && !source) update({ music: false });
  }
}
function sync() {
  if (!ctx) return;
  const context = ctx;
  if (!active()) {
    if (context.state === "running")
      void context
        .suspend()
        .then(() => {
          if (active() && state.on && context === ctx) sync();
        })
        .catch(() => {});
  } else if (state.on || source) {
    if (context.state !== "running") {
      void context
        .resume()
        .then(() => {
          if (!active() && context === ctx) sync();
          status();
        })
        .catch(() => update({ on: false }));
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
  if (!active()) cancel();
  sync();
}
export function levels(dest: Uint8Array<ArrayBuffer>) {
  if (analyser && source) analyser.getByteFrequencyData(dest);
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
        limiter.threshold.value = -12;
        limiter.ratio.value = 8;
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
        tone.frequency.value = 3500;
        tone.Q.value = 0.4;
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
  cancel();
  stopTransport();

  profile = undefined;
  scene = 0;
  part = -1;
  paused = manual = false;
  sync();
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

  if (d !== profile) {
    stopTransport();

    profile = d;
    tempo = d ? score(d).tempo : 100;
  }
  if (scene === 19 && id !== 19) manual = false;

  scene = id;
  awardOpen = false;
  idleAt = (ctx?.currentTime ?? 0) + (id === 18 ? 20 : 42);
  retune();
  sync();
  if (!state.on || !state.fx) return;
  if (id === 1) cue("startup");
  else if (back) cue("backward");
  const cues = [
    "",
    "key1",
    "block",
    "tick",
    "ribbon",
    "repo",
    "page",
    "domino",
    "scratch",
    "clock",
    "tick",
    "block",
    "branch",
    "star",
    "stamp",
    "forward",
    "sticker",
    "buildup",
    "bass",
    "vinyl",
  ];
  later(230, () => cue(cues[id]));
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
    duckMusic(1.5, 0.1);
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
  if (id === 15) hits("glitch", 150);
  if (id === 12) hits("merge", 885);
  if (id === 14) hits("gavel", 1040, 1400);
  if (id === 16) hits("sticker", 130, 390, 650);
  if (id === 17) {
    later(1750, () => duckMusic(0.32, 0.02));
    hits("bass", 2100);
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
