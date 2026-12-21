"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import type { Recap } from "../lib/types";
import { gesture, scenes } from "../lib/scenes";
import { personality, type RoastMode } from "../lib/identity";
import Art from "./Art";
import Sound, { play, Mix, stopScene, pauseScene } from "./Sound";
import "./story.css";
import "./director.css";
import { chapters } from "../lib/direction";
const Award = dynamic(() => import("./Award"), { ssr: false });
import Intro from "./Intro";
const Music = dynamic(() => import("./Music"), { ssr: false });
const Reveal = dynamic(() => import("./Reveal"), { ssr: false });
const Studio = dynamic(() => import("./Studio"));
const Collection = dynamic(() => import("./Collection"));
type Panel = "Video" | "Menu" | "Export" | "Badges" | "Personality" | "Aura";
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
  const [badgeIndex, pickBadge] = useState(0);
  const [opened, setOpened] = useState(false);
  const [motion, reduce] = useState(false);
  const scene = slides[index],
    last = index === slides.length - 1,
    p = personality(data);
  const shot = scene.direction!;
  const duration = shot.duration;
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
  const previous = useRef(0);
  function go(i: number) {
    previous.current = scene.id;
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
      { duration: duration, fill: "forwards" },
    );
    animation.currentTime = Number(bar.dataset.elapsed || 0);
    animation.onfinish = () => go(index + 1);
    return () => {
      bar.dataset.elapsed = String(animation.currentTime || 0);
      bar.style.transform =
        "scaleX(" + Math.min(1, Number(bar.dataset.elapsed) / duration) + ")";
      animation.cancel();
    };
  }, [index, auto, frozen, last, run, duration]);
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
  const wheel = useRef({ last: 0, sum: 0, locked: false });
  useEffect(() => {
    function scroll(e: WheelEvent) {
      if (
        panel ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        (e.target as Element).closest("[data-interactive],input,select,dialog")
      )
        return;
      const w = wheel.current,
        now = performance.now();
      if (now - w.last > 240) {
        w.sum = 0;
        w.locked = false;
      }
      w.last = now;
      if (w.locked) return;
      w.sum += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      dialog.current?.style.setProperty(
        "--push",
        String(Math.min(1, Math.abs(w.sum) / 90)),
      );
      if (Math.abs(w.sum) < 90) return;
      w.locked = true;
      dialog.current?.style.setProperty("--push", "0");
      if (w.sum > 0 ? !last : index > 0) go(index + Math.sign(w.sum));
    }
    const el = dialog.current!;
    el.addEventListener("wheel", scroll, { passive: true });
    return () => el.removeEventListener("wheel", scroll);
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
          {index && scene.id !== 5 ? "@" + data.username : ""}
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
          data-cut={shot.entry}
          data-from={previous.current}
          data-chapter={shot.chapter}
          data-open={opened}
          style={
            {
              background: shot.base,
              color: shot.ink,
              "--accent": shot.accent,
              "--delay": shot.reveal + "ms",
            } as React.CSSProperties
          }
        >
          {scene.id !== 1 &&
            scene.id !== 18 &&
            scene.id !== 19 &&
            scene.id !== 5 && (
              <div className="slate">
                <span>{chapters[shot.chapter]}</span>
                <b>
                  {String(index + 1).padStart(2, "0")} / {scene.title}
                </b>
              </div>
            )}
          {!motion && <i className="handoff" aria-hidden />}
          {scene.id === 1 ? (
            <Intro data={data} />
          ) : scene.id === 19 ? (
            <Music
              reduced={motion}
              data={data}
              paused={frozen}
              onShare={() => show("Export")}
            />
          ) : scene.id === 5 ? (
            <Award
              data={data}
              demo={demo}
              paused={frozen}
              reduced={motion}
              auto={auto}
              poster={() => show("Export")}
              next={() => go(index + 1)}
            />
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
            <Art
              scene={scene}
              data={data}
              mode={mode}
              frozen={frozen}
              motion={motion}
              prize={(i) => {
                pickBadge(i);
                show("Badges");
              }}
            />
          )}
          {last && opened && (
            <strong className="credits">
              That was your year. Now go build the next one.
            </strong>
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
                  <button onClick={() => show("Video")}>Video</button>
                  <a href={url}>Compare</a>
                  <button onClick={onClose}>New recap</button>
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
            <Collection data={data} initial={badgeIndex} />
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
              initial={
                panel === "Video"
                  ? "video"
                  : panel === "Aura"
                    ? "aura"
                    : last
                      ? "card"
                      : "scene"
              }
            />
          )}
        </dialog>
      )}
    </div>
  );
}
