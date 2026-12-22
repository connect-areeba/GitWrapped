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
  const { index, target, phase, epoch, pending } = state;
  const stage = useRef<HTMLElement>(null);
  const frozenRef = useRef(frozen);
  const fast = useRef(false);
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
  }, [frozen, pending]);
  useEffect(() => {
    for (const s of [slides[index - 1], slides[index + 1]]) {
      if (s) void prepare(data, from, s.id, demo, mode, light).catch(() => {});
    }
  }, [index, from, data, slides, demo, mode, light]);
  useLayoutEffect(() => {
    if (phase === "rest" || phase === "error") return;
    const el = stage.current!;
    let disposed = false,
      frame = 0;
    function finish(ok = true) {
      if (!disposed) dispatch({ type: ok ? "done" : "failed", epoch, phase });
    }
    if (phase === "preparing") {
      prepare(data, from, to, demo, mode, light).then(
        () => finish(),
        () => finish(false),
      );
      return () => {
        disposed = true;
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
    let elapsed = 0,
      last = performance.now();
    function tick(t: number) {
      if (disposed) return;
      if (!frozenRef.current)
        elapsed += Math.max(0, t - last) * (fast.current ? 3 : 1);
      last = t;
      const p = reduced ? 1 : Math.min(1, elapsed / duration);
      el.style.setProperty("--fraction", String(p));
      if (phase === "cut" && !reduced) drawTravel(el, p);
      if (p >= 1) finish();
      else frame = requestAnimationFrame(tick);
    }
    tick(last);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      el.style.removeProperty("--fraction");
    };
  }, [phase, epoch, from, to, reduced, light, mode, demo, data]);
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
    if (!a || a.held || a.id !== e.pointerId) return;
    const x = e.clientX - a.x,
      y = e.clientY - a.y;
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
    if (!a || a.held || a.id !== e.pointerId || a.axis === "y") return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y,
      ms = performance.now() - a.start;
    const box = e.currentTarget.getBoundingClientRect();
    const direction = gesture(dx, dy, ms, box.width);
    if (direction) step(direction);
    else if (!a.axis && Math.hypot(dx, dy) < 10 && ms < 330)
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
