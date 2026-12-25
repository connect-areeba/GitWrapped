"use client";
import { useEffect, useRef, useState } from "react";
import type { Recap } from "../../lib/types";
import { comparison, validPair, handle } from "../../lib/compare";
import { demoData } from "../../lib/demo";
import { mascot } from "../../lib/identity";
import { recordEvent } from "../../lib/metrics-client";

import { dressed, design, fingerprint } from "../../lib/design";
const vector = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

type Match = { pair: [Recap, Recap]; demo: boolean };
function character(id: number) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(mascot(id));
}

async function poster({ pair, demo }: Match) {
  const { people, rows, common } = comparison(...pair);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d")!;
  const { loadArt } = await import("../../lib/print");
  const art = await Promise.all(pair.map((d) => loadArt(d)));
  const ink = "#0B0B0F",
    paper = "#F7F5ED",
    colors = art.map((a) => a.profile.accent);
  function rectangle(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
  ) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function text(
    value: string,
    x: number,
    y: number,
    max: number,
    size: number,
    color = ink,
    big = false,
  ) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = big ? size + "px Anton" : "800 " + size + 'px "Inter Variable"';

    const natural = ctx.measureText(value).width;
    if (!big && natural > max)
      ctx.font =
        "800 " +
        Math.max(size * 0.62, (size * max) / natural) +
        'px "Inter Variable"';
    ctx.fillText(value, x, y, max);
  }
  rectangle(0, 0, 1080, 1350, ink);
  text(
    "◀◀ GitWrapped  /  " + pair[0].year + (demo ? "   •   DEMO" : ""),
    540,
    64,
    960,
    44,
    paper,
  );
  people.forEach(({ name, persona }, i) => {
    const x = 270 + i * 540;
    rectangle(10 + 535 * i, 100, 525, 460, colors[i]);

    const { profile, photo, trace, icon } = art[i];
    text("@" + name, x, 146, 470, 32);
    ctx.save();
    ctx.globalAlpha = 0.69;
    ctx.drawImage(trace, x - 170, 147, 340, 340);
    ctx.restore();
    ctx.drawImage(icon, x - 146, 164, 292, 292);
    if (photo) {
      const cx = x + (i ? 1 : -1) * 193;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, 208, 43, 0, 2 * Math.PI);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, 208, 39, 0, 2 * Math.PI);
      ctx.clip();
      ctx.drawImage(photo, cx - 39, 169, 78, 78);
      ctx.restore();
    }
    text(persona.name.toUpperCase(), x, 499, 460, 49, ink, true);
    text(profile.title, x, 541, 460, 29);
  });
  ctx.save();
  ctx.translate(540, 312);
  ctx.rotate(-0.14);
  rectangle(-80, -70, 160, 140, "#155BFF");
  text("VS", 0, 39, 130, 94, paper, true);
  ctx.restore();
  rows.forEach(({ title, values }, i) => {
    const y = 570 + 73 * i;
    rectangle(10, y, 1060, 70, paper);
    text(title, 540, y + 47, 360, 34);
    values.forEach((value, j) =>
      text(value, 186 + 708 * j, y + 51, 320, 43, ink, true),
    );
  });
  text(
    common.length
      ? "In common  /  " + common.join("  •  ")
      : "Two different paths through code",
    540,
    1280,
    1020,
    32,
    paper,
  );
  text(
    pair.some((d) => d.partial || d.stale)
      ? "Partial or cached results · Public activity"
      : "Public activity · Commit days and current repository languages",
    540,
    1324,
    1020,
    24,
    paper,
  );
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => {
      canvas.width = canvas.height = 0;
      if (b) resolve(b);
      else reject();
    }),
  );
}

function Result({ match }: { match: Match }) {
  const { pair, demo } = match;
  const { people, rows, common } = comparison(...pair);
  const [url, setURL] = useState("");
  const [notice, setNotice] = useState("");
  const [fallback, setFallback] = useState("");
  useEffect(() => {
    let closed = false,
      object = "";
    poster(match)
      .then((blob) => {
        if (!closed) setURL((object = URL.createObjectURL(blob)));
      })
      .catch(() => {
        if (!closed)
          setNotice("Poster unavailable. Share the comparison link instead.");
      });
    return () => {
      closed = true;
      if (object) URL.revokeObjectURL(object);
    };
  }, [match]);
  async function copy(native: boolean) {
    const link = location.href;
    if (native && navigator.share) {
      recordEvent("share_initiated", "compare:" + link);
      try {
        await navigator.share({ title: "Our GitWrapped", url: link });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setNotice("Comparison link copied.");
    } catch {
      setFallback(link);
    }
  }
  return (
    <section className="vs-result" aria-label="Comparison">
      {demo && <p className="vs-demo">DEMO · {pair[0].year}</p>}
      <div className="vs-pair">
        {people.map((p, i) => (
          <article
            key={p.name}
            style={{ backgroundColor: design(pair[i]).accent }}
          >
            <b>@{p.name}</b>
            <div className="vs-art">
              <img src={vector(fingerprint(pair[i]))} alt="" />
              <img src={vector(dressed(pair[i]))} alt="" />
              {pair[i].avatar?.startsWith(
                "https://avatars.githubusercontent.com/",
              ) && (
                <img
                  className="vs-photo"
                  src={pair[i].avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={(e) => (e.currentTarget.hidden = true)}
                />
              )}
            </div>
            <h2>{p.persona.name}</h2>
            <small>{design(pair[i]).title}</small>
          </article>
        ))}
        <strong aria-hidden="true">VS</strong>
      </div>
      <div className="vs-tools">
        {url && (
          <a
            download="GitWrapped-VS.png"
            href={url}
            onClick={() => recordEvent("card_downloaded", "compare:" + url)}
          >
            Save poster ↓
          </a>
        )}
        <button onClick={() => copy(true)}>Share ↗</button>
        <button onClick={() => copy(false)}>Copy link</button>
      </div>
      <div role="status">{notice}</div>
      {fallback && (
        <input
          readOnly
          aria-label="Comparison link"
          value={fallback}
          onFocus={(e) => e.target.select()}
        />
      )}
      {pair.some((d) => d.stale || d.partial) && (
        <p role="status">
          Some results are partial or from an earlier snapshot.
        </p>
      )}
      <dl>
        {rows.map((row) => (
          <div key={row.title}>
            <dt>{row.title}</dt>
            {row.values.map((value, i) => (
              <dd key={i} aria-label={people[i].name + " " + value}>
                {value}
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <p className="vs-common">
        {common.length
          ? "In common · " + common.join(" / ")
          : "No shared language found in this sample."}
      </p>
      <div className="vs-lists">
        {people.map((p, i) => (
          <div key={p.name} style={{ backgroundColor: design(pair[i]).accent }}>
            <b>@{p.name}</b>
            <p>{p.languages.join(", ") || "Languages unavailable"}</p>
            {p.badges.length ? (
              <details>
                <summary>Badges ({p.badges.length})</summary>
                {p.badges.map((b) => (
                  <p key={b.id}>{b.name}</p>
                ))}
              </details>
            ) : (
              <p>No badges yet</p>
            )}
          </div>
        ))}
      </div>
      <p>
        These counts describe public activity only. Contributions include
        commits, pull requests, reviews and issues. Days and months use UTC
        commits. Language counts group commits by current repository language. A
        dash means unavailable.
      </p>
    </section>
  );
}

export default function Compare({ year }: { year: number }) {
  const [names, setNames] = useState(["", ""]);
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  async function start(values: string[], demo: boolean) {
    request.current?.abort();
    const controller = (request.current = new AbortController());
    setError("");
    setMatch(null);
    setLoading(false);
    if (!demo && !validPair(values)) {
      setError("Enter two different GitHub usernames.");
      return;
    }
    async function load(name: string) {
      const response = await fetch(
        "/api/recap?username=" + encodeURIComponent(handle(name)),
        { signal: controller.signal },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          "@" + handle(name) + " · " + (data.error || "Try again."),
        );
      return data as Recap;
    }
    setLoading(true);
    try {
      const pair: [Recap, Recap] = demo
        ? [demoData(year), demoData(year, true)]
        : await Promise.all([load(values[0]), load(values[1])]);
      if (controller.signal.aborted) return;
      history.replaceState(
        null,
        "",
        demo
          ? "?demo=1"
          : "?" +
              new URLSearchParams({ a: pair[0].username, b: pair[1].username }),
      );
      setMatch({ pair, demo });
      recordEvent(
        "comparison_started",
        (demo ? "demo:" : "personal:") + year,
      );
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error ? e.message : "Could not compare accounts.",
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const pair = [q.get("a") || "", q.get("b") || ""];
    setNames(pair);
    if (q.get("demo") === "1" || pair.every(Boolean))
      void start(pair, q.get("demo") === "1");
    return () => request.current?.abort();
  }, []);
  return (
    <main className="vs">
      <div className="vs-wrap">
        <header>
          <a href="/">◀◀ GitWrapped</a>
          <b>{year} EDITION</b>
        </header>
        <h1>
          CODE <em>VS</em> CODE.
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void start(names, false);
          }}
        >
          {names.map((name, i) => (
            <input
              key={i}
              value={name}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              aria-label={"GitHub username " + (i + 1)}
              placeholder={i ? "@friend" : "@you"}
              onChange={(e) =>
                setNames(names.map((n, j) => (i === j ? e.target.value : n)))
              }
            />
          ))}
          <button disabled={loading}>
            {loading ? "Comparing…" : "Compare ↗"}
          </button>
        </form>
        <div className="vs-note">
          <span>Public GitHub activity</span>
          <button onClick={() => start([], true)}>Try a demo ▶</button>
        </div>
        {error && <p role="alert">{error}</p>}
        {match ? (
          <Result
            key={
              String(match.demo) + match.pair.map((d) => d.username).join("/")
            }
            match={match}
          />
        ) : (
          <div className="vs-idle" aria-hidden="true">
            <img src={character(1)} alt="" />
            <strong>VS</strong>
            <img src={character(2)} alt="" />
          </div>
        )}
      </div>
    </main>
  );
}
