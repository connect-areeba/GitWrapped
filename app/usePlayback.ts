import {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useReducer,
  type PointerEvent as Pointer,
} from "react";
import { opening, playback, entryTime, exitTime } from "../lib/playback";
import { gesture, type Scene } from "../lib/scenes";
import { drawTravel } from "./Transition";
import { transitionDuration } from "../lib/transitions";
import { prepare } from "./preparation";
import type { Recap } from "../lib/types";
import type { RoastMode } from "../lib/identity";
import { cue } from "./Sound";

const object =
  "button,a,input,select,textarea,[data-interactive],summary,details,[contenteditable=true]";

function easeCut(t: number) {
  const quad = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  return 0.72 * t + 0.28 * quad;
}

export function usePlayback(
  slides: Scene[],
  data: Recap,
  demo: boolean,
  mode: RoastMode,
  light: boolean,
  reduced: boolean,
  frozen: boolean,
  hold: (v: boolean) => void,
  manual: () => void,
) {
  const [state, dispatch] = useReducer(playback, opening);
  const { index, target, phase, epoch, pending, sign } = state;
  const stage = useRef<HTMLElement>(null);
  const frozenRef = useRef(frozen);
  const fast = useRef(false);
  const activeAnim = useRef<Animation | null>(null);
  const [tracking, track] = useState(false);
  const from = slides[index].id,
    to = slides[target].id;
  const pair =
    phase === "exit" || phase === "cut" ? { from: index, to: target } : null;
  function go(n: number, relative = false) {
    manual();
    dispatch({ type: "request", to: n, relative, count: slides.length });
  }
  const step = (d: number) => go(d, true);
  useLayoutEffect(() => {
    frozenRef.current = frozen;
    fast.current = pending !== null;
    const anim = activeAnim.current;
    if (anim) {
      anim.playbackRate = pending !== null ? 3 : 1;
      if (frozen) anim.pause();
      else if (anim.playState === "paused") anim.play();
    }
  }, [frozen, pending]);
  useEffect(() => {
    // Only preload adjacent scenes once the active scene is resting so audio/asset
    // preparation never competes with an active exit/cut/enter animation frame.
    if (phase !== "rest") return;
    const controller = new AbortController();
    const next = slides[index + 1];
    const prev = slides[index - 1];
    const tNext = next
      ? window.setTimeout(() => {
          if (!controller.signal.aborted)
            void prepare(
              data,
              from,
              next.id,
              demo,
              mode,
              light,
              controller.signal,
            ).catch(() => {});
        }, 80)
      : 0;
    const tPrev = prev
      ? window.setTimeout(() => {
          if (!controller.signal.aborted)
            void prepare(
              data,
              from,
              prev.id,
              demo,
              mode,
              light,
              controller.signal,
            ).catch(() => {});
        }, 280)
      : 0;
    return () => {
      clearTimeout(tNext);
      clearTimeout(tPrev);
      controller.abort();
    };
  }, [phase, index, from, data, slides, demo, mode, light]);
  useLayoutEffect(() => {
    if (phase === "rest" || phase === "error") return;
    const el = stage.current!;
    let disposed = false,
      settled = false,
      frame = 0;
    function finish(ok = true) {
      if (disposed || settled) return;
      settled = true;
      dispatch({ type: ok ? "done" : "failed", epoch, phase });
    }
    if (phase === "preparing") {
      const controller = new AbortController();
      prepare(data, from, to, demo, mode, light, controller.signal).then(
        () => finish(),
        () => {
          if (!controller.signal.aborted) finish(false);
        },
      );
      return () => {
        disposed = true;
        controller.abort();
      };
    }
    if (phase === "exit" && !reduced && [5, 17, 18].includes(to))
      cue("anticipate");
    const duration =
      phase === "exit"
        ? exitTime
        : phase === "cut"
          ? transitionDuration(from, to)
          : entryTime(from);
    if (reduced) {
      finish();
      return () => {
        disposed = true;
      };
    }
    if (phase === "exit" || phase === "enter") {
      const article = el.querySelector<HTMLElement>(":scope > article");
      if (article && typeof article.animate === "function") {
        const keyframes: Keyframe[] =
          phase === "exit"
            ? [
                { opacity: 1, transform: "translateX(0%) scale(1)" },
                {
                  opacity: 0,
                  transform: `translateX(${-7 * sign}%) scale(0.955)`,
                },
              ]
            : [
                { opacity: 0.2, transform: `translateX(${4 * sign}%)` },
                { opacity: 1, transform: "translateX(0%)" },
              ];
        const easing =
          phase === "exit"
            ? "cubic-bezier(0.65, 0, 0.35, 1)"
            : "cubic-bezier(0.16, 1, 0.3, 1)";
        const anim = article.animate(keyframes, {
          duration,
          easing,
          fill: phase === "exit" ? "forwards" : "none",
        });
        anim.playbackRate = fast.current ? 3 : 1;
        if (frozenRef.current) anim.pause();
        activeAnim.current = anim;
        anim.finished.then(
          () => finish(),
          () => {},
        );
        // Bounded unfrozen safety fallback if a browser drops WAAPI finished under tab suspension.
        let unfrozen = 0;
        let lastWatch = performance.now();
        const watchdog = window.setInterval(() => {
          const now = performance.now();
          if (!frozenRef.current)
            unfrozen += Math.max(0, now - lastWatch) * (fast.current ? 3 : 1);
          lastWatch = now;
          if (unfrozen >= duration + 220) finish();
        }, 80);
        return () => {
          disposed = true;
          clearInterval(watchdog);
          if (activeAnim.current === anim) activeAnim.current = null;
          anim.cancel();
        };
      }
    }
    let elapsed = 0,
      last = performance.now();
    function tick(t: number) {
      if (disposed || settled) return;
      if (!frozenRef.current)
        elapsed += Math.max(0, t - last) * (fast.current ? 3 : 1);
      last = t;
      const raw = Math.min(1, elapsed / duration);
      const p = phase === "cut" ? easeCut(raw) : raw;
      el.style.setProperty("--fraction", String(p));
      if (phase === "cut") drawTravel(el, p);
      if (raw >= 1) finish();
      else frame = requestAnimationFrame(tick);
    }
    tick(last);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      el.style.removeProperty("--fraction");
    };
  }, [phase, epoch, from, to, sign, reduced, light, mode, demo, data]);
  const finger = useRef<{
    id: number;
    x: number;
    y: number;
    start: number;
    axis: string;
    held: boolean;
  } | null>(null);
  const timer = useRef(0);
  function cancel() {
    clearTimeout(timer.current);
    finger.current = null;
    track(false);
    hold(false);
    stage.current?.style.removeProperty("--pull");
  }
  useEffect(() => {
    function cleanup() {
      if (document.hidden) cancel();
    }
    const released = () => {
      if (!finger.current) track(false);
    };
    window.addEventListener("pointerup", released);
    window.addEventListener("pointercancel", released);
    document.addEventListener("visibilitychange", cleanup);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("pointerup", released);
      window.removeEventListener("pointercancel", released);
      document.removeEventListener("visibilitychange", cleanup);
    };
  }, []);
  function down(e: Pointer<HTMLElement>) {
    if (!e.isPrimary) {
      cancel();
      return;
    }
    if (e.button !== 0) return;
    track(true);
    if ((e.target as Element).closest(object)) {
      return;
    }
    finger.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: performance.now(),
      held: false,
      axis: "",
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    timer.current = window.setTimeout(() => {
      if (finger.current && !finger.current.axis) {
        finger.current.held = true;
        hold(true);
      }
    }, 330);
  }
  function move(e: Pointer<HTMLElement>) {
    const a = finger.current;
    if (!a || a.id !== e.pointerId) return;
    const x = e.clientX - a.x,
      y = e.clientY - a.y;
    if (a.held) {
      // Recover an intentional horizontal swipe if a main-thread stall tripped the 330 ms hold timer before pointermove ran.
      if (Math.abs(x) > 28 && Math.abs(x) > Math.abs(y) * 1.35) {
        a.held = false;
        hold(false);
        a.axis = "x";
      } else {
        return;
      }
    }
    if (!a.axis && Math.hypot(x, y) > 9) {
      clearTimeout(timer.current);
      a.axis = Math.abs(x) > Math.abs(y) * 1.35 ? "x" : "y";
    }
    if (a.axis === "x" && !reduced && phase === "rest")
      e.currentTarget.style.setProperty(
        "--pull",
        Math.sign(x) * Math.min(28, Math.sqrt(Math.abs(x)) * 2) + "px",
      );
  }
  function up(e: Pointer<HTMLElement>) {
    const a = finger.current;
    cancel();
    if (!a || a.id !== e.pointerId || a.axis === "y") return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y,
      ms = performance.now() - a.start;
    if (a.held && !(Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.35))
      return;
    const box = e.currentTarget.getBoundingClientRect();
    const direction = gesture(dx, dy, ms, box.width);
    if (direction) step(direction);
    else if (!a.held && !a.axis && Math.hypot(dx, dy) < 10 && ms < 330)
      step(e.clientX - box.left >= box.width / 2 ? 1 : -1);
  }
  return {
    ...state,
    stage,
    pair,
    tracking,
    step,
    go,
    events: {
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
    },
  };
}
