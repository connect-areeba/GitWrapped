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
  started = 0,
  offset = 0,
  request = 0,
  wait = false;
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
function layer([
  delay,
  from,
  to,
  duration,
  kind,
  level = 0.092,
  pan = 0,
]: Layer) {
  if (
    !master ||
    !ctx ||
    !state.on ||
    !state.fx ||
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
  node.connect(filter).connect(env).connect(stereo).connect(master);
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
  effects[key]?.forEach(layer);
}
export async function victory(d: Recap) {
  if (!state.on || !state.fx) return;
  const id = scene;
  const { score } = await import("./score");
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
function freeze(reset = false) {
  request++;
  if (source && ctx) {
    offset = (offset + ctx.currentTime - started) % source.buffer!.duration;
    bed?.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
    const old = source;
    source = undefined;
    old.onended = () => old.disconnect();
    old.stop(ctx.currentTime + 0.04);
    update({ playing: false });
  }
  if (reset) offset = 0;
}
async function resume() {
  if (
    !ctx ||
    !state.on ||
    !state.music ||
    !profile ||
    source ||
    manual ||
    paused ||
    wait ||
    document.hidden
  )
    return;
  const id = ++request,
    d = profile;
  try {
    const { music, musicSource } = await import("./music");
    const pcm = await music(d);
    if (id !== request) return;
    source = musicSource(ctx, pcm);
    source.connect(bed!);
    started = ctx.currentTime;
    bed!.gain.setTargetAtTime(scene === 19 ? 0.8 : 0.39, started, 0.05);
    source.start(0, offset);
    update({ playing: true });
  } catch {
    if (id === request) update({ playing: false, music: false });
  }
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
        master = ctx.createGain();
        bed = ctx.createGain();
        analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -12;
        limiter.ratio.value = 8;
        bed.connect(analyser).connect(master);
        master.connect(limiter).connect(ctx.destination);
      }
      if (ctx.state !== "running")
        void ctx.resume().catch(() => update({ on: false }));
    } catch {
      update({ available: false, on: false });
      return;
    }
  }
  if (!state.on || !state.fx) {
    wait = false;
    cancel();
  }
  if (!state.on || !state.music) freeze();
  else void resume();
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(
    state.on ? state.volume : 0,
    ctx.currentTime,
    0.016,
  );
  if (!state.on)
    later(100, () => {
      if (!state.on) void ctx?.suspend();
    });
}
export function listen(on: boolean, restart = false) {
  manual = !on;
  if (!on || restart) freeze(restart);
  if (on) configure({ on: true, music: true });
}
export function pauseScene(value: boolean) {
  if (paused === value) return;
  paused = value;
  if (value) {
    cancel();
    freeze();
  } else {
    wait = false;
    void resume();
  }
}
export function stopScene() {
  cancel();
  if (!scene) return;
  // Preserve the music between adjacent slides. An actual exit has no successor.
  later(0, () => {
    if (scene) {
      freeze(true);
      profile = undefined;
      scene = 0;
      manual = false;
    }
  });
}
let keyIndex = 0;
export function play(id = 0, d?: Recap) {
  if (!id) {
    cue("key" + (keyIndex++ % 3));
    return;
  }
  const back = scene === 19 ? id === 16 : id === 19 ? scene === 17 : id < scene;
  cancel();
  scene = id;
  profile = d;
  paused = false;
  wait = false;
  if (id === 1 || id === 19) {
    freeze(true);
    manual = false;
  }
  if (id === 1) {
    wait = true;
    later(2150, () => {
      wait = false;
      void resume();
    });
  } else {
    if (ctx)
      bed?.gain.setTargetAtTime(
        id === 19 ? 0.8 : id === 18 ? 0.19 : 0.39,
        ctx.currentTime,
        0.25,
      );
    void resume();
  }
  if (!state.on) return;
  cue(id === 1 ? "startup" : back ? "backward" : "forward");
  const cues = [
    "",
    "key1",
    "tick",
    "block",
    "glitch",
    "repo",
    "flip",
    "streak",
    "scratch",
    "shimmer",
    "tick",
    "block",
    "branch",
    "star",
    "glitch",
    "forward",
    "achievement",
    "buildup",
    "bass",
    "shimmer",
  ];
  later(230, () => cue(cues[id]));
  if ([2, 3, 8, 11, 13].includes(id)) {
    for (const t of [380, 510, 630, 720]) later(t, () => cue("tick"));
    later(850, () => cue("impact"));
  }
  if (id === 17) later(850, () => cue("bass"));
}
export function visibility() {
  if (document.hidden) {
    wait = false;
    cancel();
    freeze();
    void ctx?.suspend().catch(() => {});
  } else if (state.on) {
    void ctx?.resume().catch(() => update({ on: false }));
    void resume();
  }
}
export function checkAudio() {
  update({ available: typeof AudioContext === "function" });
}
