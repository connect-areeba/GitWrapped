import { aura } from "./aura";
import { earned, mascot, personality } from "./identity";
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
export async function loadArt(d: Recap) {
  const p = personality(d);
  const avatar = async () => {
    if (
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
  const [orb, icon, photo] = await Promise.all([
    svgImage(aura(d)),
    svgImage(mascot(p.id)),
    Promise.race([
      avatar().catch(() => null),
      new Promise<null>((r) => setTimeout(() => r(null), 1800)),
    ]),
    document.fonts.load("400 68px " + displayFont),
    document.fonts.load("850 48px " + textFont),
  ]);
  return { orb, icon, photo, p, award: earned(d)[0] };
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
export function drawCard(
  c: C,
  d: Recap,
  art: Art,
  theme: number,
  demo: boolean,
) {
  const { p, orb, icon, award, photo } = art;
  const [frame, bg, fg, accent] = [
    [blue, paper, ink, acid],
    [ink, "#e6edff", ink, "#bfccff"],
    ["#29ff84", "#00170d", "#44ff85", ink],
    ["#ff48b0", "#260661", "#fff4d4", "#ffdb21"],
    ["#6827e6", "#230844", "#fff7fb", "#9cffe5"],
  ][theme];
  const mono = theme === 2 || theme === 3 ? "monospace" : textFont;
  const chrome = theme === 1,
    holo = theme === 4;
  const foil = chrome
    ? ["#dee4f4", "#535469", "#fff", "#788495", "#f3f4fa", "#4f5d72", "#eff0fa"]
    : ["#ff92ed", "#91fff4", "#fdf49f", "#ddabff", "#9cf9ff"];
  const edge = chrome || holo ? gradient(c, foil) : frame;
  const brand = chrome || holo || theme === 2 ? ink : paper;
  rect(c, edge, 0, 0, 640, 1000);
  rect(c, bg, 16, 83, 608, 901);
  label(
    c,
    theme === 2 ? ">_ GitWrapped" : "◀◀ GitWrapped",
    28,
    59,
    429,
    47,
    brand,
    mono,
  );
  label(
    c,
    (demo ? "DEMO " : "") + d.year,
    610,
    57,
    180,
    38,
    brand,
    mono,
    "right",
  );
  const handle = "@" + d.username;
  label(
    c,
    handle,
    35,
    141,
    photo ? 500 : 565,
    handle.length > 24 ? 30 : 44,
    fg,
    mono,
  );
  if (photo) c.drawImage(photo, 547, 90, 64, 64);
  c.save();
  if (chrome) c.filter = "grayscale(100%)";
  picture(c, orb, 16, 164, 608, 392);
  c.restore();
  if (theme === 2)
    for (let i = 164; i < 556; i += 8) rect(c, "#00ff8826", 16, i, 608, 3);
  if (theme === 3)
    for (let i = 0; i < 38; i++)
      for (let j = 0; j < 2; j++)
        rect(c, (i + j) % 2 ? accent : ink, 16 + i * 16, 164 + j * 376, 16, 16);
  if (holo) {
    c.save();
    c.globalAlpha = 0.28;
    rect(c, edge, 16, 164, 608, 392);
    c.restore();
  }
  c.save();
  c.shadowBlur = 18;
  c.shadowColor = "#12002f88";
  c.shadowOffsetY = 12;
  c.drawImage(icon, 132, 169, 376, 376);
  c.restore();
  rect(c, accent, 16, 556, 608, 103);
  label(
    c,
    p.name.toUpperCase(),
    320,
    634,
    559,
    74,
    theme === 2 ? fg : ink,
    theme === 2 || theme === 3 ? mono : displayFont,
    "center",
  );
  const stats = [
    [d.commits, "COMMITS"],
    [d.streak, "STREAK · DAYS"],
    [d.activeDays, "ACTIVE DAYS"],
  ];
  stats.forEach(([n, s], i) => {
    label(
      c,
      Number(n).toLocaleString("en-US"),
      118 + i * 202,
      729,
      183,
      61,
      fg,
      displayFont,
      "center",
    );
    label(c, String(s), 118 + i * 202, 766, 185, 23, fg, mono, "center");
  });
  rect(c, fg, 33, 786, 574, 4);
  label(c, "SKILL", 34, 839, 123, 27, fg, mono);
  label(c, p.ability, 166, 839, 432, 33, fg, mono);
  label(c, "BADGE", 34, 897, 123, 27, fg, mono);
  label(c, award?.name ?? "First unlock pending", 166, 897, 432, 33, fg, mono);
  const spark = 10 + ((d.commits * 11 + p.id) % 90),
    drift = 10 + ((d.activeDays * 3 + d.streak) % 90);
  rect(c, edge, 28, 922, 584, 51);
  label(
    c,
    "PLAY STATS   •   SPARK " + spark + "   /   DRIFT " + drift,
    320,
    957,
    552,
    25,
    brand,
    mono,
    "center",
  );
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
  label(c, "@" + d.username, 35, 123, 565, 35, paper);
  const px = landscape ? 861 : 320,
    py = landscape ? 307 : 289;
  c.save();
  c.translate(px, py);
  c.rotate(0.14 * Math.sin(2 * Math.PI * t));
  c.scale(1 + 0.1 * Math.sin(Math.PI * t), 1 + 0.1 * Math.sin(Math.PI * t));
  const side = landscape ? 360 : 254;
  c.drawImage(art.icon, -side / 2, -side / 2, side, side);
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
  const value = lines(c, scene.value, 575, 102, displayFont, 2);
  value.forEach((s, i) =>
    label(
      c,
      s,
      x,
      y + 118 + i * 103 - (value.length - 1) * 22,
      575,
      103,
      paper,
      displayFont,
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
) {
  const { width: w, height: h } = c.canvas;
  if (mode === "scene") return drawScene(c, d, art, scene, demo);
  picture(c, art.orb, 0, 0, w, h);
  if (mode === "aura") return;
  const scale = Math.min(w / 640, h / 1000) * (w / h === 0.64 ? 1 : 0.91);
  c.save();
  c.translate((w - 640 * scale) / 2, (h - 1000 * scale) / 2);
  c.scale(scale, scale);
  c.shadowBlur = 40;
  c.shadowColor = "#12002fa0";
  rect(c, ink, 0, 0, 640, 1000);
  c.shadowBlur = 0;
  drawCard(c, d, art, theme, demo);
  c.restore();
}
