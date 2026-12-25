"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import type { Recap } from "../lib/types";
import { scenes } from "../lib/scenes";
import { personality, type RoastMode } from "../lib/identity";
import { releaseStage } from "./Star";
import Art from "./Art";
import Sound, {
  play,
  Mix,
  stopScene,
  pauseScene,
  restartAudio,
  beatClock,
  autoActivate,
} from "./Sound";
import "./story.css";
import "./director.css";
import "./playback.css";
import { usePlayback } from "./usePlayback";
import { Award, Reveal, Music } from "./preparation";
import Transition from "./Transition";
import { chapters } from "../lib/direction";
import { recordEvent } from "../lib/metrics-client";

import Intro from "./Intro";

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
  const [panel, show] = useState<Panel | null>(null);
  const [auto, setAuto] = useState(false),
    [hold, setHold] = useState(false),
    [hidden, setHidden] = useState(false),
    [paused, pause] = useState(false);
  const [mode, setMode] = useState<RoastMode>("Sarcastic");
  const [badgeIndex, pickBadge] = useState(0);
  const [opened, setOpened] = useState(false);
  const [motion, reduce] = useState(false);
  const frozen = hidden || hold || paused || !!panel;
  const dialog = useRef<HTMLDivElement>(null),
    sheet = useRef<HTMLDialogElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [quality, qualitySet] = useState<"low" | "medium" | "high">("medium");
  const [hint, hintSet] = useState(true);
  const [readable, read] = useState(false);
  function toggle() {
    if (!auto) {
      setAuto(true);
      pause(false);
    } else pause((v) => !v);
  }
  const {
    index,
    phase,
    epoch,
    run,
    target,
    stage,
    events,
    sign,
    pair,
    tracking,
    step,
    go,
  } = usePlayback(
    slides,
    data,
    demo,
    mode,
    quality === "low",
    motion,
    frozen,
    setHold,
    () => {
      show(null);
      if (paused) {
        setAuto(false);
        pause(false);
      }
    },
  );
  const scene = slides[index],
    last = index === slides.length - 1,
    p = personality(data);
  const shot = scene.direction!,
    duration = shot.duration;
  const ready = phase === "rest" && (scene.id !== 5 || readable);
  useEffect(() => {
    setOpened(false);
    hintSet(index === 0 && run === 0);
    if (scene.id !== 5) read(false);
  }, [run, index, scene.id]);
  useEffect(() => {
    if (last && opened) {
      recordEvent(
        "recap_completed",
        (demo ? "demo:" : "personal:") + data.year,
      );
    }
  }, [last, opened, demo, data.year]);
  function restart() {
    restartAudio();
    go(0);
  }
  useEffect(() => {
    const cores = navigator.hardwareConcurrency || 4;
    const memory =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 6;
    qualitySet(
      memory <= 3 || cores < 4
        ? "low"
        : cores >= 8 && memory >= 6
          ? "high"
          : "medium",
    );
  }, []);
  useEffect(() => {
    const el = stage.current!;
    if (motion || frozen || quality === "low") {
      el.style.setProperty("--beat", "0");
      return;
    }
    let frame = 0,
      prior = -1;
    const paint = () => {
      const clock = beatClock();
      const pulse = Math.round((1 - clock.phase) ** 4 * clock.energy * 12);
      if (pulse !== prior) {
        el.style.setProperty("--beat", String(pulse / 12));
        prior = pulse;
      }
      frame = requestAnimationFrame(paint);
    };
    paint();
    return () => cancelAnimationFrame(frame);
  }, [motion, frozen, quality, stage]);
  useEffect(() => {
    const el = dialog.current!;
    el.focus();
    autoActivate();

    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => reduce(media.matches);
    preference();
    media.addEventListener("change", preference);
    const vis = () => setHidden(document.hidden);
    vis();
    document.addEventListener("visibilitychange", vis);
    return () => {
      stopScene();
      releaseStage();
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
  }, [scene.id, data]);
  useEffect(() => pauseScene(frozen), [frozen, scene.id]);
  useEffect(() => {
    if (!auto) {
      progress.current?.style.removeProperty("transform");
      return;
    }
    if (!ready || tracking || frozen || last) return;
    const bar = progress.current!;
    const animation = bar.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: duration, fill: "forwards" },
    );
    animation.currentTime = Number(bar.dataset.elapsed || 0);
    animation.onfinish = () => step(1);
    return () => {
      bar.dataset.elapsed = String(animation.currentTime || 0);
      bar.style.transform =
        "scaleX(" + Math.min(1, Number(bar.dataset.elapsed) / duration) + ")";
      animation.onfinish = null;
      animation.cancel();
    };
  }, [index, auto, tracking, frozen, last, run, duration, ready]);
  // Listen outside lazy scene boundaries so keyboard navigation survives focus loss.
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandler.current = (e: KeyboardEvent) => {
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
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) step(e.key === "ArrowRight" ? 1 : -1);
    }
    if (e.code === "Space" && !(e.target as Element)?.closest("button,a")) {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      go(e.key === "Home" ? 0 : slides.length - 1);
    }
  };
  useEffect(() => {
    const navigate = (e: KeyboardEvent) => keyHandler.current(e);
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  }, []);
  const url =
    "/compare?" + (demo ? "demo=1" : "a=" + encodeURIComponent(data.username));

  return (
    <div
      role="dialog"
      style={
        {
          "--base": shot.base,
          "--ink5": shot.ink,
          "--accent": shot.accent,
        } as React.CSSProperties
      }
      aria-modal="true"
      tabIndex={-1}
      className="story"
      ref={dialog}
      aria-label="GitWrapped story"
    >
      <header>
        <b>
          ◀◀ GitWrapped{" "}
          <small>
            {demo ? "DEMO " : ""}
            {data.year}
          </small>
        </b>
        <span>
          {data.stale ? "Cached · " : ""}
          {data.partial ? "Partial · " : ""}
        </span>
        <Sound />
        <button aria-label="Story menu" onClick={() => show("Menu")}>
          •••
        </button>
        <button aria-label="Close story" onClick={onClose}>
          ×
        </button>
      </header>
      <div className="segments timeline" aria-hidden>
        {slides.map((s, i) => (
          <i
            data-chapter={
              s.direction!.chapter !== slides[i - 1]?.direction?.chapter
            }
            data-current={index === i}
            key={s.id}
            className={i < index ? "seen" : ""}
          >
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
        aria-label={scene.title}
        aria-live="polite"
        data-frozen={frozen}
        data-panel={!!panel}
        data-reduce={motion}
        ref={stage}
        {...events}
        data-quality={quality}
        data-motion={phase}
        data-ready={ready}
        data-epoch={epoch}
        data-target={slides[target].id}
        style={
          {
            "--sign": sign,
            "--next": slides[target].direction!.base,
          } as React.CSSProperties
        }
      >
        {phase === "preparing" && (
          <span className="preparing" role="status">
            Preparing {slides[target].title}…
          </span>
        )}
        {phase === "error" && (
          <button className="prepareError" onClick={() => go(target)}>
            Couldn’t load this scene. Retry
          </button>
        )}
        {pair && !motion && (
          <Transition
            from={slides[pair.from]}
            to={slides[pair.to]}
            data={data}
            quality={quality}
          />
        )}
        <article
          key={run}
          inert={!!pair}
          data-slide={scene.id}
          data-cut={shot.entry}
          aria-label={index + 1 + " of " + slides.length + " · " + scene.title}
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
              onReadable={read}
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
                  <button onClick={() => show("Export")}>Save my card</button>
                  <button onClick={() => show("Video")}>Download video</button>
                  <a href={url}>Compare with a friend</a>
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
          disabled={!index && !pair}
          onClick={() => step(-1)}
        >
          ←
        </button>
        <button
          aria-label={!auto || paused ? "Play" : "Pause"}
          onClick={toggle}
        >
          {!auto || paused ? "▶" : "Ⅱ"}
        </button>
        <button
          aria-label="Scene list"
          title="Scene list"
          onClick={() => show("Menu")}
        >
          {index + 1}/{slides.length}
        </button>
        <button onClick={() => show("Export")}>
          {last && opened ? "Share my Wrapped" : "Export"}
        </button>
        <button
          onClick={last ? restart : () => step(1)}
          aria-label={last ? "Replay" : "Next scene"}
        >
          {last ? "Replay" : "→"}
        </button>
        {hint && index === 0 && (
          <span className="swipeHint">Swipe left to begin →</span>
        )}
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
              <label>
                Visual quality
                <select
                  value={quality}
                  onChange={(e) => qualitySet(e.target.value as typeof quality)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
              <button
                onClick={() => {
                  read(false);
                  go(index);
                }}
              >
                Replay scene
              </button>
              <button onClick={restart}>Restart</button>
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
                Swipe left or tap the right side to advance. Swipe right or tap
                the left side to go back. Hold to pause. Play starts autoplay.
                Commit days use UTC. Coverage is bounded to public repositories
                returned by GitHub.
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
