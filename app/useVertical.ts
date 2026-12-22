import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as Pointer,
} from "react";
import { gesture, type Scene } from "../lib/scenes";
import { transitionDuration } from "../lib/transitions";
import { drawTravel } from "./Transition";

const interactive =
  "button,a,input,textarea,select,dialog,[data-interactive],[contenteditable=true]";
type Drag = {
  id: number;
  x: number;
  y: number;
  t: number;
  axis: string;
  held: boolean;
  previousY: number;
  stamp: number;
  velocity: number;
};
export function useVertical(
  slides: Scene[],
  index: number,
  commit: (i: number) => void,
  hold: (v: boolean) => void,
  toggle: () => void,
  reveal: () => void,
  reduced: boolean,
  blocked: boolean,
) {
  const stage = useRef<HTMLElement>(null);
  const [pair, setPair] = useState<{
    from: number;
    to: number;
    committed: boolean;
  } | null>(null);
  const drag = useRef<Drag | null>(null),
    press = useRef(0),
    tap = useRef(0),
    frame = useRef(0),
    progress = useRef(0),
    target = useRef(-1);
  const [tracking, track] = useState(false);
  const pending = useRef(0);
  function paint(p: number) {
    progress.current = p;
    const el = stage.current;
    if (!el) return;
    el.style.setProperty("--travel", String(p));
    if (!reduced) drawTravel(el, p);
  }
  function reset() {
    cancelAnimationFrame(pending.current);
    cancelAnimationFrame(frame.current);
    paint(0);
    setPair(null);
    target.current = -1;
    stage.current?.style.removeProperty("--pull");
  }
  function settle(to: number, accepted: boolean) {
    cancelAnimationFrame(pending.current);
    cancelAnimationFrame(frame.current);
    const initial = progress.current,
      start = performance.now();
    const duration = accepted
      ? Math.max(
          185,
          transitionDuration(slides[index].id, slides[to].id) * (1 - initial),
        )
      : 230;
    const tick = (now: number) => {
      if (!stage.current) return;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      if (t === 1) {
        reset();
        return;
      }
      paint(
        accepted
          ? initial + (1 - initial) * (t * t * (3 - 2 * t))
          : initial * (1 - t) ** 3,
      );
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }
  function clear() {
    clearTimeout(press.current);
    drag.current = null;
    hold(false);
    track(false);
  }
  function go(i: number) {
    clear();
    clearTimeout(tap.current);
    tap.current = 0;
    if (i < 0 || i >= slides.length || i === index) {
      reset();
      return;
    }
    if (!reduced) {
      if (target.current !== i) reset();
      setPair({ from: index, to: i, committed: true });
      target.current = -1;
      settle(i, true);
    } else reset();
    commit(i);
  }
  function cancel() {
    clear();
    if (target.current >= 0) settle(target.current, false);
    else stage.current?.style.removeProperty("--pull");
  }
  function down(e: Pointer<HTMLElement>) {
    if (!e.isPrimary) {
      cancel();
      return;
    }
    if (blocked || e.button !== 0 || (e.target as Element).closest(interactive))
      return;
    reset();
    const now = performance.now();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: now,
      axis: "",
      held: false,
      previousY: e.clientY,
      stamp: now,
      velocity: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    track(true);
    press.current = window.setTimeout(() => {
      const a = drag.current;
      if (a && !a.axis) {
        a.held = true;
        hold(true);
      }
    }, 330);
  }
  function move(e: Pointer<HTMLElement>) {
    const a = drag.current;
    if (!a || a.id !== e.pointerId || a.held) return;
    const x = e.clientX - a.x,
      y = e.clientY - a.y;
    if (!a.axis && Math.hypot(x, y) > 9) {
      clearTimeout(press.current);
      a.axis = Math.abs(y) > Math.abs(x) * 1.12 ? "y" : "x";
    }
    if (a.axis !== "y") return;
    const now = performance.now();
    a.velocity = (e.clientY - a.previousY) / Math.max(1, now - a.stamp);
    a.stamp = now;
    a.previousY = e.clientY;
    if (reduced) return;
    const to = index - Math.sign(y);
    const el = e.currentTarget;
    if (!slides[to] || to === index) {
      if (target.current !== -1) reset();
      el.style.setProperty(
        "--pull",
        Math.sign(y) * Math.min(33, Math.sqrt(Math.abs(y)) * 2) + "px",
      );
      return;
    }
    el.style.removeProperty("--pull");
    if (to !== target.current) {
      target.current = to;
      setPair({ from: index, to, committed: false });
    }
    const value = Math.min(0.86, Math.abs(y) / el.clientHeight);
    cancelAnimationFrame(pending.current);
    pending.current = requestAnimationFrame(() => paint(value));
  }
  function up(e: Pointer<HTMLElement>) {
    const a = drag.current;
    if (!a || a.id !== e.pointerId) return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y,
      now = performance.now(),
      ms = now - a.t;
    if (a.held || a.axis === "x") {
      cancel();
      return;
    }
    const speed = now - a.stamp < 85 ? a.velocity : 0;
    const dir = gesture(
      dx,
      dy,
      Math.sign(dy) === Math.sign(speed) && Math.abs(speed) > 0.65 ? 30 : ms,
      e.currentTarget.clientHeight,
    );
    if (dir && slides[index + dir]) {
      go(index + dir);
      return;
    }
    cancel();
    if (!a.axis && ms < 330 && Math.hypot(dx, dy) < 10) {
      if (tap.current) {
        clearTimeout(tap.current);
        tap.current = 0;
        reveal();
      } else
        tap.current = window.setTimeout(() => {
          tap.current = 0;
          toggle();
        }, 245);
    }
  }
  const wheel = useRef({ time: 0, sum: 0, locked: false });
  useEffect(() => {
    const el = stage.current!;
    function scroll(e: WheelEvent) {
      if (
        blocked ||
        e.ctrlKey ||
        e.metaKey ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        (e.target as Element).closest(interactive)
      )
        return;
      const w = wheel.current,
        now = performance.now();
      if (now - w.time > 235) {
        w.sum = 0;
        w.locked = false;
      }
      w.time = now;
      if (w.locked) return;
      w.sum +=
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1);
      if (Math.abs(w.sum) >= 72) {
        w.locked = true;
        go(index + Math.sign(w.sum));
      }
    }
    el.addEventListener("wheel", scroll, { passive: true });
    return () => el.removeEventListener("wheel", scroll);
  });
  useEffect(() => {
    if (blocked) {
      clearTimeout(tap.current);
      tap.current = 0;
      clear();
      reset();
    }
  }, [blocked]);
  useEffect(
    () => () => {
      clearTimeout(press.current);
      clearTimeout(tap.current);
      cancelAnimationFrame(pending.current);
      cancelAnimationFrame(frame.current);
    },
    [],
  );
  return {
    stage,
    go,
    pair,
    tracking,
    events: {
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: cancel,
      onLostPointerCapture: () => {
        if (drag.current) cancel();
      },
    },
  };
}
