import { useRef, useEffect, useState } from "react";
import type { Recap } from "../lib/types";
import { loadPreview } from "../lib/preview";
import { trophySVG } from "../lib/trophy";
import { awardCue } from "./Sound";
import Star from "./Star";
import "./award.css";

const previews = new WeakMap<Recap, Promise<HTMLImageElement | null>>();
export function prepareAward(data: Recap, demo: boolean) {
  const winner = data.award?.winner;
  if (demo || !winner) return Promise.resolve(null);
  let pending = previews.get(data);
  if (!pending) {
    pending = loadPreview(winner).catch(() => null);
    previews.set(data, pending);
  }
  return pending;
}
type Props = {
  onReadable?: (readable: boolean) => void;
  data: Recap;
  demo: boolean;
  paused: boolean;
  reduced: boolean;
  auto: boolean;
  poster: () => void;
  next: () => void;
};
export default function Award({
  data: d,
  onReadable,
  demo,
  paused,
  reduced,
  auto,
  poster,
  next,
}: Props) {
  const a = d.award,
    w = a?.winner;
  const [phase, set] = useState(reduced ? 4 : 0),
    [why, toggle] = useState(false);
  const elapsed = useRef(0),
    phaseClock = useRef(-1),
    finger = useRef<{ id: number; x: number; y: number } | null>(null),
    dragged = useRef(false),
    preview = useRef<HTMLDivElement>(null);
  const [dragging, drag] = useState(false),
    [landed, land] = useState(false);
  const [photo, save] = useState<HTMLImageElement | null>(null);
  const owner = w?.owner ?? d.repo?.split("/")[0],
    name = w?.name ?? d.repo?.split("/").pop() ?? "";
  const title = a?.title ?? "Most worked-on public project";
  const nominees = (a?.nominees ?? [])
    .slice(0, 3)
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
  const stats = [
    [w?.commits, "commits"],
    [w?.days, "days"],
    [w?.stars, "stars now"],
    [w?.forks, "forks"],
  ].filter((s) => s[0] != null);
  useEffect(() => {
    let active = true;
    if (w && !demo)
      prepareAward(d, demo).then((img) => {
        if (active) save(img);
      });
    return () => {
      active = false;
    };
  }, [d, w, demo]);
  useEffect(() => {
    onReadable?.(phase === 4 && (landed || reduced) && !why);
  }, [landed, why, reduced, phase, onReadable]);
  useEffect(() => {
    if (photo && preview.current) {
      photo.alt = "GitHub preview for " + name;
      preview.current.replaceChildren(photo);
    }
  }, [photo, phase, name, why]);
  useEffect(() => {
    if (reduced && phase < 4) {
      set(4);
      return;
    }
    if (paused || dragging || phase === 4 || (phase === 2 && !auto)) return;
    if (phaseClock.current !== phase) {
      elapsed.current = 0;
      phaseClock.current = phase;
    }
    const start = performance.now();
    const timer = setTimeout(
      () => {
        elapsed.current = 0;
        if (phase === 2) awardCue("open");
        if (phase === 3) awardCue("win");
        set(phase + 1);
      },
      Math.max(0, [900, 1100, 1100, 1100][phase] - elapsed.current),
    );
    return () => {
      clearTimeout(timer);
      elapsed.current += performance.now() - start;
    };
  }, [phase, auto, paused, reduced, dragging]);
  function resetSeal(el: HTMLButtonElement) {
    finger.current = null;
    drag(false);
    el.style.removeProperty("--seal-pull");
    el.style.removeProperty("--drag");
    delete el.dataset.held;
  }
  function open(skip = false) {
    if (phase === 4) return;
    if (skip) land(true);
    if (phase === 3 && skip) {
      set(4);
      awardCue("win");
      return;
    }
    if (phase === 3) return;
    elapsed.current = 0;
    awardCue(skip ? "win" : "open");
    set(skip ? 4 : 3);
  }
  const seed = Array.from(name).reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <section
      className="awards"
      data-long={name.length > 32 || (owner?.length ?? 0) > 22}
      data-phase={phase}
    >
      {!reduced && (
        <div className="gala" aria-hidden>
          <i className="goldDust" />
          <i className="velvet" />
          <i className="velvet" />
          {phase === 4 &&
            Array.from({ length: 16 }, (_, i) => (
              <b
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: 590 + ((i * 73) % 830) + "ms",
                  animationDuration: 1850 + ((i * 127) % 1200) + "ms",
                }}
              />
            ))}
        </div>
      )}
      <div className="marquee">✦　GitWrapped Awards　/　{d.year}　✦</div>
      {phase < 4 ? (
        <div className="ceremony">
          <h1 aria-live="polite">
            {phase < 1
              ? "Every project has a backstory."
              : phase === 1
                ? nominees.length > 1
                  ? "The nominees"
                  : "In the spotlight"
                : "And the honour goes to…"}
          </h1>
          {phase === 1 && (
            <div className="nominees" data-interactive>
              {nominees.map((n) => (
                <p key={n.id}>{n.fullName}</p>
              ))}
            </div>
          )}
          {phase >= 2 && (
            <button
              className="envelope"
              aria-label="Open golden envelope"
              aria-disabled={phase === 3}
              data-interactive=""
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0 || phase !== 2) return;
                dragged.current = false;
                drag(true);
                finger.current = {
                  x: e.clientX,
                  y: e.clientY,
                  id: e.pointerId,
                };
                e.currentTarget.dataset.held = "true";
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const f = finger.current;
                if (!f || e.pointerId !== f.id) return;
                const dx = e.clientX - f.x;
                const travel = Math.hypot(dx, e.clientY - f.y);
                if (travel > 9) dragged.current = true;
                e.currentTarget.style.setProperty(
                  "--seal-pull",
                  String(Math.min(1, travel / 78)),
                );
                e.currentTarget.style.setProperty(
                  "--drag",
                  Math.max(-24, Math.min(24, dx * 0.22)) + "px",
                );
              }}
              onPointerCancel={(e) => resetSeal(e.currentTarget)}
              onLostPointerCapture={(e) => resetSeal(e.currentTarget)}
              onPointerUp={(e) => {
                const f = finger.current;
                if (!f || e.pointerId !== f.id) return;
                resetSeal(e.currentTarget);
                if (Math.hypot(e.clientX - f.x, e.clientY - f.y) >= 32) {
                  dragged.current = true;
                  open();
                }
              }}
              onClick={(e) => {
                if (e.detail === 0 || !dragged.current) open();
              }}
            >
              <span aria-hidden>✦ {d.year} ✦</span>
              <b>GW</b>
            </button>
          )}
          {phase === 2 && <strong>Tap or pull the seal to reveal</strong>}
          <button className="skipAward" onClick={() => open(true)}>
            Skip to winner ↗
          </button>
        </div>
      ) : (
        <div className="laureate" aria-live="polite">
          <div className="awardHero">
            <div
              className="awardPrint"
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget) land(true);
              }}
              style={{ "--turn": (seed % 125) + "deg" } as React.CSSProperties}
            >
              {photo ? (
                <div ref={preview} />
              ) : (
                <>
                  <b>{name.slice(0, 2)}</b>
                  <span>{w?.language}</span>
                </>
              )}
              <small>{photo ? "GitHub preview" : "Generated poster"}</small>
            </div>
            <div className="trophy" aria-hidden>
              <img
                src={
                  "data:image/svg+xml;charset=utf-8," +
                  encodeURIComponent(trophySVG)
                }
                alt=""
              />
              <Star trophy stopped={paused || reduced} />
            </div>
          </div>
          <div className="awardInfo sceneText">
            <strong>{title}</strong>
            <small>{owner} /</small>
            <h1
              style={
                {
                  "--fit":
                    Math.max(
                      3.4,
                      Math.min(
                        15,
                        (92 / Math.max(1, name.length)) *
                          (name.length > 33 ? 4 : name.length > 16 ? 2 : 1),
                      ),
                    ) + "em",
                } as React.CSSProperties
              }
            >
              {name}
            </h1>
            {why ? (
              <div className="awardReasons" data-interactive tabIndex={0}>
                {a ? (
                  <>
                    <p>{a.reasons.join(" ")}</p>
                    <p>
                      {a.eligible} eligible · {a.confidence} confidence ·{" "}
                      {Math.round(100 * a.coverage)}% evidence coverage
                    </p>
                    {a.missing.length > 0 && (
                      <p>Unavailable · {a.missing.join(", ")}</p>
                    )}
                    {w?.description && <p>{w.description}</p>}
                  </>
                ) : (
                  <p>Based on visible public commit credits only.</p>
                )}
              </div>
            ) : (
              <>
                <div className="awardStats">
                  {stats.map(([n, k]) => (
                    <span key={k}>
                      <b>{n}</b>
                      {k}
                    </span>
                  ))}
                </div>
                <p>
                  {a?.reasons[0] ??
                    "The leading repository by visible commits."}
                </p>
                {w && w.days != null && w.days > 1 && (
                  <em>
                    You showed up for this one on {w.days} different days.
                  </em>
                )}
              </>
            )}
            <nav>
              {!demo && w && (
                <a
                  href={
                    "https://github.com/" +
                    encodeURIComponent(w.owner) +
                    "/" +
                    encodeURIComponent(w.name)
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  View repo ↗
                </a>
              )}
              <button aria-expanded={why} onClick={() => toggle(!why)}>
                {why ? "Back" : "Why this project?"}
              </button>
              <button onClick={poster}>Save &amp; share poster</button>
              <button onClick={next}>Continue →</button>
            </nav>
          </div>
        </div>
      )}
    </section>
  );
}
