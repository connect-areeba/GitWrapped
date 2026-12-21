import { aura } from "./aura";
import { earned, roast, personality, type RoastMode } from "./identity";
import { design, dressed, fingerprint } from "./design";
import { signature, trackTitle } from "./score";
import QRCode from "qrcode";
export type Hide = "avatar" | "displayName" | "roast" | "repo" | "qr";
export type Side = "Front" | "Back" | "Both";
type ArtOptions = { roastMode?: RoastMode; hide?: Hide[]; style?: number };
export function recapURL(d: Recap, demo: boolean) {
  const origin =
    typeof location === "undefined"
      ? process.env.NEXT_PUBLIC_SITE_URL || ""
      : location.origin;
  return (
    origin + "/?" + (demo ? "demo=1" : "user=" + encodeURIComponent(d.username))
  );
}

import type { Scene } from "./scenes";
import type { Recap } from "./types";

export const formats = {
  "Standalone card": [1152, 1800],
  Story: [1080, 1920],
  Portrait: [1080, 1350],
  Square: [1080, 1080],
  Landscape: [1200, 630],
  "Phone wallpaper": [1440, 3200],
  "Desktop wallpaper": [1920, 1080],
} as const;
export const themes = [
  "Electric Playground",
  "Chrome Edition",
  "Retro Terminal",
  "Pixel Arcade",
  "Holographic Edition",
] as const;
export type Mode = "card" | "scene" | "aura";
type C = CanvasRenderingContext2D;
const ink = "#0b0b0f",
  paper = "#f7f5ed",
  acid = "#ceff00",
  pink = "#ff48b0",
  blue = "#155bff";
const textFont = '"Inter Variable", sans-serif';
const displayFont = "Anton, Impact, sans-serif";

async function svgImage(markup: string) {
  const image = new Image();
  image.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(markup.replace(/<style[\s\S]*?<\/style>/gi, ""));
  await image.decode();
  return image;
}
export async function loadArt(
  d: Recap,
  { hide = [], roastMode, style }: ArtOptions = {},
) {
  const p = personality(d);
  const avatar = async () => {
    if (
      hide.includes("avatar") ||
      !d.avatar ||
      !/^https:\/\/avatars\.githubusercontent\.com\//.test(d.avatar)
    )
      return null;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.referrerPolicy = "no-referrer";
    image.src = d.avatar;
    await image.decode();
    return image;
  };
  const [orb, icon, trace, photo] = await Promise.all([
    svgImage(aura(d)),
    svgImage(dressed(d)),
    svgImage(fingerprint(d, style)),
    Promise.race([
      avatar().catch(() => null),
      new Promise<null>((r) => setTimeout(() => r(null), 1800)),
    ]),
    document.fonts.load("400 68px " + displayFont),
    document.fonts.load("850 48px " + textFont),
  ]);
  const badges = earned(d);
  const award = [...badges].sort(
    (a, b) =>
      ["Classic", "Shiny", "Legendary"].indexOf(b.rarity) -
        ["Classic", "Shiny", "Legendary"].indexOf(a.rarity) || b.id - a.id,
  )[0];
  return {
    orb,
    icon,
    trace,
    photo,
    p,
    award,
    count: badges.length,
    profile: design(d),
    name: hide.includes("displayName") ? "" : d.displayName?.trim(),
    repo: hide.includes("repo") ? null : d.repo,
    joke: hide.includes("roast") ? "" : roast(d, roastMode),
    qr: !hide.includes("qr"),
  };
}
type Art = Awaited<ReturnType<typeof loadArt>>;

function rect(
  c: C,
  color: string | CanvasGradient,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function label(
  c: C,
  s: string,
  x: number,
  y: number,
  w: number,
  size: number,
  color: string,
  font = textFont,
  align: CanvasTextAlign = "left",
) {
  c.font = (font === displayFont ? "400 " : "850 ") + size + "px " + font;
  c.fillStyle = color;
  c.textAlign = align;
  const natural = c.measureText(s).width;
  if (natural > w)
    c.font =
      (font === displayFont ? "400 " : "850 ") +
      Math.max(size * 0.69, (size * w) / natural) +
      "px " +
      font;
  c.fillText(s, x, y, w);
}
function gradient(c: C, colors: string[]) {
  const g = c.createLinearGradient(0, 0, 565, 960);
  colors.forEach((t, i) => g.addColorStop(i / (colors.length - 1), t));
  return g;
}
function picture(
  c: C,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const side = Math.max(w, h);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(image, x + (w - side) / 2, y + (h - side) / 2, side, side);
  c.restore();
}
// Snap module boundaries to device pixels. Four quiet modules stay clear on every edge.
function code(c: C, url: string, x: number, y: number, side: number) {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: "M" });
  const matrix = c.getTransform();
  const unit = (side * matrix.a) / (modules.size + 8);
  const posX = (i: number) => Math.round(matrix.e + x * matrix.a + i * unit);
  const posY = (i: number) => Math.round(matrix.f + y * matrix.d + i * unit);
  c.save();
  c.resetTransform();
  rect(
    c,
    "#fff",
    posX(0),
    posY(0),
    posX(modules.size + 8) - posX(0),
    posY(modules.size + 8) - posY(0),
  );
  for (let row = 0; row < modules.size; row++)
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col))
        rect(
          c,
          "#000",
          posX(col + 4),
          posY(row + 4),
          posX(col + 5) - posX(col + 4),
          posY(row + 5) - posY(row + 4),
        );
    }
  c.restore();
}

function traceOn(c: C, art: Art, x: number, y: number, w: number, h: number) {
  c.save();
  c.globalAlpha = 0.74;
  picture(c, art.trace, x, y, w, h);
  c.restore();
}

export function drawCard(
  c: C,
  d: Recap,
  art: Art,
  theme: number,
  demo: boolean,
  back = false,
) {
  const { p, orb, icon, award, photo, profile } = art;
  const { seed, primary, accent: pop, serial, title } = profile;
  const [frame, bg, fg, accent] = [
    [primary, paper, ink, pop],
    [ink, "#e6edff", ink, "#bfccff"],
    ["#29ff84", "#00170d", "#44ff85", ink],
    [pink, "#260661", "#fff4d4", "#ffdb21"],
    ["#6827e6", "#230844", "#fff7fb", "#9cffe5"],
  ][theme];
  const mono = theme === 2 || theme === 3 ? "monospace" : textFont;
  const chrome = theme === 1,
    holo = theme === 4;
  const foil = chrome
    ? ["#dee4f4", "#535469", "#fff", "#788495", "#f3f4fa", "#4f5d72", "#eff0fa"]
    : ["#ff92ed", "#91fff4", "#fdf49f", "#ddabff", "#9cf9ff"];
  const edge = chrome || holo ? gradient(c, foil) : frame;
  const reverse = theme === 2 ? fg : ink;
  const band = theme === 0 ? ink : edge;
  const onBand =
    theme === 0 ? paper : chrome || holo || theme === 2 ? ink : paper;
  rect(c, edge, 0, 0, 640, 1000);
  rect(c, ink, 10, 10, 620, 980);
  rect(c, bg, 16, 16, 608, 968);
  rect(c, band, 16, 16, 608, 62);
  label(
    c,
    theme === 2 ? ">_ GitWrapped" : "◀◀ GitWrapped",
    32,
    60,
    390,
    37,
    onBand,
    mono,
  );
  label(
    c,
    (demo ? "DEMO  /  " : "") + d.year,
    605,
    59,
    206,
    29,
    onBand,
    mono,
    "right",
  );
  const handle = "@" + d.username;
  const lang = Object.entries(d.languages ?? {}).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
  const top = lang[0]?.[0] ?? d.language;
  const leadFont = theme === 2 || theme === 3 ? mono : displayFont;
  if (back) {
    label(c, handle, 38, 129, 545, 32, fg, mono);
    label(c, title, 38, 203, 558, 62, fg, leadFont);
    rect(c, fg, 38, 219, 564, 3);
    label(c, p.phrase, 38, 263, 560, 28, fg, mono);
    const figures = [
      [d.contributions, "ACTIVITY"],
      [d.activeDays, "ACTIVE DAYS"],
      [d.repoCount, "REPOS"],
      [d.prs, "PULL REQUESTS"],
      [d.reviews, "REVIEWS"],
      [d.issues, "ISSUES"],
    ] as const;
    for (let i = 0; i < figures.length; i++) {
      const [n, name] = figures[i],
        x = 132 + (i % 3) * 188,
        y = 333 + Math.floor(i / 3) * 93;
      label(
        c,
        n == null ? "—" : n.toLocaleString("en-US"),
        x,
        y,
        177,
        48,
        fg,
        displayFont,
        "center",
      );
      label(c, name, x, y + 30, 175, 20, fg, mono, "center");
    }
    rect(c, fg, 38, 475, 564, 3);
    label(c, "COMMITS BY CURRENT REPO LANGUAGE", 38, 511, 560, 23, fg, mono);
    const sum = lang.reduce((n, [, v]) => n + v, 0);
    let start = 38;
    lang.forEach(([, value], i) => {
      const w = (564 * value) / Math.max(1, sum);
      rect(c, [primary, pink, blue, pop][i % 4], start, 525, w, 18);
      start += w;
    });
    label(
      c,
      lang
        .slice(0, 3)
        .map(([key, n]) => key + " " + n)
        .join("  ·  ") ||
        top ||
        "No language data",
      38,
      580,
      560,
      26,
      fg,
      mono,
    );
    if (art.repo) label(c, art.repo, 38, 618, 558, 25, fg, mono);
    const phrase = art.joke || p.ability + "  /  " + p.weakness;
    lines(c, phrase, 552, 28, textFont, 2).forEach((word, i) =>
      label(c, word, 38, 666 + i * 34, 550, 28, fg),
    );
    const room = art.qr ? 365 : 558;
    rect(c, ink, 36, 722, room, 198);
    picture(c, orb, 36, 722, room, 198);
    traceOn(c, art, 36, 722, room, 198);
    rect(c, "#000c", 36, 825, room, 95);
    label(c, trackTitle(d), 48, 865, room - 24, 28, paper, mono);
    label(c, signature(d), 48, 899, room - 24, 23, acid, mono);
    if (art.qr) code(c, recapURL(d, demo), 408, 722, 198);
    label(c, serial, 38, 961, 290, 23, fg, "monospace");
    label(
      c,
      art.count + " BADGES  /  " + (d.partial ? "PARTIAL" : "PUBLIC"),
      602,
      961,
      275,
      21,
      fg,
      mono,
      "right",
    );
    return;
  }
  const name =
    art.name && art.name.toLowerCase() !== d.username.toLowerCase()
      ? art.name
      : null;
  const nameX = photo ? 117 : 37;
  if (photo) {
    c.save();
    c.beginPath();
    c.arc(69, 132, 36, 0, 2 * Math.PI);
    c.clip();
    c.drawImage(photo, 33, 96, 72, 72);
    c.restore();
  }
  if (name) label(c, name, nameX, 123, 597 - nameX, 34, fg);
  label(
    c,
    handle,
    nameX,
    name ? 160 : 144,
    597 - nameX,
    name ? 26 : 34,
    fg,
    mono,
  );
  c.save();
  if (chrome) c.filter = "grayscale(100%)";
  picture(c, orb, 16, 186, 608, 368);
  traceOn(c, art, 16, 186, 608, 368);
  c.restore();
  if (theme === 2)
    for (let i = 186; i < 554; i += 8) rect(c, "#00ff8826", 16, i, 608, 3);
  const step = theme === 3 ? 16 : 8 + (seed % 4) * 4;
  for (let i = 0; i < 608 - step; i += step) {
    if ((i / step + seed) % 3 === 0) continue;
    for (const y of [186, 546]) rect(c, accent, 16 + i, y, step - 1, 8);
  }
  if (holo) {
    c.save();
    c.globalAlpha = 0.23;
    rect(c, edge, 16, 186, 608, 368);
    c.restore();
  }
  const mirror = seed % 2 ? 1 : -1;
  const variant = (seed >>> 3) % 3;
  const iconSize = 332 + variant * 12;
  c.save();
  c.translate(320 - mirror * (20 + variant * 14), 370);
  c.rotate((variant - 1) * 0.065);
  c.shadowBlur = 18;
  c.shadowColor = "#12002f88";
  c.shadowOffsetY = 10;
  c.drawImage(icon, -iconSize / 2, -iconSize / 2, iconSize, iconSize);
  c.restore();
  c.save();
  c.translate(320 + mirror * 206, seed % 5 < 2 ? 248 : 492);
  c.rotate(0.16 * mirror);
  rect(c, ink, -82, -29, 164, 58);
  rect(c, accent, -78, -25, 156, 50);
  label(c, top || d.year.toString(), 0, 10, 142, 27, reverse, mono, "center");
  c.restore();
  rect(c, accent, 16, 554, 608, 103);
  label(
    c,
    p.name.toUpperCase(),
    320,
    631,
    564,
    72,
    reverse,
    leadFont,
    "center",
  );
  const stats = [
    [d.commits, "COMMITS"],
    [d.streak, "STREAK · DAYS"],
    [
      d.contributions ?? d.activeDays,
      d.contributions != null ? "ACTIVITY" : "ACTIVE DAYS",
    ],
  ] as const;
  stats.forEach(([n, k], i) => {
    label(
      c,
      n.toLocaleString("en-US"),
      118 + i * 202,
      726,
      181,
      57,
      fg,
      displayFont,
      "center",
    );
    label(c, k, 118 + i * 202, 762, 185, 22, fg, mono, "center");
  });
  rect(c, fg, 35, 783, 570, 3);
  label(c, title, 35, 837, 564, 39, fg, seed % 3 === 0 ? mono : textFont);
  label(
    c,
    award ? award.name + "   /   " + award.rarity : p.ability,
    35,
    886,
    563,
    30,
    fg,
    mono,
  );
  rect(c, band, 16, 916, 608, 68);
  label(c, serial, 35, 960, 259, 24, onBand, "monospace");
  label(c, signature(d), 604, 960, 293, 24, onBand, mono, "right");
}
function lines(
  c: C,
  s: string,
  width: number,
  size: number,
  font: string,
  limit: number,
) {
  c.font = (font === displayFont ? "400 " : "850 ") + size + "px " + font;
  const result: string[] = [];
  for (const word of s.split(/\s+/)) {
    const current = result.at(-1);
    if (
      !current ||
      (result.length < limit &&
        c.measureText(current + " " + word).width > width)
    )
      result.push(word);
    else result[result.length - 1] += " " + word;
  }
  return result;
}

export function drawScene(
  c: C,
  d: Recap,
  art: Art,
  scene: Scene,
  demo: boolean,
  t = 0.5,
) {
  const w = c.canvas.width,
    h = c.canvas.height;
  const landscape = w > h;
  const size = landscape
    ? Math.min(w / 1100, h / 610)
    : Math.min(w / 640, h / 830);
  const x = landscape ? 337 : 320;
  c.save();
  picture(c, art.orb, 0, 0, w, h);
  c.translate(
    w / 2 - (landscape ? 550 : 320) * size,
    h / 2 - (landscape ? 305 : 415) * size,
  );
  c.scale(size, size);
  rect(c, ink, 0, 0, landscape ? 1100 : 640, landscape ? 610 : 830);
  rect(c, scene.color, 14, 15, 186, 12);
  label(
    c,
    (demo ? "DEMO  /  " : "") + "GitWrapped " + d.year,
    35,
    76,
    565,
    40,
    paper,
  );
  label(c, "@" + d.username, 35, 123, 565, 28, paper);
  const px = landscape ? 861 : 320,
    py = landscape ? 307 : 289;
  c.save();
  c.translate(px, py);
  c.rotate(0.14 * Math.sin(2 * Math.PI * t));
  c.scale(1 + 0.1 * Math.sin(Math.PI * t), 1 + 0.1 * Math.sin(Math.PI * t));
  const side = landscape ? 360 : 254;

  traceOn(c, art, -side / 2, -side / 2, side, side);
  if (scene.id === 1 && art.photo) {
    c.beginPath();
    c.arc(0, 0, side * 0.37, 0, 2 * Math.PI);
    c.clip();
    c.drawImage(
      art.photo,
      -side * 0.37,
      -side * 0.37,
      side * 0.74,
      side * 0.74,
    );
  } else c.drawImage(art.icon, -side / 2, -side / 2, side, side);
  c.restore();
  const y = landscape ? 235 : 491;
  label(
    c,
    scene.title.toUpperCase(),
    x,
    y,
    570,
    46,
    scene.color === ink || scene.color === blue ? acid : scene.color,
    displayFont,
    "center",
  );

  const greeting =
    scene.id === 1 &&
    art.name &&
    art.name.toLowerCase() !== d.username.toLowerCase();
  const valueText = greeting
    ? "Hey, " + art.name + "."
    : scene.id === 1 || scene.id === 18
      ? art.profile.title
      : scene.id === 5
        ? art.repo || "Name hidden"
        : scene.value;
  const face = greeting ? textFont : displayFont;
  const sizePt = greeting ? 54 : 102;
  const value = lines(c, valueText, 575, sizePt, face, 2);
  value.forEach((s, i) =>
    label(
      c,
      s,
      x,
      y + 118 + i * 103 - (value.length - 1) * 22,
      575,
      sizePt,
      paper,
      face,
      "center",
    ),
  );
  const captions = lines(c, scene.caption, 565, 34, textFont, 3);
  captions.forEach((s, i) =>
    label(c, s, x, y + 238 + i * 39, 568, 34, paper, textFont, "center"),
  );
  rect(c, scene.color, landscape ? 902 : 440, landscape ? 583 : 803, 186, 12);
  c.restore();
}

export function print(
  c: C,
  d: Recap,
  art: Art,
  mode: Mode,
  theme: number,
  scene: Scene,
  demo: boolean,
  side: Side = "Front",
) {
  const { width: w, height: h } = c.canvas;
  if (mode === "scene") return drawScene(c, d, art, scene, demo);
  picture(c, art.orb, 0, 0, w, h);
  if (mode === "aura") {
    const span = Math.min(w, h);
    traceOn(c, art, (w - span) / 2, (h - span) / 2, span, span);
    return;
  }
  const both = side === "Both";
  const width = both && w >= h ? w / 2 : w;
  const height = both && w < h ? h / 2 : h;
  const scale =
    Math.min(width / 640, height / 1000) * (width / height === 0.64 ? 1 : 0.91);
  for (let i = 0; i < (both ? 2 : 1); i++) {
    c.save();
    c.translate(
      (width - 640 * scale) / 2 + i * (w - width),
      (height - 1000 * scale) / 2 + i * (h - height),
    );
    c.scale(scale, scale);
    c.shadowBlur = 40;
    c.shadowColor = "#12002fa0";
    rect(c, ink, 0, 0, 640, 1000);
    c.shadowBlur = 0;
    drawCard(c, d, art, theme, demo, side === "Back" || i === 1);
    c.restore();
  }
}
