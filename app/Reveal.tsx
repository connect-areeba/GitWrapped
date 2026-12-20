"use client";
import { useRef, useEffect, useState, type PointerEvent } from "react";
import type { Recap } from "../lib/types";
import { loadArt, drawCard } from "../lib/print";
import "./studio.css";

export default function Reveal({ data, demo }: { data: Recap; demo: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    let disposed = false;
    loadArt(data)
      .then((art) => {
        if (disposed) return;
        const ctx = canvas.current!.getContext("2d")!;
        ctx.setTransform(1.8, 0, 0, 1.8, 0, 0);
        drawCard(ctx, data, art, 0, demo);
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
    };
  }, [data, demo]);
  function tilt(e: PointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = e.currentTarget,
      box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width,
      y = (e.clientY - box.top) / box.height;
    card.style.transform =
      "perspective(900px) rotateX(" +
      (0.5 - y) * 22 +
      "deg) rotateY(" +
      (x - 0.5) * 30 +
      "deg)";
    card.style.setProperty("--shine", x * 100 + "%");
  }
  function reset(e: PointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    e.currentTarget.style.removeProperty("transform");
    e.currentTarget.style.removeProperty("--shine");
  }
  return (
    <div
      className="gw-reveal"
      data-interactive=""
      onPointerDown={tilt}
      onPointerMove={tilt}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={reset}
      onClick={(e) => e.stopPropagation()}
    >
      {error ? (
        <p>Card preview unavailable. Try exporting again.</p>
      ) : (
        <canvas
          width={1152}
          height={1800}
          role="img"
          aria-label={
            "GitWrapped card for @" +
            data.username +
            " · " +
            data.commits +
            " commits · " +
            data.streak +
            " day streak"
          }
          ref={canvas}
        />
      )}
    </div>
  );
}
