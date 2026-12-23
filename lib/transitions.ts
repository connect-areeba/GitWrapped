import { order } from "./chapters";
import type { Scene } from "./scenes";
import type { Recap } from "./types";

const cuts = [
  ["pixels", 1350],
  ["tunnel", 760],
  ["liquid", 820],
  ["page", 820],
  ["domino", 880],
  ["tear", 780],
  ["night", 880],
  ["wax", 860],
  ["fold", 840],
  ["branch", 800],
  ["stars", 880],
  ["terminal", 780],
  ["split", 780],
  ["velvet", 1120],
  ["gold", 900],
  ["spiral", 860],
  ["wave", 1150],
  ["assemble", 1850],
] as const;
export type Quality = "low" | "medium" | "high";
export function transitionPair(from: number, to: number) {
  const ids: readonly number[] = order;
  const a = ids.indexOf(from),
    b = ids.indexOf(to);
  const [kind, duration] =
    a >= 0 && b >= 0 && Math.abs(a - b) === 1
      ? cuts[Math.min(a, b)]
      : (["iris", 720] as const);
  return { from, to, reverse: a > b, kind, duration };
}
export const transitionDuration = (from: number, to: number) =>
  transitionPair(from, to).duration;
export type TransitionArt = {
  photo?: HTMLImageElement | null;
  icon?: HTMLImageElement;
  trace?: HTMLImageElement;
  medals?: HTMLImageElement[];
  cover?: HTMLImageElement | null;
  repo?: string | null;
};
const tau = Math.PI * 2,
  clamp = (x: number) => Math.min(1, Math.max(0, x));
const paper = "#fff6df",
  ink = "#0d0b19",
  pink = "#ff49af",
  gold = "#ffd346",
  lime = "#ceff00",
  cyan = "#52f7ff",
  blue = "#155bff";
const palette = [lime, pink, cyan, gold, paper];
const ready = (img?: HTMLImageElement | null): img is HTMLImageElement =>
  !!img?.complete && img.naturalWidth > 0;

// No timers or mutable particle state. A cancelled gesture retraces the same path.
export function paintTravel(
  c: CanvasRenderingContext2D,
  from: Scene,
  to: Scene,
  d: Recap,
  travel: number,
  art: TransitionArt,
  quality: Quality = "medium",
) {
  if (!(travel > 0 && travel < 1)) return;
  const { kind, reverse } = transitionPair(from.id, to.id);
  const p = reverse ? 1 - travel : travel;
  const rise = Math.sin(Math.PI * p),
    alpha = clamp(rise * 1.65);
  const a = reverse ? to : from,
    b = reverse ? from : to;
  const unit = Math.min(c.canvas.width, c.canvas.height) / 400;
  const w = c.canvas.width / unit,
    h = c.canvas.height / unit;
  const n = quality === "low" ? 12 : quality === "medium" ? 24 : 40;
  const fill = (
    color: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  };
  const dot = (color: string, x: number, y: number, r: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  const label = (
    text: string,
    x: number,
    y: number,
    size: number,
    color: string,
    max = 340,
  ) => {
    c.font = size + "px Anton, Impact, sans-serif";
    c.fillStyle = color;
    c.fillText(text, x, y, max);
  };
  function aglow(color: string, r: number, x = 0, y = 0) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function vinyl(r: number) {
    dot(ink, 0, 0, r);
    c.strokeStyle = "#676471";
    c.lineWidth = 0.8;
    for (let i = 4; i <= 10; i++) {
      c.beginPath();
      c.arc(0, 0, (r * i) / 10, 0, tau);
      c.stroke();
    }
    dot(pink, 0, 0, r * 0.34);
    dot(paper, 0, 0, r * 0.05);
  }
  c.save();
  c.translate(c.canvas.width / 2, c.canvas.height / 2);
  c.scale(unit, unit);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.globalAlpha = rise * 0.68;
  fill(ink, -w / 2, -h / 2, w, h);
  c.globalAlpha = alpha;
  switch (kind) {
    case "pixels": {
      const img = ready(art.photo) ? art.photo : art.icon;
      const days = d.daily?.length ? d.daily : d.months;
      const cols = Math.ceil(days.length / 7),
        size = Math.min(21, 352 / cols);
      const radius = quality === "low" ? 4 : 8;
      const step = radius * 2;
      const smooth = (t: number) => {
        const u = clamp(t);
        return u * u * (3 - 2 * u);
      };
      const morph = smooth((p - 0.1) / 0.78);
      const imgFade = 1 - smooth((p - 0.24) / 0.34);
      const gridFade = smooth((p - 0.18) / 0.38);

      // Warm cinematic spotlight bridging Hello World into the contribution mosaic
      aglow("#ceff0038", 180 + 90 * rise, 0, 0);
      aglow("#52f7ff26", 140 * rise, (p - 0.5) * 140, -30);

      for (let i = 0; i < days.length; i++) {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const u = i % step,
          v = Math.floor(i / step) % step;
        // Ordered left-to-right wave stagger instead of random scatter
        const colFrac = cols > 1 ? col / (cols - 1) : 0;
        const localM = smooth((morph - colFrac * 0.24) / 0.76);
        const startX = ((u + 0.5) / step - 0.5) * 156;
        const startY = ((v + 0.5) / step - 0.5) * 156;
        const endX = (col - cols / 2 + 0.5) * size;
        const endY = (row - 3) * size * 1.48;
        const arcY = -Math.sin(Math.PI * localM) * 18;
        const x = startX + (endX - startX) * localM;
        const y = startY + (endY - startY) * localM + arcY;
        const s = (156 / step) * (1 - localM) + (size - 1.2) * localM;

        if (imgFade > 0.01 && i < step * step && ready(img)) {
          c.save();
          c.globalAlpha = alpha * imgFade;
          c.drawImage(
            img,
            (u * img.naturalWidth) / step,
            (v * img.naturalHeight) / step,
            img.naturalWidth / step,
            img.naturalHeight / step,
            x - s / 2,
            y - s / 2,
            s,
            s,
          );
          c.restore();
        }
        if (gridFade > 0.01) {
          c.save();
          c.globalAlpha = alpha * gridFade;
          fill(
            days[i] ? (days[i] > 2 ? lime : cyan) : "#34305b",
            x - s / 2,
            y - s / 2,
            s,
            s,
          );
          c.restore();
        }
      }
      // Subtle year headline bridge before The Big Number arrives
      const titleAlpha = Math.sin(Math.PI * clamp((p - 0.28) / 0.62));
      if (titleAlpha > 0.01) {
        c.save();
        c.globalAlpha = alpha * titleAlpha * 0.9;
        label(String(d.year), 0, -112 + (1 - morph) * 14, 34, paper, 200);
        c.restore();
      }
      break;
    }
    case "tunnel": {
      c.rotate((p - 0.5) * 0.42);
      for (let i = 0; i < 4; i++) {
        const size = 35 * Math.exp(5 * p - i * 1.14);
        if (size < 10) continue;
        c.font = size + "px Anton, Impact, sans-serif";
        c.lineWidth = 1.8;
        c.strokeStyle = i % 2 ? lime : paper;
        c.strokeText(a.value, 0, 0);
      }
      break;
    }
    case "liquid": {
      for (let i = -2; i <= 2; i++) {
        c.save();
        c.translate(0, i * 48);
        c.rotate(0.2 * Math.sin(i + p * tau));
        c.beginPath();
        c.moveTo(-w / 2, 0);
        c.bezierCurveTo(-90, 180 * rise, 90, -180 * rise, w / 2, 0);
        c.lineWidth = 36 * rise;
        c.strokeStyle = palette[i + 2];
        c.stroke();
        label(i === 0 ? a.value : b.value, 0, 0, 24, ink);
        c.restore();
      }
      break;
    }
    case "page": {
      for (let i = 3; i >= 0; i--) {
        const turn = clamp(1.75 * p - 0.23 * i);
        const fold = Math.cos(Math.PI * turn);
        c.save();
        c.translate((i - 1.5) * 18, 0);
        c.rotate((i - 1.5) * 0.08 * (1 - p));
        c.scale(fold, 1);
        fill(palette[i], -120, -145, 240, 290);
        fill(ink, -108, -130, 216, 4);
        fill(ink, -108, -118, 216, 2);
        c.save();
        if (fold < 0) c.scale(-1, 1);
        label(turn < 0.5 ? a.value : b.value, 0, 8, 34, ink, 200);
        c.restore();
        c.restore();
      }
      break;
    }
    case "domino": {
      for (let i = 0; i < 14; i++) {
        const t = clamp(2 * p - i / 14);
        c.save();
        c.translate(-154 + i * 23, Math.sin(i * 0.63) * rise * 76);
        c.rotate(1.56 * t);
        fill(i % 2 ? lime : paper, -10, -76, 20, 76);
        fill(ink, -10, -41, 20, 2);
        dot(ink, 0, -60, 4);
        dot(ink, 0, -20, 4);
        c.restore();
      }
      break;
    }
    case "tear": {
      for (const sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        c.translate(-p * p * w * 0.46, 0);
        c.beginPath();
        c.moveTo(-w / 2, -h / 2);
        for (let j = 0; j <= 48; j++)
          c.lineTo(
            Math.sin(j * 24.19) * 9 + (j - 24) * 1.4,
            h * (j / 48 - 0.5),
          );
        c.lineTo(-w / 2, h / 2);
        c.closePath();
        c.fillStyle = sign === 1 ? "#ff5316" : lime;
        c.fill();
        c.lineWidth = 7;
        c.strokeStyle = paper;
        c.stroke();
        c.restore();
      }
      break;
    }
    case "night": {
      c.globalAlpha = rise * 0.88;
      fill("#08124f", -w / 2, -h / 2, w, h);
      for (let i = 0; i < n; i++)
        dot(
          paper,
          (Math.sin(i * 17) * w) / 2,
          (Math.sin(i * 11) * h) / 2,
          2 * p,
        );
      const x = (p - 0.5) * w,
        y = 85 - 178 * rise;
      aglow("#ffe980aa", 124, x, y);
      dot(p < 0.5 ? gold : paper, x, y, 61);
      dot("#08124f", x - 134 * (1 - p), y - 27, 53 * p);
      break;
    }
    case "wax": {
      c.rotate(p * p * tau * 1.8);
      const r = 70 + p * 92;
      vinyl(r);
      for (let j = 0; j < 12; j++) {
        c.rotate(tau / 12);
        fill(j % 3 ? paper : lime, -2, -r + 7, 4, 13);
      }
      fill(paper, -3, -r * 0.7, 6, r * 0.7);
      fill(lime, -3, -3, r * 0.48, 6);
      break;
    }
    case "fold": {
      const text = a.value.toUpperCase();
      for (let i = 0; i < text.length; i++) {
        const height = 65 + rise * (30 + ((i * 47) % 123));
        const width = 330 / text.length;
        c.save();
        c.translate((i + 0.5 - text.length / 2) * width, 80);
        c.transform(1, i % 2 ? -0.35 * rise : 0.35 * rise, 0, 1, 0, 0);
        fill(i % 2 ? pink : lime, -width / 2, -height, width, height);
        label(text[i], 0, -height / 2, height * 0.81, ink, width * 0.9);
        c.restore();
      }
      break;
    }
    case "branch":
    case "stars":
    case "terminal": {
      const net = kind === "branch",
        sky = kind === "stars";
      c.strokeStyle = sky ? paper : cyan;
      c.lineWidth = 1.5;
      let px = 0,
        py = 0;
      for (let i = 0; i < n; i++) {
        const angle = i * 2.4 + p * 0.45;
        const r = (40 + ((i * 67) % 160)) * (sky ? 1.42 - p * 0.6 : 1);
        const x = net ? (i / n - 0.5) * 345 : Math.cos(angle) * r;
        const y = net ? Math.sin(i * 1.6) * 105 * p : Math.sin(angle) * r;
        if (net) fill(blue, x - 6, y, 12, (142 - y) * (1 - p));
        if (net || sky) {
          c.globalAlpha = alpha * 0.52;
          c.beginPath();
          c.moveTo(px, py);
          if (net) c.lineTo(x, py);
          c.lineTo(x, y);
          c.stroke();
          c.globalAlpha = alpha;
          dot(net ? lime : paper, x, y, net ? 6 : 2);
          if (sky) label("✦", x, y, 10 + 20 * p, gold);
        } else {
          const target = ((i % 8) - 3.5) * 36;
          label(
            p < 0.34 ? "✦" : "{_>;+@#}"[i % 8],
            x * (1 - p) + target * p,
            y * (1 - p) + (Math.floor(i / 8) - 1) * 42 * p,
            26,
            p < 0.34 ? gold : lime,
          );
        }
        px = x;
        py = y;
      }
      break;
    }
    case "split": {
      for (let i = -6; i <= 6; i++) {
        const x =
          (i % 2 === 0 ? 1 : -1) * rise * (w * 0.37 + Math.sin(i * 6) * 50);
        fill(i % 2 === 0 ? pink : cyan, x - w * 0.5, (i * h) / 12, w, h / 24);
      }
      label(String(d.year - 1), -88, 0, 68, paper, 145);
      label(String(d.year), 88, 0, 68, lime, 145);
      break;
    }
    case "velvet": {
      const width = clamp(rise * 1.15) * w * 0.505;
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        c.translate(-w * 0.5, 0);
        const g = c.createLinearGradient(0, 0, width, 0);
        for (let i = 0; i <= 36; i++)
          g.addColorStop(
            i / 36,
            ["#31081e", "#860f32", "#aa2841", "#6c0c28"][i % 4],
          );
        c.fillStyle = g;
        c.fillRect(0, -h / 2, width, h);
        fill(gold, width - 5, -h / 2, 3, h);
        c.restore();
      }
      aglow("#ffc54b90", w * 0.37, Math.sin(p * tau) * 100, -78);
      for (let i = 0; i < n; i++)
        dot(
          gold,
          Math.sin(i * 1.73) * w * 0.42,
          Math.sin(i * 2.7) * h * 0.46 - p * 60,
          (i % 3) + 0.5,
        );
      break;
    }
    case "gold":
    case "spiral": {
      const spin = kind === "spiral";
      if (spin) {
        c.save();
        c.rotate(6 * p);
        vinyl(154 * p);
        c.restore();
      }
      for (let i = 0; i < n; i++) {
        const angle = i * 2.4 + p * (spin ? 4 : 0.5),
          r = spin ? 190 - 145 * p : 155 * rise;
        c.save();
        c.translate(
          Math.cos(angle) * r,
          Math.sin(angle) * r + (spin ? 0 : (p - 0.45) * 170),
        );
        c.rotate(p * 5 + i);
        const m = art.medals?.[i];
        const s = 63 * (spin ? 1 - p : p);
        if (ready(m)) c.drawImage(m, -s / 2, -s / 2, s, s);
        else
          fill(
            spin ? palette[i % 5] : gold,
            -6,
            -12,
            12,
            24 * Math.sin(i + p * tau),
          );
        c.restore();
      }
      break;
    }
    case "wave": {
      const wave = d.daily?.length ? d.daily : d.months;
      const smooth = (t: number) => {
        const u = clamp(t);
        return u * u * (3 - 2 * u);
      };
      const reveal = smooth((p - 0.14) / 0.72);
      aglow("#52f7ff30", 170 * rise, 0, 0);
      for (let i = 0; i < 64; i++) {
        const v = wave[Math.floor((i / 64) * wave.length)] || 0;
        const amp = 1 - reveal * 0.35;
        const y =
          (18 + (v % 68)) * amp * (0.76 + 0.24 * Math.sin(i * 0.45 + p * tau));
        fill(i % 2 ? cyan : pink, (i - 32) * 5, -y, 4, 2 * y);
      }
      if (ready(art.icon) && reveal > 0.01) {
        c.save();
        c.globalAlpha = alpha * reveal;
        c.beginPath();
        c.rect(-140, -140, 280 * reveal, 280);
        c.clip();
        c.drawImage(art.icon, -140, -140, 280, 280);
        c.restore();
      }
      break;
    }
    case "assemble": {
      const smooth = (t: number) => {
        const u = clamp(t);
        return u * u * (3 - 2 * u);
      };
      // Stage 1: Ceremonial spotlight & sealed pack silhouette buildup
      const stage1 = smooth(p / 0.42);
      // Stage 2: Year artifacts glide smoothly into the collector's silhouette
      const stage2 = smooth((p - 0.24) / 0.54);
      // Stage 3: Luminous foil seal sweep before the sealed pack arrives
      const stage3 = smooth((p - 0.68) / 0.32);

      aglow("#ffd34655", 160 + 110 * stage1, 0, -10);
      aglow("#ceff0038", 130 * rise, 0, 30);

      const size = 204 * (0.76 + stage1 * 0.24);
      const cw = size,
        ch = size * 1.48;

      // Subtle golden border & dark sealed card silhouette (no premature full card reveal)
      c.save();
      c.globalAlpha = alpha * (0.35 + 0.65 * stage1);
      fill(gold, -cw * 0.515, -ch * 0.51, cw * 1.03, ch * 1.02);
      fill(ink, -cw * 0.485, -ch * 0.49, cw * 0.97, ch * 0.98);
      c.restore();

      const pieces = [
        art.icon,
        art.trace,
        art.cover,
        ...(art.medals || []).slice(0, 3),
      ];
      for (let i = pieces.length - 1; i >= 0; i--) {
        const m = pieces[i];
        const stagger = smooth((stage2 - i * 0.06) / 0.7);
        const startDist = 175 * (1 - stagger);
        const angle = -Math.PI * 0.5 + (i - 2.5) * 0.55;
        const targetX = i >= 3 ? (i - 4) * 48 : 0;
        const targetY = i === 2 ? 106 : i >= 3 ? 62 : -22;
        const x = targetX + Math.cos(angle) * startDist;
        const y = targetY + Math.sin(angle) * startDist;
        c.save();
        // Fade pieces smoothly into the sealed silhouette during Stage 3 so the pack feels sealed
        c.globalAlpha = alpha * stagger * (1 - stage3 * 0.55);
        if (i === 2) {
          if (ready(m)) c.drawImage(m, x - 51, y - 24, 102, 48);
          else if (art.repo) {
            fill(gold, x - 66, y - 14, 132, 28);
            label(art.repo.split("/").pop() || "", x, y, 17, ink, 123);
          }
        } else if (ready(m)) {
          const s = i === 0 ? 114 : i === 1 ? 144 : 44;
          c.drawImage(m, x - s / 2, y - s / 2, s, s);
        }
        c.restore();
      }

      // Year & commit crest
      c.save();
      c.globalAlpha = alpha * stage1;
      label(String(d.year), 0, -ch * 0.37, 26, lime, cw * 0.8);
      c.restore();

      // Luminous foil seal glint sweeping cleanly across the sealed pack silhouette
      const glintX = -cw * 0.9 + (stage2 * 0.6 + stage3 * 1.2) * cw * 1.2;
      aglow("#fffde3b8", 92, glintX, -20);
      break;
    }
    case "iris": {
      c.strokeStyle = b.direction?.accent || b.color;
      c.lineWidth = rise * 60;
      c.beginPath();
      c.arc(0, 0, Math.hypot(w, h) * p * 0.5, 0, tau);
      c.stroke();
      break;
    }
  }
  c.restore();
}
