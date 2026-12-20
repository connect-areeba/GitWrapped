"use client";

import { useEffect, useRef, useState } from "react";
import type { Recap } from "../lib/types";
import "./card.css";

const blue = "#1345ff";
const paper = "#fff5df";
const ink = "#10100e";
const scale = 3;
const symbols: Record<string, string> = {
  TypeScript: "TS",
  JavaScript: "JS",
  Python: "Py",
  Rust: "Rs",
  Ruby: "Rb",
  Java: "J",
  HTML: "<>",
  CSS: "#",
  Swift: "Sw",
  Kotlin: "Kt",
};

function drawCard(
  canvas: HTMLCanvasElement,
  data: Recap,
  demo: boolean,
  image: HTMLImageElement | null,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  function box(
    y: number,
    h: number,
    radius: number | number[] = 0,
    color = paper,
    x = 11,
    w = 318,
  ) {
    ctx!.fillStyle = color;
    ctx!.beginPath();
    ctx!.roundRect(x, y, w, h, radius);
    ctx!.fill();
  }
  function label(
    value: string,
    x: number,
    y: number,
    width: number,
    size = 26,
    color = ink,
    weight = 750,
  ) {
    ctx!.fillStyle = color;
    ctx!.font = `${weight} ${size}px "Inter Variable", Arial, sans-serif`;
    ctx!.letterSpacing = "-0.9px";
    const ratio = Math.min(1, width / ctx!.measureText(value).width);
    if (ratio < 1)
      ctx!.font = `${weight} ${Math.max(12, size * ratio)}px "Inter Variable", Arial, sans-serif`;
    ctx!.fillText(value, x, y, width);
  }
  box(0, 536, 0, blue, 0, 340);
  ctx.fillStyle = paper;
  ctx.fill(new Path2D("M14 32L38 16V48ZM38 32L62 16V48Z"));
  label("GitWrapped", 81, 42, 231, 30, paper, 900);
  box(63, 43, [8, 8, 0, 0]);
  const handle = `@${data.username}`;
  if (handle.length > 21) {
    label(handle.slice(0, 21), 23, 81, 220, 15);
    label(handle.slice(21), 23, 99, 220, 15);
  } else {
    label(handle, 23, 94, 216, 27, ink, 850);
  }
  label(String(data.year), 250, 94, 70, 26, ink, 850);
  box(108, 260, 6, "#ff610a");
  if (image) {
    ctx.save();
    ctx.clip();
    ctx.translate(170, 238);
    ctx.rotate(Math.PI / 60);
    const factor =
      1.07 * Math.max(318 / image.naturalWidth, 260 / image.naturalHeight);
    const w = image.naturalWidth * factor;
    const h = image.naturalHeight * factor;
    ctx.drawImage(image, -w / 2, -h / 2, w, h);
    ctx.restore();
  } else {
    label("{ * }", 57, 280, 226, 115, paper, 900);
  }
  if (demo) {
    box(119, 21, 4, ink, 22, 55);
    label("DEMO", 29, 134, 42, 13, paper, 850);
  }

  box(370, 47);
  box(419, 47);
  box(468, 49, [0, 0, 8, 8]);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = ink;
  ctx.stroke(
    new Path2D("M43 385L33 394L43 402M57 385L67 394L57 402M54 381L46 406"),
  );
  ctx.fillStyle = ink;
  ctx.fill(
    new Path2D(
      "M46 458C33 455 33 443 39 435Q39 441 43 441Q40 432 49 425Q49 433 56 437L57 431C68 443 64 455 54 458Q58 451 50 446Q44 451 46 458",
    ),
  );
  box(475, 34, 5, blue, 32, 36);
  label(
    data.language ? (symbols[data.language] ?? data.language.slice(0, 2)) : "★",
    38,
    504,
    25,
    20,
    paper,
    850,
  );
  label(
    `${data.commits.toLocaleString("en-US")} ${data.commits === 1 ? "commit" : "commits"}`,
    91,
    403,
    226,
  );
  label(`${data.streak} day streak`, 91, 452, 226);
  label(
    data.language ||
      `${data.activeDays} active ${data.activeDays === 1 ? "day" : "days"}`,
    91,
    502,
    226,
  );

  // Give the saved PNG the same grain as the printed card.
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const rgba = pixels.data;
  let seed = 42;
  for (let i = 0; i < rgba.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = (seed >>> 27) - 15;
    rgba[i] += grain;
    rgba[i + 1] += grain;
    rgba[i + 2] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
}

export default function Card({ data, demo }: { data: Recap; demo: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const target = canvas.current!;
    const image = new Image();
    image.src = "/computer.webp";
    let cancelled = false;
    let file = "";
    setUrl("");
    setFailed(false);
    async function prepare() {
      const [art] = await Promise.all([
        image
          .decode()
          .then(() => image)
          .catch(() => null),
        document.fonts.load('900 30px "Inter Variable"').catch(() => null),
        document.fonts.load('750 26px "Inter Variable"').catch(() => null),
      ]);
      if (cancelled) return;
      drawCard(target, data, demo, art);
      target.toBlob((blob) => {
        if (cancelled) return;
        if (!blob) return setFailed(true);
        file = URL.createObjectURL(blob);
        setUrl(file);
      });
    }
    const render = () =>
      prepare().catch(() => {
        if (!cancelled) setFailed(true);
      });
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          render();
        }
      },
      { rootMargin: "180px" },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      cancelled = true;
      if (file) URL.revokeObjectURL(file);
    };
  }, [data, demo]);

  return (
    <div className="gw-trading-card">
      <canvas
        ref={canvas}
        width={340 * scale}
        height={536 * scale}
        role="img"
        aria-label={`${demo ? "Demo " : ""}GitWrapped ${data.year} for @${data.username}. ${data.commits} commits, ${data.streak} day streak, ${data.language || data.activeDays + " active days"}.`}
      />
      {url ? (
        <a
          href={url}
          download={`GitWrapped-${data.username}-${data.year}.png`}

          onClick={(event) => event.stopPropagation()}
        >
          Save card ↓
        </a>
      ) : (
        <button disabled>
          {failed ? "Save unavailable" : "Preparing card…"}
        </button>
      )}
    </div>
  );
}
