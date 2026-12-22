import { trophySVG } from "./trophy";
import { loadPreview } from "./preview";
import { badge } from "./illustrations";
import { aura } from "./aura";
import { earned, roast, personality, type RoastMode } from "./identity";
import { design, dressed, fingerprint } from "./design";
import { signature, trackTitle } from "./score";
import QRCode from "qrcode";
export type Hide =
  "avatar" | "displayName" | "roast" | "repo" | "qr" | "stats" | "cover";
export type Side = "Front" | "Back" | "Both";
type ArtOptions = { roastMode?: RoastMode; hide?: Hide[]; style?: number };
export function siteOrigin(raw?: string) {
  const candidate =
    raw ??
    (typeof location === "undefined"
      ? process.env.NEXT_PUBLIC_SITE_URL || ""
      : location.origin);
  if (!candidate) return "";
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:")
      return parsed.origin;
  } catch {
    return "";
  }
  return "";
}
export function siteHost(raw?: string) {
  const origin = siteOrigin(raw);
  return origin ? new URL(origin).host : "gitwrapped";
}
export function recapURL(d: Recap, demo: boolean, origin?: string) {
  return (
    siteOrigin(origin) +
    "/?" +
    (demo ? "demo=1" : "user=" + encodeURIComponent(d.username))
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
  const project = hide.includes("repo") ? undefined : d.award;
  const stickers = earned(d).slice(0, 6);
  const [orb, icon, trace, photo, trophy, cover, medals] = await Promise.all([
    svgImage(aura(d)),
    svgImage(dressed(d)),
    svgImage(fingerprint(d, style)),
    Promise.race([
      avatar().catch(() => null),
      new Promise<null>((r) => setTimeout(() => r(null), 1800)),
    ]),
    svgImage(trophySVG),
    project && !hide.includes("cover") && !hide.includes("stats")
      ? loadPreview(project.winner).catch(() => null)
      : null,
    Promise.all(stickers.map((b) => svgImage(badge(b.id)))),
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
    trophy,
    cover,
    medals,
    project,
    stats: !hide.includes("stats"),
    orb,
    icon,
    trace,
    photo,
    p,
    award,
    count: badges.length,
    profile: design(d),
    name: hide.includes("displayName") ? "" : d.displayName?.trim(),
    repo: hide.includes("repo") ? null : (project?.winner.fullName ?? d.repo),
    joke: hide.includes("roast") ? "" : roast(d, roastMode),
    qr: !hide.includes("qr") && !hide.includes("repo"),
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
    if (art.repo)
      label(
        c,
        art.project ? art.project.title + " / " + art.repo : art.repo,
        38,
        618,
        558,
        25,
        fg,
        mono,
      );
    const phrase = art.joke || p.ability + "  /  " + p.weakness;
    lines(c, phrase, 552, 28, textFont, 2).forEach((word, i) =>
      label(c, word, 38, 666 + i * 34, 550, 28, fg),
    );
    const room = art.qr ? 365 : 558;
    rect(c, ink, 36, 722, room, 198);
    picture(c, orb, 36, 722, room, 198);
    traceOn(c, art, 36, 722, room, 198);
    if (art.project) {
      if (art.cover) c.drawImage(art.cover, 36, 722, room, 198);
      c.drawImage(art.trophy, 42, 724, 106, 106);
    }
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
  if (theme !== 0) return edition(c, d, art, theme, top, name, edge);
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

  picture(c, orb, 16, 186, 608, 368);
  traceOn(c, art, 16, 186, 608, 368);
  c.restore();
  const step = 8 + (seed % 4) * 4;
  for (let i = 0; i < 608 - step; i += step) {
    if ((i / step + seed) % 3 === 0) continue;
    for (const y of [186, 546]) rect(c, accent, 16 + i, y, step - 1, 8);
  }
  c.save();
  c.translate(21, 215);
  c.rotate(-0.13);
  rect(c, ink, -5, -25, 183, 38);
  label(c, "DIRECTOR’S CUT", 3, 0, 165, 21, paper, "monospace");
  c.restore();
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
  if (scene.id === 5) return awardPoster(c, d, art, demo, t);
  if ([10, 16, 17, 18, 19].includes(scene.id))
    return campaign(c, d, art, scene, demo, t);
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

  if (![2, 3, 4, 7].includes(scene.id))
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
  } else if (scene.id === 2 && d.daily?.length) {
    const max = Math.max(...d.daily, 1),
      cols = Math.ceil(d.daily.length / 7),
      sw = (landscape ? 360 : 480) / cols;
    for (let i = 0; i < d.daily.length; i++) {
      const v = d.daily[i];
      const dy =
        Math.sin(Math.min(1, t * 4 - i / d.daily.length) * Math.PI) * -46;
      rect(
        c,
        v ? (v > max / 2 ? acid : "#53e897") : "#24453b",
        (Math.floor(i / 7) - cols / 2) * sw,
        ((i % 7) - 3.5) * (sw * 2) + dy,
        sw - 1,
        sw * 2 - 2,
      );
    }
    label(
      c,
      "PUBLIC COMMIT DAYS",
      0,
      110,
      300,
      20,
      acid,
      "monospace",
      "center",
    );
  } else if (scene.id === 3) {
    const text = d.commits.toLocaleString("en-US");
    const cell = Math.min(74, (landscape ? 353 : 469) / text.length);
    for (let i = 0; i < text.length; i++) {
      const x = (i - text.length / 2) * cell;
      const p = Math.min(1, Math.max(0, t * 4 - (i / text.length) * 0.6));
      rect(c, "#ff541c", x, -62, cell - 4, 124);
      label(
        c,
        text[i],
        x + cell / 2 - 2,
        36 - p * 2,
        cell - 10,
        95,
        ink,
        displayFont,
        "center",
      );
      rect(c, ink, x, -62 + p * 123, cell - 4, 3);
    }
  } else if (scene.id === 4) {
    const lang = Object.entries(d.languages ?? {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    lang.forEach(([name, n], i) => {
      c.save();
      c.translate(0, (i - 1) * 78);
      c.rotate(0.08 * Math.sin(Math.PI * 2 * t + i) - 0.07);
      const span = (landscape ? 335 : 424) * (0.66 + (0.34 * n) / lang[0][1]);
      rect(c, [acid, pink, paper][i], -span / 2, -35, span, 70);
      label(
        c,
        name + "   /   " + n,
        0,
        23,
        span - 28,
        55,
        ink,
        displayFont,
        "center",
      );
      c.restore();
    });
  } else if (scene.id === 7) {
    const n = Math.min(d.streak, 42);
    for (let i = 0; i < n; i++) {
      const x = ((i % 7) - 3) * 40,
        y = (Math.floor(i / 7) - Math.floor((n - 1) / 7) * 0.5) * 40;
      c.save();
      c.translate(x, y);
      c.rotate(Math.max(0, 1 - t * 4 + i / n) * 0.88);
      rect(c, i === n - 1 ? pink : acid, -17, -17, 34, 34);
      c.restore();
    }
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
    : scene.id === 1
      ? art.profile.title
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
  const captions = lines(c, scene.caption, 565, 30, textFont, 3);
  captions.forEach((s, i) =>
    label(c, s, x, y + 232 + i * 34, 568, 30, paper, textFont, "center"),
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

// Every face has its own silhouette. Keep the shared reverse for readable evidence.
function edition(
  c: C,
  d: Recap,
  art: Art,
  theme: number,
  top: string | null,
  name: string | null,
  foil: CanvasGradient | string,
) {
  const { profile, p, icon, photo } = art;
  const { serial, primary, title, accent, seed } = profile;
  const stats = [
    ["COMMITS", d.commits],
    ["STREAK · DAYS", d.streak],
    ["ACTIVE DAYS", d.activeDays],
  ] as const;
  const center = (
    s: string,
    y: number,
    size: number,
    color: string,
    font = displayFont,
    w = 548,
  ) => label(c, s, 320, y, w, size, color, font, "center");
  const circle = (
    x: number,
    y: number,
    r: number,
    fill: CanvasGradient | string,
  ) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  };
  const stamp = (x: number, y: number, diam: number) => {
    c.save();
    c.translate(x, y);
    if (photo) {
      circle(0, 0, diam * 0.5, paper);
      circle(0, 0, diam * 0.46, ink);
      c.clip();
      c.drawImage(photo, -diam * 0.46, -diam * 0.46, diam * 0.92, diam * 0.92);
    } else c.drawImage(art.trace, -diam / 2, -diam / 2, diam, diam);
    c.restore();
  };
  const user = (
    x: number,
    y: number,
    room: number,
    color: string,
    font = textFont,
  ) => {
    stamp(x + 34, y - 4, 68);
    if (name) label(c, name, x + 82, y - 10, room - 82, 29, color, font);
    label(
      c,
      "@" + d.username,
      x + 82,
      y + (name ? 23 : 5),
      room - 82,
      26,
      color,
      font,
    );
  };
  const figures = (y: number, color: string, font = displayFont) =>
    stats.forEach(([key, value], i) => {
      const x = 135 + 185 * i;
      label(
        c,
        value.toLocaleString("en-US"),
        x,
        y,
        163,
        49,
        color,
        font,
        "center",
      );
      label(c, key, x, y + 29, 167, 19, color, "monospace", "center");
    });
  const tag = top || String(d.year);
  const trophy = art.award?.name || p.ability;
  c.save();
  if (theme === 1) {
    // Brushed aluminum plate with a milled circular inset.
    rect(c, foil, 16, 78, 608, 906);
    for (let i = 80; i < 980; i += 3)
      rect(c, i % 2 ? "#ffffff59" : "#01112c22", 16, i, 608, 1);
    for (const x of [42, 598])
      for (const y of [111, 950]) {
        circle(x, y, 12, ink);
        circle(x, y, 10, foil);
        rect(c, ink, x - 8, y - 1, 16, 2);
      }
    center(serial, 124, 22, ink, "monospace");
    for (let i = 0; i < 7; i++)
      circle(320, 342, 203 - i * 4, i % 2 ? foil : ink);
    c.save();
    c.clip();
    picture(c, art.orb, 142, 164, 356, 356);
    traceOn(c, art, 142, 164, 356, 356);
    c.restore();
    c.drawImage(icon, 154, 169, 332, 332);
    rect(c, ink, 395, 472, 181, 38);
    label(c, tag, 486, 500, 162, 25, paper, "monospace", "center");
    center(p.name.toUpperCase(), 632, 77, paper);
    center(p.name.toUpperCase(), 628, 77, ink);
    rect(c, ink, 54, 656, 532, 46);
    center(title, 689, 28, paper, textFont, 506);
    figures(766, ink);
    rect(c, ink, 54, 817, 532, 2);
    user(54, 871, 530, ink);
    center(trophy, 956, 23, ink, "monospace", 490);
  } else if (theme === 2) {
    const glow = "#7bff98";
    rect(c, "#19ab69", 35, 107, 570, 432);
    rect(c, ink, 40, 112, 560, 422);
    rect(c, "#032317", 52, 124, 536, 398);
    c.save();
    c.filter = "grayscale(100%)";
    c.drawImage(icon, 140, 146, 360, 360);
    c.restore();
    rect(c, "#00ff782c", 52, 124, 536, 398);
    for (let i = 125; i < 522; i += 7) rect(c, "#00160873", 52, i, 536, 2);
    label(c, "[ REC ]", 68, 163, 120, 22, glow, "monospace");
    label(c, tag, 568, 505, 185, 21, glow, "monospace", "right");
    user(42, 593, 550, glow, "monospace");
    label(c, "$ whoami", 43, 675, 514, 26, glow, "monospace");
    label(c, p.name, 43, 731, 545, 56, paper, "monospace");
    label(c, "// " + title, 44, 773, 545, 29, glow, "monospace");
    stats.forEach(([key, value], i) =>
      label(
        c,
        key.padEnd(18, ".") + " " + value,
        44,
        819 + i * 35,
        530,
        27,
        glow,
        "monospace",
      ),
    );
    rect(c, glow, 38, 913, 563, 2);
    label(c, serial, 44, 957, 255, 22, glow, "monospace");
    label(c, trophy, 598, 957, 280, 20, paper, "monospace", "right");
  } else if (theme === 3) {
    const coin = "#ffde32";
    center("PLAYER 01  •  " + tag, 127, 26, coin, "monospace");
    center(p.name.toUpperCase(), 211, 75, pink);
    center(p.name.toUpperCase(), 205, 75, paper);
    rect(c, "#181245", 16, 236, 608, 377);
    for (let j = 0; j < 18; j++)
      rect(c, j % 2 ? pink : "#ff8529", 188, 248 + j * 15, 264, 14 - j * 0.63);
    for (let i = 0; i < 19; i++) {
      const height = 32 + 16 * ((seed + i * 7) % 9);
      rect(c, "#5637a9", 16 + i * 32, 613 - height, 32, height);
      for (let k = 0; k < height / 16; k++)
        if ((k + i) % 3) rect(c, coin, 18 + i * 32, 601 - k * 16, 10, 8);
      rect(c, "#8e66ff", 16 + i * 32, 613, 32, 37);
      rect(c, "#382666", 16 + i * 32, 613, 28, 12);
    }
    c.drawImage(icon, 119, 246, 402, 402);
    rect(c, coin, 35, 647, 570, 54);
    center(title, 684, 32, ink, "monospace");
    user(44, 755, 547, paper, "monospace");
    figures(851, coin, "monospace");
    center("★ " + trophy + " ★", 925, 24, paper, "monospace");
    center(serial, 962, 21, pink, "monospace");
  } else {
    rect(c, foil, 16, 78, 608, 906);
    c.save();
    c.translate(320, 388);
    for (let i = 0; i < 72; i++) {
      c.rotate(Math.PI / 36);
      c.beginPath();
      c.ellipse(0, 0, 271, 118, 0, 0, Math.PI * 2);
      c.strokeStyle = i % 2 ? "#ffffffab" : "#64228987";
      c.lineWidth = 1.5;
      c.stroke();
    }
    c.restore();
    circle(320, 381, 220, ink);
    circle(320, 381, 214, primary);
    circle(320, 381, 209, ink);
    traceOn(c, art, 170, 231, 300, 300);
    c.drawImage(icon, 112, 170, 416, 416);
    c.save();
    c.translate(320, 590);
    c.rotate(-0.09);
    rect(c, ink, -304, -45, 608, 96);
    label(
      c,
      p.name.toUpperCase(),
      0,
      29,
      573,
      75,
      accent,
      displayFont,
      "center",
    );
    c.restore();
    center(title, 725, 40, ink, textFont);
    user(54, 790, 526, ink);
    figures(889, ink);
    rect(c, ink, 16, 934, 608, 50);
    label(c, serial, 30, 967, 235, 21, paper, "monospace");
    label(
      c,
      tag + "  /  " + trophy,
      607,
      967,
      320,
      21,
      paper,
      "monospace",
      "right",
    );
  }
  c.restore();
}

function awardPoster(c: C, d: Recap, art: Art, demo: boolean, t: number) {
  const win = art.project?.winner;
  const name = win?.name || art.repo?.split("/").pop() || "Project withheld";
  const owner = win?.owner || art.repo?.split("/")[0];
  const headline = art.project?.title || "Project spotlight";
  const ratio = c.canvas.width / c.canvas.height,
    wide = ratio > 1.1,
    square = ratio >= 0.95 && !wide,
    tall = ratio < 0.72;
  const w = wide ? 1200 : square ? 800 : 640,
    h = w / ratio;
  const gold = "#ffd447",
    cream = "#fff3ca";
  c.save();
  c.scale(c.canvas.width / w, c.canvas.width / w);
  const bg = c.createRadialGradient(
    w * 0.48,
    h * 0.38,
    3,
    w * 0.48,
    h * 0.38,
    h * 0.77,
  );
  bg.addColorStop(0, "#9d2545");
  bg.addColorStop(0.55, "#420c23");
  bg.addColorStop(1, "#130511");
  rect(c, bg, 0, 0, w, h);
  // A velvet curtain, with two rotating fans of spotlights.
  for (let i = 0; i < w; i += 15)
    rect(c, i % 2 ? "#0000000d" : "#ffffff03", i, 0, 7, h);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side === 1 ? 0 : w, 0);
    c.rotate(-side * (0.4 + 0.14 * Math.sin(t * 6)));
    for (let i = 1; i <= 8; i++) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-i * 23, h * 0.85);
      c.lineTo(i * 23, h * 0.85);
      c.fillStyle = "#ffdf7b06";
      c.fill();
    }
    c.restore();
  }
  c.strokeStyle = gold;
  c.lineWidth = 2;
  c.strokeRect(14, 14, w - 28, h - 28);
  label(c, "◀◀ GitWrapped", 33, 56, 295, 28, cream);
  label(
    c,
    (demo ? "DEMO  /  " : "") + d.year,
    w - 34,
    56,
    208,
    26,
    gold,
    "monospace",
    "right",
  );
  const x = wide ? 340 : w / 2,
    titleY = wide ? 167 : square ? 160 : tall ? 187 : 149;
  label(
    c,
    headline.toUpperCase(),
    x,
    titleY,
    wide ? 600 : w - 76,
    wide ? 82 : square ? 88 : tall ? 92 : 71,
    gold,
    displayFont,
    "center",
  );
  const [px, py, pw, ph] = wide
    ? [48, 207, 563, 287]
    : square
      ? [44, 198, 434, 230]
      : tall
        ? [66, 255, 508, 275]
        : [60, 189, 456, 226];
  c.save();
  c.translate(px + pw / 2, py + ph / 2);
  c.rotate(-0.052 + Math.sin(t * 6) * 0.026);
  c.translate(-pw / 2, -ph / 2);
  rect(c, ink, 6, 9, pw + 10, ph + 10);
  rect(c, cream, -7, -7, pw + 14, ph + 14);
  if (art.cover) {
    const size = Math.min(pw / art.cover.width, ph / art.cover.height);
    const ww = size * art.cover.width,
      hh = size * art.cover.height;
    rect(c, ink, 0, 0, pw, ph);
    c.drawImage(art.cover, (pw - ww) / 2, (ph - hh) / 2, ww, hh);
  } else {
    const { primary, seed, accent } = art.profile;
    rect(c, primary, 0, 0, pw, ph);
    traceOn(c, art, 0, 0, pw, ph);
    c.save();
    c.beginPath();
    c.rect(0, 0, pw, ph);
    c.clip();
    c.translate(pw * 0.48, ph * 0.48);
    for (let i = 0; i < 34; i++) {
      c.rotate(Math.PI / 17);
      rect(c, i % 2 ? accent : ink, ph * 0.42, 0, pw, 3 + (seed % 6));
    }
    c.restore();
    rect(c, ink, pw * 0.28, ph * 0.17, pw * 0.44, ph * 0.61);
    label(
      c,
      art.repo ? name.slice(0, 2).toUpperCase() : "{}",
      pw / 2,
      ph * 0.69,
      pw * 0.4,
      ph * 0.51,
      cream,
      displayFont,
      "center",
    );
    rect(c, ink, 0, ph - 32, pw, 32);
    label(
      c,
      "GENERATED ART   /   " + (win?.language || "GITWRAPPED"),
      14,
      ph - 10,
      pw - 30,
      17,
      cream,
      "monospace",
    );
  }
  c.restore();
  const [tx, ty, sz] = wide
    ? [717, 73, 246]
    : square
      ? [480, 171, 277]
      : tall
        ? [371, 409, 258]
        : [393, 293, 211];
  c.save();
  c.translate(tx + sz / 2, ty + sz / 2);
  const scale = 0.85 + 0.15 * Math.min(1, t * 3) + Math.sin(t * Math.PI) * 0.06;
  c.scale(scale, scale);
  c.drawImage(art.trophy, -sz / 2, -sz / 2, sz, sz);
  c.restore();
  const nx = wide ? 650 : 44,
    ny = wide ? 337 : square ? 477 : tall ? 669 : 506;
  const nw = wide ? 498 : w - nx * 2;
  label(
    c,
    owner ? "BY " + owner : "PRIVATE EXPORT",
    nx,
    ny,
    nw,
    22,
    gold,
    "monospace",
  );
  const chunk = name.length > 21 ? Math.ceil(name.length / 2) : name.length;
  const size = wide ? 61 : tall ? 83 : square ? 77 : 63;
  for (let i = 0; i < 2; i++)
    label(
      c,
      name.slice(i * chunk, (i + 1) * chunk),
      nx,
      ny + (i + 1) * size * 0.92,
      nw,
      size * (name.length > 21 ? 0.8 : 1),
      cream,
      displayFont,
    );
  const stats =
    win && art.stats
      ? [
          win.commits + " commits",
          win.days != null ? win.days + " active days" : null,
          win.stars != null ? win.stars + " stars now" : null,
          win.language,
        ]
          .filter(Boolean)
          .join("  ·  ")
      : "";
  const sy = wide ? 499 : square ? 667 : tall ? 889 : 661;
  const q =
    art.qr && art.repo ? (wide ? 111 : square ? 117 : tall ? 132 : 108) : 0;
  if (q) code(c, recapURL(d, demo), w - q - 36, h - q - 36, q);
  const room = nw - (q ? q + 15 : 0);
  if (stats) label(c, stats, nx, sy, room, 22, gold);
  const reason =
    (art.stats && art.project?.reasons[0]) ||
    (art.repo
      ? "Selected for @" + d.username + "’s " + d.year + " public recap."
      : "Repository details hidden.");
  lines(c, reason, room, 21, textFont, 2).forEach((line, i) =>
    label(c, line, nx, sy + 32 + i * 25, room, 21, cream),
  );
  if (win?.description && tall && art.stats)
    label(c, win.description.slice(0, 64), nx, sy + 100, room, 18, cream);
  label(
    c,
    siteHost() + "   /   @" + d.username,
    wide ? 48 : nx,
    h - 43,
    wide ? 551 : room,
    19,
    gold,
    "monospace",
  );
  c.restore();
}
function campaign(
  c: C,
  d: Recap,
  art: Art,
  scene: Scene,
  demo: boolean,
  t: number,
) {
  const id = scene.id,
    wide = c.canvas.width > c.canvas.height;
  const w = wide ? 1100 : 640,
    h = (w * c.canvas.height) / c.canvas.width;
  const size = c.canvas.width / w;
  c.save();
  c.scale(size, size);
  const bg =
    id === 10
      ? acid
      : id === 16
        ? "#f6ecce"
        : id === 17
          ? pink
          : id === 19
            ? ink
            : art.profile.primary;
  const fg = id === 19 || id === 18 ? paper : ink;
  rect(c, bg, 0, 0, w, h);
  const x = wide ? 312 : 320;
  const y = wide ? h * 0.52 : h * 0.47;
  const mark = (
    s: string,
    yy: number,
    fontSize: number,
    color = fg,
    font = displayFont,
  ) => label(c, s, x, yy, 552, fontSize, color, font, "center");
  if (id === 10) {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]
      .map((name, i) => ({ name, n: d.weekdays?.[i] || 0 }))
      .sort((a, b) => b.n - a.n);
    const line = Math.min(h * 0.105, 109);
    const top = y - line * 2.1;
    for (let i = 0; i < 7; i++) {
      const day = days[i];
      const ratio = Math.sqrt(day.n / Math.max(1, days[0].n));
      c.save();
      c.translate(x, top + i * line * 0.88);
      c.rotate(-0.05 + Math.sin(t * 5 + i) * 0.012);
      const span = 320 + ratio * 224;
      rect(
        c,
        i % 2 ? ink : i ? paper : blue,
        -span / 2,
        -line * 0.75,
        span,
        line * 0.91,
      );
      label(
        c,
        day.name.toUpperCase(),
        -span / 2 + 12,
        line * 0.02,
        span * 0.74,
        line * (0.52 + ratio * 0.31),
        i % 2 || !i ? paper : ink,
        displayFont,
      );
      label(
        c,
        String(day.n),
        span / 2 - 12,
        0,
        span * 0.18,
        line * 0.46,
        i % 2 || !i ? acid : blue,
        displayFont,
        "right",
      );
      c.restore();
    }
    const xx = wide ? 848 : x,
      yy = wide ? y : h * 0.9;
    label(
      c,
      "WEEKDAY FEST",
      xx,
      yy,
      wide ? 415 : 546,
      wide ? 74 : 62,
      ink,
      displayFont,
      "center",
    );
    label(
      c,
      "PUBLIC COMMITS   /   UTC",
      xx,
      yy + 31,
      482,
      22,
      ink,
      "monospace",
      "center",
    );
  } else if (id === 18) {
    picture(c, art.orb, 0, 0, w, h);
    const scale =
      Math.min((h - 92) / 1000, 0.88) * (0.92 + 0.08 * Math.sin(t * Math.PI));
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(0.04 * Math.cos(t * Math.PI));
    c.scale(scale, scale);
    c.translate(-320, -500);
    drawCard(c, d, art, 0, demo);
    c.restore();
  } else {
    const span = Math.min(480, h * 0.49);
    const cx = wide ? 831 : 320,
      cy = wide ? h * 0.53 : y - span * 0.15;
    c.save();
    c.translate(cx, cy);
    if (id === 19) {
      c.save();
      c.translate(span * 0.2, 0);
      c.rotate(t * Math.PI * 2);
      for (let i = 0; i < 45; i++) {
        c.beginPath();
        c.arc(0, 0, span * (0.49 - i * 0.008), 0, Math.PI * 2);
        c.fillStyle = i % 2 ? "#282536" : "#17171f";
        c.fill();
      }
      c.drawImage(art.trace, -span * 0.2, -span * 0.2, span * 0.4, span * 0.4);
      c.restore();
      c.rotate(-0.12);
      c.translate(-span * 0.6, -span * 0.44);
      rect(c, art.profile.primary, 0, 0, span * 0.88, span * 0.88);
      c.drawImage(art.trace, 0, 0, span * 0.88, span * 0.88);
      rect(c, ink, 0, 0, span * 0.88, 38);
      label(
        c,
        "SIDE A   /   " + signature(d),
        12,
        26,
        span * 0.83,
        22,
        paper,
        "monospace",
      );
    } else if (id === 16) {
      for (let i = 0; i < art.medals.length; i++) {
        const s = span * 0.43,
          a = (i * Math.PI) / 3;
        c.save();
        c.translate(Math.cos(a) * span * 0.36, Math.sin(a) * span * 0.36);
        c.rotate(a * 0.17 - t * 0.4);
        c.drawImage(art.medals[i], -s / 2, -s / 2, s, s);
        c.restore();
      }
      c.rotate(-0.1);
      rect(c, ink, -124, -26, 248, 52);
      label(
        c,
        art.award?.name || "Collected",
        0,
        10,
        225,
        24,
        acid,
        textFont,
        "center",
      );
    } else {
      c.rotate(t * Math.PI * 0.22 - 0.32);
      c.beginPath();
      c.arc(0, 0, span / 2, 0, Math.PI * 2);
      c.clip();
      c.drawImage(art.orb, -span * 0.5, -span * 0.5, span, span);
      c.drawImage(
        art.icon,
        -span * 0.47,
        -span * 0.47,
        span * 0.94,
        span * 0.94,
      );
    }
    c.restore();
    const title = wide ? y : h * 0.79;
    mark(scene.title.toUpperCase(), title - 69, 24, fg, "monospace");
    mark(scene.value.toUpperCase(), title + 27, 93, id === 19 ? acid : ink);
    mark(
      id === 19
        ? "ORIGINAL SCORE  /  " + signature(d)
        : id === 16
          ? art.award?.rarity + "  /  " + art.profile.title
          : art.p.phrase,
      title + 70,
      26,
      fg,
      textFont,
    );
  }
  if (id !== 18) {
    rect(c, ink, 0, 0, w, 64);
    label(
      c,
      "◀◀ GitWrapped  /  " + (demo ? "DEMO " : "") + d.year,
      22,
      43,
      w * 0.51,
      25,
      paper,
    );
    label(
      c,
      "@" + d.username,
      w - 22,
      43,
      w * 0.39,
      21,
      acid,
      textFont,
      "right",
    );
  }
  c.restore();
}
