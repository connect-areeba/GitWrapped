import type { Recap } from "./types";
import { personality } from "./identity";

// Four-bar cycle in minor pentatonic, one bar per month.
const genres = [
  "Velvet synth",
  "Bit rush",
  "Prism FM",
  "Patchwork",
  "Ambient drift",
  "Distance house",
  "Arcade pop",
  "Sunlit chorus",
  "Solo pulse",
  "Clockwork",
  "Launch club",
  "Phoenix bass",
  "Spell wave",
  "Wide cinema",
  "Broken loop",
  "Dawn glow",
  "Tracker",
  "Quiet keys",
];
const bpm = [
  112, 124, 120, 118, 112, 122, 124, 116, 118, 120, 124, 120, 116, 118, 122,
  114, 120, 112,
];
const noteNames = "C C♯ D D♯ E F F♯ G G♯ A A♯ B".split(" ");
const colors = [
  "Ultraviolet",
  "Amber",
  "Soft",
  "Stereo",
  "Analog",
  "Pixel",
  "Kinetic",
  "Blue",
  "Solar",
  "Velvet",
  "Chrome",
  "Neon",
  "Hidden",
  "Silent",
  "Electric",
  "Airborne",
  "Lost",
  "Infinite",
];
const nouns = [
  "Echoes",
  "Dialtone",
  "Receipt",
  "Afterglow",
  "Blueprint",
  "Sunrise",
  "Mirage",
  "Loops",
  "Garden",
  "Static",
  "Orbit",
  "Polaroid",
  "Circuit",
  "Skylines",
  "Drift",
  "Reverb",
  "Parade",
  "Daydream",
  "Pulse",
  "Signal",
  "Ritual",
  "Rain",
  "Drive",
  "Wave",
];
const hash = (s: string) =>
  Array.from(s).reduce(
    (x, c) => (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0,
    17,
  );
export function score(d: Recap) {
  const style = personality(d).id - 1;
  const langs = Object.entries(d.languages || {}).sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0,
  );
  const instrument =
    hash(JSON.stringify(langs.length ? langs : d.language)) % 4;
  const seed = hash(
    [
      d.username.toLowerCase(),
      d.year,
      ...d.months,
      d.streak,
      d.activeDays,
      instrument,
      style,
    ].join("|"),
  );
  const peak = Math.max(...d.months, 1);
  const energy = d.months.map((v) => Math.sqrt(v / peak));
  const root = 48 + (seed % 8);
  const melody = energy.map(
    (v) => root + [0, 3, 5, 7, 10, 12][Math.round(v * 5)],
  );
  const variation =
    energy.reduce((n, x, i) => n + Math.abs(x - energy[(i + 11) % 12]), 0) / 12;
  return {
    seed,
    style,
    genre: genres[style],
    tempo: bpm[style] + (seed % 5) * 2,
    root,
    melody,
    energy,
    instrument,
    voice: ["glass", "reed", "bell", "keys"][instrument],
    density: Math.min(1, d.activeDays / Math.max(1, d.elapsed || 365)),
    variation,
    hold: Math.min(1, d.streak / 40),
  };
}
export function trackTitle(d: Recap) {
  const { seed, style } = score(d);
  return (
    colors[(style + (seed % 18)) % 18] +
    " " +
    nouns[Math.floor(seed / 18) % nouns.length]
  );
}
export function signature(d: Recap) {
  const { melody } = score(d);
  return [0, 3, 6, 9].map((i) => noteNames[melody[i] % 12]).join(" · ");
}

export { chapter, arrangement } from "./chapters";
