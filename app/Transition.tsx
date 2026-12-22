"use client";
import { useLayoutEffect, useRef } from "react";
import { dressed, fingerprint } from "../lib/design";
import { earned, badge } from "../lib/identity";
import type { Scene } from "../lib/scenes";
import type { Recap } from "../lib/types";
import {
  paintTravel,
  transitionPair,
  type Quality,
  type TransitionArt,
} from "../lib/transitions";
import "./transition.css";

const painters = new WeakMap<HTMLElement, (progress: number) => void>();
export function drawTravel(stage: HTMLElement, progress: number) {
  painters.get(stage)?.(progress);
}

function image(markup: string) {
  const img = new Image();
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(markup.replace(/<style[\s\S]*?<\/style>/gi, ""));
  return img;
}

const cache = new WeakMap<Recap, Map<string, TransitionArt>>();
function resources(data: Recap, from: number, to: number) {
  const { kind } = transitionPair(from, to);
  let map = cache.get(data);
  if (!map) {
    map = new Map();
    cache.set(data, map);
  }
  const prior = map.get(kind);
  if (prior) return prior;
  const art: TransitionArt = {};
  if (kind === "pixels") {
    art.photo = null;
    if (!art.photo) art.icon = image(dressed(data));
  }
  if (["wave", "assemble"].includes(kind)) art.icon = image(dressed(data));
  if (kind === "assemble") {
    art.trace = image(fingerprint(data));
    art.repo =
      data.award?.winner.fullName ??
      (data.award === undefined ? data.repo : null);
  }
  if (["spiral", "gold", "assemble"].includes(kind))
    art.medals = earned(data)
      .slice(0, 6)
      .map((b) => image(badge(b.id)));

  map.set(kind, art);
  return art;
}
export async function prepareTravel(data: Recap, from: number, to: number) {
  const art = resources(data, from, to);
  await Promise.allSettled(
    [art.icon, art.trace, ...(art.medals ?? [])].map((img) => img?.decode()),
  );
}
export default function Transition({
  from,
  to,
  data,
  quality,
}: {
  from: Scene;
  to: Scene;
  data: Recap;
  quality: Quality;
  reverse: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { kind } = transitionPair(from.id, to.id);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const stage = canvas.closest<HTMLElement>(".stage");
    const ctx = canvas.getContext("2d");
    if (!stage || !ctx) return;
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      quality === "high" ? 1.6 : quality === "medium" ? 1.15 : 0.8,
    );
    const art = resources(data, from.id, to.id);
    if (kind === "pixels")
      art.photo = stage.querySelector<HTMLImageElement>(".intro-ring img");
    let current = -1;
    function paint(p: number, force = false) {
      if (!force && Math.abs(p - current) < 1e-4) return;
      current = p;
      ctx!.clearRect(0, 0, canvas.width, canvas.height);
      paintTravel(ctx!, from, to, data, p, art, quality);
    }
    function resize() {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      paint(current < 0 ? 0 : current, true);
    }
    painters.set(stage, paint);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      painters.delete(stage);
      canvas.width = canvas.height = 0;
    };
  }, [from, to, data, quality, kind]);
  return (
    <canvas
      ref={ref}
      className="travelFx"
      aria-hidden="true"
      data-effect={kind}
    />
  );
}
