import type { Recap } from "./types";
import { earned, mascot, personality } from "./identity";

const palettes = [
  ["#7047ff", "#ceff00"],
  ["#155bff", "#ff95df"],
  ["#ff48b0", "#ffec68"],
  ["#65f7f4", "#ff4e13"],
  ["#ff541c", "#97ffac"],
  ["#ceff00", "#b499ff"],
  ["#a780ff", "#fffaec"],
  ["#44efae", "#ff6698"],
];
const roles = [
  "DJ",
  "Whisperer",
  "Alchemist",
  "Cartographer",
  "Pilot",
  "Tinkerer",
  "Conductor",
  "Ranger",
  "Magician",
  "Explorer",
  "Remixer",
  "Mechanic",
];
export function design(d: Recap) {
  const p = personality(d),
    awards = earned(d);
  const language = Object.entries(d.languages || {}).sort(([a], [b]) =>
    a.localeCompare(b, "en"),
  );
  const key = JSON.stringify([
    d.username.toLowerCase(),
    d.year,
    d.daily,
    d.months,
    d.weekdays,
    d.activeDays,
    d.streak,
    d.contributions,
    d.commits,
    d.language,
    language,
    d.created,
    d.repoCount,
    d.external,
    d.prs,
    d.issues,
    d.reviews,
    p.id,
    awards.map((a) => a.id),
  ]);
  let seed = 2166136261;
  for (let i = 0; i < key.length; i++)
    seed = Math.imul(seed ^ key.charCodeAt(i), 16777619) >>> 0;
  const [primary, accent] = palettes[seed % palettes.length];
  const themes = [
    ...(d.language && d.language.length <= 12 ? [d.language] : []),
    ...(d.streak >= 14 ? ["Relentless"] : []),
    ...(d.hour != null && d.hour < 5 ? ["Midnight"] : []),
    ...(d.reviews >= 10 ? ["Review"] : []),
    ...((d.external || 0) >= 10 ? ["Open Source"] : []),
    ...((d.created || 0) >= 5 ? ["Repository"] : []),
    ...(d.weekdays &&
    d.commits &&
    d.weekdays[0] + d.weekdays[6] > 0.35 * d.commits
      ? ["Weekend"]
      : []),
    ...(d.issues >= 5 ? ["Issue"] : []),
  ];
  const title =
    (themes[(seed >>> 9) % Math.max(1, themes.length)] ||
      (d.commits ? "Commit" : "Quiet")) +
    " " +
    roles[(seed >>> 16) % roles.length];
  return {
    seed,
    primary,
    accent,
    serial:
      "GW-" + d.year + "-" + seed.toString(36).toUpperCase().padStart(7, "0"),
    title,
    style: (seed >>> 12) % 7,
  };
}
export const styles = [
  "Skyline",
  "Orbit",
  "Waveform",
  "Contours",
  "Constellation",
  "Pixels",
  "Rings",
];
const pt = (v: number) => Math.round(v * 10) / 10;
const polar = (a: number, r: number) => [
  pt(300 + Math.cos(a) * r),
  pt(300 + Math.sin(a) * r),
];
export function fingerprint(d: Recap, style = design(d).style) {
  const { accent, primary } = design(d);
  const src = d.daily?.length ? d.daily : d.months;
  const n = Math.min(src.length, style === 5 ? 366 : 90);
  const sums = Array.from({ length: n }, (_, i) =>
    src
      .slice(
        Math.floor((i * src.length) / n),
        Math.floor(((i + 1) * src.length) / n),
      )
      .reduce((a, b) => a + b, 0),
  );
  const max = Math.log1p(Math.max(...sums, 1));
  const heights = sums.map((x) => Math.log1p(x) / max);
  const points = heights.map((v, i) =>
    polar((i / n) * Math.PI * 2 - 1.57, 100 + v * 163),
  );
  const body = heights
    .map((v, i) => {
      const a = (i / n) * Math.PI * 2 - 1.57,
        x = pt(40 + (520 * i) / n),
        h = pt(v * 210),
        w = pt(515 / n);
      const fill = i % 3 === 0 ? accent : i % 3 === 1 ? primary : "#fff";
      const [cx, cy] = points[i];
      switch (style) {
        case 0:
          return `<rect x="${x}" y="${485 - h * 1.8}" width="${w}" height="${h * 1.8 + 3}" fill="${fill}"/>`;
        case 1:
          return `<path d="M${polar(a, 86)} L${cx} ${cy}" stroke="${fill}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="3" fill="white"/>`;
        case 2:
          return `<rect x="${x}" y="${297 - h}" width="${w}" height="${6 + h * 2}" rx="${w / 2}" fill="${fill}"/>`;
        case 3:
          return "";
        case 4:
          return v
            ? `<path d="M${cx} ${cy} L${points[(i + 1) % n]} ${points[(i + 7) % n]}" stroke="${fill}" fill="none" opacity=".55"/><circle r="${2 + v * 4}" cx="${cx}" cy="${cy}" fill="${fill}"/>`
            : "";
        case 5:
          return `<rect x="${34 + (i % 19) * 28}" y="${20 + Math.floor(i / 19) * 28}" width="24" height="24" rx="5" opacity="${0.12 + v * 0.88}" fill="${fill}"/>`;
        default:
          return `<circle cx="300" cy="300" r="${50 + (i * 225) / n}" fill="none" stroke-width="2" stroke="${fill}" pathLength="100" stroke-dasharray="${pt(3 + v * 92)} 100" transform="rotate(${i * 19} 300 300)"/>`;
      }
    })
    .join("");
  const contours =
    style === 3
      ? Array.from(
          { length: 20 },
          (_, j) =>
            `<polyline stroke="${j % 2 ? primary : accent}" stroke-width="3" fill="none" points="${heights.map((v, i) => pt(20 + (560 * i) / Math.max(1, n - 1)) + "," + pt(210 + j * 17 - v * 166)).join(" ")}"/>`,
        ).join("")
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 600 600">${body}${contours}</svg>`;
}

// Accessory anchors in each illustrator's 200-unit viewBox.
const sockets = [
  [35, 148],
  [156, 35],
  [164, 132],
  [39, 49],
  [151, 151],
  [32, 62],
  [156, 44],
  [153, 133],
  [40, 131],
  [158, 52],
  [41, 151],
  [163, 134],
  [43, 130],
  [43, 53],
  [156, 40],
  [41, 53],
  [157, 48],
  [155, 148],
];
export function dressed(d: Recap) {
  const id = personality(d).id,
    { accent, seed } = design(d),
    [x, y] = sockets[id - 1];
  const prop =
    d.streak >= 30
      ? '<path d="M-19 11L-22-11 -8-3 0-17 8-3 22-11 19 11Z"/><path d="M-19 17h38"/>'
      : d.reviews >= 10
        ? '<rect x="-22" y="-12" width="44" height="27" rx="4"/><path d="M-9-5l-6 6 6 5M9-5l6 6-6 5M3-8l-6 18"/>'
        : d.hour != null && d.hour < 6
          ? '<path d="M-17 6v-8a17 17 0 0 1 34 0v8" fill="none"/><rect x="-22" y="-2" width="11" height="18" rx="4"/><rect x="11" y="-2" width="11" height="18" rx="4"/>'
          : (d.created ?? 0) > 2
            ? '<rect x="-18" y="-15" width="36" height="30" rx="8"/><path d="M0-15v-8M-8-5v9M8-5v9"/>'
            : '<path d="M0-22L6-6 22 0 6 6 0 22-6 6-22 0-6-6Z"/>';
  return mascot(id).replace(
    "</svg>",
    `<g transform="translate(${x} ${y}) rotate(${seed % 2 ? 14 : -14})" stroke="#101021" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="${accent}">${prop}</g></svg>`,
  );
}
