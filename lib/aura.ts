import { fingerprint } from "./design";
import { personality } from "./identity";
import type { Recap } from "./types";

// Never interpolate profile strings into markup. The hash is purely aesthetic.
export function aura(data: Recap) {
  const persona = personality(data);
  const languages = Object.entries(data.languages ?? {}).sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0,
  );
  const signature = JSON.stringify([
    data.username.toLowerCase(),
    data.year,
    languages,
    data.language,
    data.activeDays,
    data.commits,
    data.months,
    data.streak,
    data.repoCount,
    data.created,
    data.repo,
    persona.id,
  ]);
  let state = 17;
  for (const c of signature)
    state = (Math.imul(state, 31) + c.charCodeAt(0)) >>> 0;
  const key = "gw" + state;
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  const hue = Math.floor(random() * 360);
  const tint = (shift: number, lum = 55) =>
    "hsl(" + ((hue + shift) % 360) + ",98%," + lum + "%)";
  const many = (n: number, draw: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => draw(i)).join("");
  const twist = Math.round(360 * random()),
    lobes = 3 + Math.floor(random() * 6);
  const orbitCount = 4 + Math.min(12, languages.length);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1600" height="1600">
  <defs>
   <radialGradient id="${key}b"><stop stop-color="${tint(120)}"/><stop offset=".59" stop-color="${tint(0, 34)}"/><stop offset="1" stop-color="${tint(25, 7)}"/></radialGradient>
   <linearGradient id="${key}f" x2="0.76" y2="1"><stop stop-color="#fff"/><stop offset=".19" stop-color="${tint(160, 76)}"/><stop offset=".52" stop-color="${tint(80)}"/><stop offset=".7" stop-color="${tint(0, 20)}"/><stop offset="1" stop-color="${tint(180)}"/></linearGradient>
   <pattern id="${key}p" width="8" height="8" patternUnits="userSpaceOnUse"><circle r="1.25" fill="white" cx="2" cy="2"/></pattern>
  </defs>
  <style>@media(prefers-reduced-motion:no-preference){.${key}spin{animation:${key} 32s linear infinite;transform-origin:500px 500px}@keyframes ${key}{to{transform:rotate(360deg)}}}</style>
  <rect width="1000" height="1000" fill="url(#${key}b)"/>
  <rect width="1000" height="1000" opacity=".29" fill="url(#${key}p)"/>
  <g transform="translate(500 500) rotate(${twist})" stroke="white">
    ${many(orbitCount, (i) => `<ellipse rx="${340 + i * 18}" ry="${100 + Math.floor(random() * 200)}" fill="none" transform="rotate(${(i * 180) / orbitCount})" opacity=".55"/>`)}
  </g>
  <g transform="translate(-100 -100)" opacity=".55">${fingerprint(data)}</g>
  <g class="${key}spin"><g transform="translate(500 500) rotate(${twist})" fill="url(#${key}f)" stroke="white" stroke-width="2">
    ${many(lobes, (i) => `<path transform="rotate(${(360 * i) / lobes})" d="M-60 0 Q-195 -280 -20 -354 C148 -400 180 -182 0 0 Q-15 -125 -60 0Z"/>`)}
    <circle r="112"/><circle r="75" fill="${tint(20, 8)}"/><path d="M0 -63Q5 -5 63 0Q5 5 0 63Q-5 5 -63 0Q-5 -5 0 -63Z" fill="#fff"/>
  </g></g>
  ${many(120, () => `<circle cx="${Math.round(random() * 1000)}" cy="${Math.round(random() * 1000)}" r="${1 + Math.floor(random() ** 4 * 7)}" fill="white" opacity="${(0.25 + random() * 0.75).toFixed(2)}"/>`)}
  </svg>`;
}
