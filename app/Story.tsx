"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import type { Recap } from "../lib/types";
import { gesture, scenes } from "../lib/scenes";
import { personality, roast, type RoastMode } from "../lib/identity";
import Art from "./Art";
import Sound, { play, Mix, stopScene, pauseScene } from "./Sound";
import "./story.css";
import Intro from "./Intro";
const Music = dynamic(() => import("./Music"), { ssr: false });
const Reveal = dynamic(() => import("./Reveal"), { ssr: false });
const Studio = dynamic(() => import("./Studio"));
const Collection = dynamic(() => import("./Collection"));
function Count({
  text,
  freeze,
  reduce,
}: {
  text: string;
  freeze: boolean;
  reduce: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const el = ref.current!;
    const total = Number(text.replaceAll(",", ""));
    if (reduce || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }
    if (freeze || !total || elapsed.current >= 850) return;
    let frame = 0,
      prior = performance.now();
    const draw = (now: number) => {
      elapsed.current += Math.max(now - prior, 0);
      prior = now;
      el.textContent = Math.round(
        total * (1 - Math.pow(1 - Math.min(1, elapsed.current / 850), 3)),
      ).toLocaleString("en-US");
      if (elapsed.current < 850) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [freeze, reduce, text]);
  return (
    <span aria-label={text}>
      <span aria-hidden ref={ref}>
        {text}
      </span>
    </span>
  );
}
type Panel = "Menu" | "Export" | "Badges" | "Personality" | "Aura";
export default function Story({
  data,
  demo,
  onClose,
}: {
  data: Recap;
  demo: boolean;
  onClose: () => void;
}) {
  const slides = useMemo(() => scenes(data), [data]);
  const [index, setIndex] = useState(0),
    [run, replay] = useState(0),
    [panel, show] = useState<Panel | null>(null);
  const [auto, setAuto] = useState(false),
    [hold, setHold] = useState(false),
    [hidden, setHidden] = useState(false),
    [paused, pause] = useState(false);
  const [mode, setMode] = useState<RoastMode>("Sarcastic");
  const [opened, setOpened] = useState(false);
  const [motion, reduce] = useState(false);
  const scene = slides[index],
    last = index === slides.length - 1,
    p = personality(data);
  const frozen = hidden || hold || paused || !!panel;
  const dialog = useRef<HTMLDivElement>(null),
    sheet = useRef<HTMLDialogElement>(null);
  const start = useRef<{
    x: number;
    y: number;
    time: number;
    id: number;
  } | null>(null);
  const timer = useRef(0),
    progress = useRef<HTMLDivElement>(null);
  function go(i: number) {
    setOpened(false);
    setIndex(Math.min(slides.length - 1, Math.max(0, i)));
    replay((x) => x + 1);
    show(null);
    pause(false);
    setHold(false);
  }
  useEffect(() => {
    const el = dialog.current!;
    el.focus();

    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => reduce(media.matches);
    preference();
    media.addEventListener("change", preference);
    const vis = () => setHidden(document.hidden);
    vis();
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearTimeout(timer.current);
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  useEffect(() => {
    const el = sheet.current;
    if (!el || !panel) {
      dialog.current?.focus({ preventScroll: true });
      return;
    }
    el.showModal();
    return () => el.close();
  }, [panel]);
  useEffect(() => {
    play(scene.id, data);
    return stopScene;
  }, [run, scene.id, data]);
  useEffect(() => pauseScene(frozen), [frozen, run]);
  useEffect(() => {
    if (!auto) {
      progress.current?.style.removeProperty("transform");
      return;
    }
    if (frozen || last) return;
    const bar = progress.current!;
    const animation = bar.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: 8500, fill: "forwards" },
    );
    animation.currentTime = Number(bar.dataset.elapsed || 0);
    animation.onfinish = () => go(index + 1);
    return () => {
      bar.dataset.elapsed = String(animation.currentTime || 0);
      bar.style.transform =
        "scaleX(" + Math.min(1, Number(bar.dataset.elapsed) / 8500) + ")";
      animation.cancel();
    };
  }, [index, auto, frozen, last, run]);
  useEffect(() => {
    const adjacent = slides[index + 1]?.id;
    if (adjacent === 9 || adjacent === 18) {
      const img = new Image();
      img.src = adjacent === 9 ? "/owl.webp" : "/computer.webp";
    }
  }, [slides, index]);
  // Listen outside lazy scene boundaries so keyboard navigation survives focus loss.
  useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (
        panel ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        (e.target as Element)?.closest?.("input,select,textarea")
      )
        return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && !last) go(index + 1);
      if (e.key === "ArrowLeft" && index) go(index - 1);
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        go(e.key === "Home" ? 0 : slides.length - 1);
      }
    }
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  });
  const url =
    "/compare?" + (demo ? "demo=1" : "a=" + encodeURIComponent(data.username));
  function release() {
    clearTimeout(timer.current);
    start.current = null;
    setHold(false);
  }
  function toggle() {
    if (!auto && !paused) {
      setAuto(true);
      return;
    }
    pause(!paused);
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      className="story"
      ref={dialog}
      aria-label="GitWrapped story"
    >
      <header>
        <b>
          {demo ? "DEMO" : "◀◀"} {data.year}
        </b>
        <span>
          {data.stale ? "Cached · " : ""}
          {data.partial ? "Partial · " : ""}
          {index ? "@" + data.username : ""}
        </span>
        <Sound />
        <button aria-label="Story menu" onClick={() => show("Menu")}>
          •••
        </button>
        <button aria-label="Close story" onClick={onClose}>
          ×
        </button>
      </header>
      <div className="segments" aria-hidden>
        {slides.map((s, i) => (
          <i key={s.id} className={i < index ? "seen" : ""}>
            {index === i && (
              <div
                key={run}
                ref={progress}
                className={auto && !last ? "timed" : ""}
              />
            )}
          </i>
        ))}
      </div>
      <section
        className="stage"
        aria-live="polite"
        data-frozen={frozen}
        data-panel={!!panel}
        data-reduce={motion}
        onPointerDown={(e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            (e.target as Element).closest(
              "button,a,input,select,[data-interactive]",
            )
          )
            return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = {
            x: e.clientX,
            y: e.clientY,
            time: performance.now(),
            id: e.pointerId,
          };
          timer.current = window.setTimeout(() => setHold(true), 320);
        }}
        onPointerCancel={release}
        onPointerUp={(e) => {
          const a = start.current;
          if (!a || a.id !== e.pointerId) return;
          const dir = hold
            ? 0
            : gesture(
                e.clientX - a.x,
                e.clientY - a.y,
                performance.now() - a.time,
                e.clientX > innerWidth / 2,
              );
          release();
          if (dir && index + dir >= 0 && index + dir < slides.length)
            go(index + dir);
        }}
      >
        <article
          key={run}
          data-slide={scene.id}
          style={{
            background: scene.color,
            color: [1, 2, 5, 10, 13, 15].includes(scene.id)
              ? "var(--milk)"
              : "var(--ink)",
          }}
        >
          {scene.id === 1 ? (
            <Intro data={data} />
          ) : scene.id === 19 ? (
            <Music data={data} paused={frozen} />
          ) : scene.id === 18 ? (
            <div className="trading">
              <Reveal
                data={data}
                demo={demo}
                onOpen={setOpened}
                paused={frozen}
                reduceMotion={motion}
                roastMode={mode}
              />
            </div>
          ) : (
            <>
              <div className="sceneText">
                <strong>
                  {String(index + 1).padStart(2, "0")} / {scene.title}
                </strong>
                <h1
                  style={{
                    fontSize:
                      (scene.value.length > 24
                        ? 4.4
                        : scene.value.length > 16
                          ? 6
                          : scene.value.length > 11
                            ? 8
                            : scene.value.length > 8
                              ? 10
                              : scene.value.length > 6
                                ? 12
                                : scene.value.length > 4
                                  ? 15
                                  : 20) + "em",
                  }}
                >
                  {[2, 3, 8, 11, 13].includes(scene.id) ? (
                    <Count text={scene.value} freeze={frozen} reduce={motion} />
                  ) : (
                    scene.value
                  )}
                </h1>
                <p>
                  {scene.id === 17
                    ? roast(data, mode) || scene.caption
                    : scene.caption}
                </p>
              </div>
              <Art scene={scene} data={data} stopped={frozen || motion} />
            </>
          )}
          {([16, 17].includes(scene.id) || (last && opened)) && (
            <div className="sceneActions">
              {scene.id === 16 ? (
                <button onClick={() => show("Badges")}>View badges ↗</button>
              ) : scene.id === 17 ? (
                <>
                  <button onClick={() => show("Personality")}>My traits</button>
                  <button onClick={() => show("Aura")}>My aura</button>
                </>
              ) : (
                <>
                  <button onClick={() => show("Export")}>Save & share</button>
                  <a href={url}>Compare</a>
                </>
              )}
            </div>
          )}
        </article>
      </section>
      <footer>
        <button
          aria-label="Previous scene"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          ←
        </button>
        <button
          aria-label={auto && !paused ? "Pause" : "Play"}
          disabled={last}
          onClick={toggle}
        >
          {auto && !paused ? "Ⅱ" : "▶"}
        </button>
        <button aria-label="Scene list" onClick={() => show("Menu")}>
          {index + 1}/{slides.length}
        </button>
        <button onClick={() => show("Export")}>Export</button>
        <button onClick={() => go(last ? 0 : index + 1)}>
          {last ? "Replay" : "Next →"}
        </button>
      </footer>
      {panel && (
        <dialog
          className="sheet"
          ref={sheet}
          aria-label={panel}
          onCancel={(e) => {
            e.stopPropagation();
            show(null);
          }}
        >
          <header>
            <b>{panel}</b>
            <button aria-label="Back to story" onClick={() => show(null)}>
              ×
            </button>
          </header>
          {panel === "Menu" ? (
            <div className="options">
              <Mix />
              <button onClick={() => go(index)}>Replay scene</button>
              <button onClick={() => go(0)}>Restart</button>
              <button
                aria-pressed={auto}
                onClick={() => {
                  setAuto(!auto);
                  pause(false);
                }}
              >
                Autoplay {auto ? "on" : "off"}
              </button>
              <button aria-pressed={motion} onClick={() => reduce(!motion)}>
                Reduce motion {motion ? "on" : "off"}
              </button>
              <label>
                Roasts{" "}
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as RoastMode)}
                >
                  {["Wholesome", "Sarcastic", "Savage", "Disabled"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <a href={url}>Compare ↗</a>
              <p>
                Tap the sides or swipe to move. Hold to pause. Commit days use
                UTC. Coverage is bounded to public repositories returned by
                GitHub.
              </p>
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => go(i)}
                >
                  {s.title}
                </button>
              ))}
            </div>
          ) : panel === "Badges" ? (
            <Collection data={data} />
          ) : panel === "Personality" ? (
            <div className="traits">
              <h2>{p.name}</h2>
              <p>{p.description}</p>
              <blockquote>{p.phrase}</blockquote>
              <b>Special ability</b>
              <p>{p.ability}</p>
              <b>Weakness</b>
              <p>{p.weakness}</p>
              <b>Why this match?</b>
              <p>{p.rule}</p>
              <small>A playful reading of available public activity.</small>
            </div>
          ) : (
            <Studio
              roastMode={mode}
              data={data}
              demo={demo}
              scene={scene}
              scenes={slides}
              initial={panel === "Aura" ? "aura" : last ? "card" : "scene"}
            />
          )}
        </dialog>
      )}
    </div>
  );
}
