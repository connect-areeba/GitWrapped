"use client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import type { Recap } from "../lib/types";
import { design, fingerprint, dressed } from "../lib/design";
import { badge, earned, personality, type RoastMode } from "../lib/identity";
import { loadArt, drawCard } from "../lib/print";
import { cue, victory } from "./Sound";
import "./reveal.css";

// Cache just the most recent artistic treatment for each live recap.
const artwork = new WeakMap<
  Recap,
  {
    mode?: RoastMode;
    promise: Promise<Awaited<ReturnType<typeof loadArt>> | null>;
  }
>();
export function prepareReveal(data: Recap, _demo: boolean, mode?: RoastMode) {
  const previous = artwork.get(data);
  if (previous && previous.mode === mode) return previous.promise;
  let expiry = 0;
  const promise = Promise.race([
    loadArt(data, { roastMode: mode, hide: ["cover"] }).catch(() => null),
    new Promise<null>((r) => {
      expiry = window.setTimeout(() => r(null), 4200);
    }),
  ]).finally(() => clearTimeout(expiry));
  artwork.set(data, { promise, mode });
  return promise;
}
type Props = {
  data: Recap;
  demo: boolean;
  onOpen?: (open: boolean) => void;
  paused?: boolean;
  reduceMotion?: boolean;
  roastMode?: RoastMode;
};
type Step = "sealed" | "opening" | "open";

export default function Reveal({
  data,
  demo,
  onOpen,
  paused = false,
  reduceMotion = false,
  roastMode,
}: Props) {
  const front = useRef<HTMLCanvasElement>(null),
    back = useRef<HTMLCanvasElement>(null);
  const start = useRef<[number, number] | null>(null),
    dragged = useRef(false);
  const bounds = useRef<DOMRect | null>(null);
  const [step, setStep] = useState<Step>("sealed"),
    [reverse, flip] = useState(false);
  const [ready, setReady] = useState(false),
    [error, fail] = useState(false);
  const elapsed = useRef(0),
    notify = useRef(onOpen);
  const look = useMemo(() => design(data), [data]);
  const marks = useMemo(() => earned(data), [data]);
  const art = useMemo(
    () =>
      'url("data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(fingerprint(data, look.style)) +
      '")',
    [data, look.style],
  );
  const persona = personality(data);
  const compact =
    typeof navigator !== "undefined" && navigator.hardwareConcurrency <= 4;
  const reduced =
    reduceMotion ||
    (typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    notify.current = onOpen;
  }, [onOpen]);
  useEffect(() => {
    let disposed = false;
    setReady(false);
    fail(false);
    prepareReveal(data, demo, roastMode)
      .then((images) => {
        if (disposed) return;
        if (!images) {
          fail(true);
          return;
        }
        const scale = compact ? 1.2 : 1.8;
        for (const card of [front.current!, back.current!]) {
          card.width = Math.round(640 * scale);
          card.height = Math.round(1000 * scale);
          const ctx = card.getContext("2d")!;
          ctx.setTransform(scale, 0, 0, scale, 0, 0);
          drawCard(ctx, data, images, 0, demo, card === back.current);
        }
        setReady(true);
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
    };
  }, [data, demo, compact, roastMode]);
  useEffect(() => {
    if (step === "sealed") cue("buildup");
  }, [step]);
  useEffect(() => {
    if (step !== "opening" || paused) return;
    if (reduced) {
      setStep("open");
      notify.current?.(true);
      return;
    }
    const offset = elapsed.current,
      begun = performance.now();
    const emit = (at: number, fn: () => void) =>
      offset >= at && at < 3030
        ? undefined
        : window.setTimeout(fn, Math.max(0, at - offset));
    const timers = [
      emit(590, () => cue("bass")),
      emit(930, () => cue("shimmer")),
      emit(1270, () => {
        if (marks.length) cue("achievement");
      }),
      emit(2010, () => cue("anticipate")),
      emit(2290, () => victory(data)),
      emit(3030, () => {
        setStep("open");
        notify.current?.(true);
      }),
    ];
    return () => {
      timers.forEach((t) => clearTimeout(t));
      elapsed.current = offset + performance.now() - begun;
    };
  }, [step, paused, marks.length, data, reduced]);
  function skip() {
    if (!ready && !error) return;
    setStep("open");
    notify.current?.(true);
  }
  function activate() {
    if (step === "open") {
      flip(!reverse);
      cue("flip");
      return;
    }
    if (step !== "sealed") return;
    if (!ready && !error) return;
    if (reduced || error) {
      skip();
      victory(data);
      return;
    }
    elapsed.current = 0;
    cue("pack");
    setStep("opening");
  }
  function reset(el: HTMLElement) {
    el.style.removeProperty("--pitch");
    el.style.removeProperty("--yaw");
    el.style.removeProperty("--shine");
    el.style.removeProperty("--lift");
    delete el.dataset.tilting;
    bounds.current = null;
  }
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary) return;
    if (
      start.current &&
      Math.hypot(e.clientX - start.current[0], e.clientY - start.current[1]) >
        10
    )
      dragged.current = true;
    if (reduced || paused || step !== "open") return;
    const el = e.currentTarget,
      rect = (bounds.current ??= el.getBoundingClientRect());
    el.dataset.tilting = "true";
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    el.style.setProperty("--pitch", (0.5 - y) * 20 + "deg");
    el.style.setProperty("--yaw", (x - 0.5) * 26 + "deg");
    el.style.setProperty("--shine", x * 100 + "%");
    el.style.setProperty("--lift", y * 100 + "%");
  }
  const style = {
    "--seal": look.primary,
    "--edge": look.accent,
    "--print": art,
  } as CSSProperties;
  return (
    <div
      className="gw-pack"
      data-state={step}
      data-ready={ready || error}
      data-face={reverse ? "back" : "front"}
      data-paused={paused}
      style={style}
    >
      <div className="foilHeading">
        <span>
          {data.year} / {look.serial}
        </span>
        <strong>
          {step === "open" ? (
            look.title
          ) : (
            <>
              Your card
              <br />
              is ready.
            </>
          )}
        </strong>
        <p>
          {step === "open"
            ? "Flip for stats, badges and your sound."
            : "Tap or swipe the pack to reveal your card."}
        </p>
      </div>
      <div className="foilShell">
        <button
          type="button"
          className="unseal"
          data-interactive=""
          aria-label={
            step === "open"
              ? reverse
                ? "Flip card to front"
                : "Flip card to back"
              : "Open card pack"
          }
          aria-disabled={step === "opening" || (!ready && !error)}
          onPointerDown={(e) => {
            if (!e.isPrimary) return;
            dragged.current = false;
            start.current = [e.clientX, e.clientY];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={tilt}
          onLostPointerCapture={(e) => {
            reset(e.currentTarget);
            start.current = null;
          }}
          onPointerLeave={(e) => reset(e.currentTarget)}
          onPointerCancel={(e) => {
            reset(e.currentTarget);
            start.current = null;
          }}
          onPointerUp={(e) => {
            if (!e.isPrimary) return;
            reset(e.currentTarget);
            if (
              start.current &&
              step === "sealed" &&
              Math.abs(e.clientX - start.current[0]) >
                1.3 * Math.abs(e.clientY - start.current[1]) &&
              Math.hypot(
                e.clientX - start.current[0],
                e.clientY - start.current[1],
              ) >= 32
            ) {
              dragged.current = true;
              activate();
            }
            start.current = null;
          }}
          onClick={(e) => {
            if (!dragged.current || e.detail === 0) activate();
            dragged.current = false;
          }}
        >
          <span className="foilAura" aria-hidden />
          {step === "opening" && !reduced && (
            <span className="montage" aria-hidden>
              <i className="yearMark">
                {(data.contributions ?? data.commits).toLocaleString("en-US")}{" "}
                {data.contributions != null ? "contributions" : "commits"}
              </i>
              {data.language && <i className="codeMark">{data.language}</i>}
              {data.streak > 0 && (
                <i className="runMark">{data.streak} day streak</i>
              )}
              {data.award && (
                <i className="projectMark">{data.award.winner.name}</i>
              )}
              <i
                className="faceMark"
                dangerouslySetInnerHTML={{ __html: dressed(data) }}
              />
              {marks[0] && (
                <i className="winMark">
                  <span
                    dangerouslySetInnerHTML={{ __html: badge(marks[0].id) }}
                  />
                  {marks[0].name}
                </i>
              )}
              {!compact && <i className="printMark" />}
            </span>
          )}
          <span className="cardLift">
            <span className="gw-reveal" data-back={reverse}>
              <canvas
                ref={front}
                aria-label={
                  "Card front for @" +
                  data.username +
                  " · " +
                  persona.name +
                  " · " +
                  data.commits +
                  " commits"
                }
              />
              <canvas
                ref={back}
                aria-label={
                  "Card back for @" +
                  data.username +
                  " · " +
                  marks.length +
                  " achievements"
                }
              />
              {error && (
                <span className="foilError">
                  Preview unavailable. Try Export.
                </span>
              )}
            </span>
            {step === "open" && !reduced && (
              <span className="foilFlash" aria-hidden />
            )}
          </span>
          {step !== "open" &&
            [0, 1].map((i) => (
              <span key={i} aria-hidden className={"packet half" + i}>
                <span className="sealBrand">
                  ◀◀ GitWrapped <b>{data.year}</b>
                </span>
                <span className="sealTitle">
                  CODE
                  <br />
                  PACK<span>.</span>
                </span>
                <span className="sealArt" />
                <span className="sealID">
                  {demo ? "DEMO · " : ""}
                  {look.serial}
                </span>
                <span className="sealHint">
                  {ready || error ? "Tap or swipe to open" : "Preparing card…"}
                </span>
              </span>
            ))}
          {step === "opening" && (
            <span className="packStamp">
              <span>@{data.username}</span>
              <strong>{persona.name}</strong>
              {marks.length > 0 && (
                <small>
                  {marks.length}{" "}
                  {marks.length === 1 ? "achievement" : "achievements"} unlocked
                </small>
              )}
            </span>
          )}
        </button>
        <div className="foilTools" data-interactive="">
          {step === "open" ? (
            <>
              <button onClick={activate}>Flip card</button>
              <button
                onClick={() => {
                  flip(false);
                  setStep("sealed");
                  notify.current?.(false);
                }}
              >
                Replay reveal
              </button>
            </>
          ) : (
            <button disabled={!ready && !error} onClick={skip}>
              Skip reveal
            </button>
          )}
        </div>
      </div>
      <span className="foilSR" role="status">
        {step === "open"
          ? look.title +
            " · " +
            (reverse ? "Back" : "Front") +
            " · " +
            persona.name
          : step === "opening"
            ? "Opening your card"
            : "Your " + data.year + " card pack"}
      </span>
    </div>
  );
}
