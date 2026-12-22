"use client";
import { useEffect, useState } from "react";
import type { Recap } from "../lib/types";
import { earned, badge, type Badge } from "../lib/identity";
import "./collection.css";

const icon = (id: number) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(badge(id));

function Prize({ item, data }: { item: Badge; data: Recap }) {
  const [src, setSrc] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    async function draw() {
      const image = new Image();
      image.src = icon(item.id);
      await Promise.all([image.decode(), document.fonts.ready]);
      if (!active) return;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1080;
      const c = canvas.getContext("2d")!;
      c.fillStyle = "#7047ff";
      c.fillRect(0, 0, 1080, 1080);
      c.fillStyle = "#f7f5ed";
      c.textAlign = "center";
      c.font = '800 47px "Inter Variable", sans-serif';
      c.fillText(
        "GitWrapped   /   " + data.year + "   /   " + item.rarity,
        540,
        91,
        970,
      );
      c.drawImage(image, 206, 100, 668, 668);
      c.fillStyle = "#ceff00";
      c.font = "400 117px Anton, sans-serif";
      c.fillText(item.name.toUpperCase(), 540, 872, 960);
      c.fillStyle = "#f7f5ed";
      c.font = '800 53px "Inter Variable", sans-serif';
      c.fillText("@" + data.username, 540, 996, 960);
      const url = canvas.toDataURL();
      canvas.width = canvas.height = 0;
      setSrc(url);
    }
    draw().catch(() => {
      if (active) setError(true);
    });
    return () => {
      active = false;
    };
  }, [data, item.id, item.name, item.rarity]);
  return (
    <article>
      <strong>{item.name}</strong>
      <p>
        {item.rarity} · {item.description}
      </p>
      <a
        aria-disabled={!src && !error}
        href={error ? icon(item.id) : src || undefined}
        download={"GitWrapped-" + item.id + (error ? ".svg" : ".png")}
      >
        {error ? "Save SVG" : src ? "Save badge ↓" : "Preparing…"}
      </a>
    </article>
  );
}

export default function Collection({
  data,
  initial = 0,
}: {
  data: Recap;
  initial?: number;
}) {
  const items = earned(data);
  const [id, choose] = useState(initial);
  if (!items.length)
    return <p>No badges unlocked from this public activity yet.</p>;
  return (
    <div className="medals">
      <Prize key={items[id].id} item={items[id]} data={data} />
      <p>{items.length} unlocked · Rarity labels are just for fun.</p>
      <div>
        {items.map((a, i) => (
          <button
            key={a.id}
            aria-pressed={i === id}
            onClick={() => choose(i)}
            style={{ animationDelay: Math.min(i, 10) * 40 + "ms" }}
            aria-label={a.name + ". " + a.description}
          >
            <img src={icon(a.id)} alt="" />
            {a.name}
          </button>
        ))}
      </div>
    </div>
  );
}
