export type Phase = "preparing" | "exit" | "cut" | "enter" | "rest" | "error";
export interface Playback {
  sign: number;
  index: number;
  target: number;
  pending: number | null;
  phase: Phase;
  epoch: number;
  run: number;
}
export const opening: Playback = {
  sign: 1,
  index: 0,
  target: 0,
  pending: null,
  phase: "enter",
  epoch: 0,
  run: 0,
};
type Action =
  | { type: "request"; to: number; relative: boolean; count: number }
  | { type: "done" | "failed"; epoch: number; phase: Phase };
function begin(s: Playback, to: number): Playback {
  return {
    ...s,
    phase: to === s.index ? "enter" : "preparing",
    sign: to < s.index ? -1 : 1,
    target: to,
    epoch: s.epoch + 1,
    pending: null,
    run: s.run + Number(s.index === to),
  };
}
export function playback(s: Playback, a: Action): Playback {
  if (a.type === "request") {
    const busy = ["preparing", "exit", "cut"].includes(s.phase);
    const to = a.relative ? (busy ? s.target : s.index) + a.to : a.to;
    if (to < 0 || to >= a.count) return s;
    if (!busy) return begin(s, to);
    if (s.phase === "preparing" && to === s.index)
      return {
        ...s,
        target: s.index,
        pending: null,
        epoch: s.epoch + 1,
        phase: "rest",
      };
    if (s.phase === "preparing" && !a.relative) return begin(s, to);
    return { ...s, pending: to === s.target ? null : to };
  }
  if (a.epoch !== s.epoch || a.phase !== s.phase) return s;
  if (a.type === "failed") return { ...s, phase: "error", pending: null };
  switch (s.phase) {
    case "preparing":
      return { ...s, phase: "exit" };
    case "exit":
      return { ...s, phase: "cut" };
    case "cut":
      return { ...s, index: s.target, phase: "enter", run: s.run + 1 };
    case "enter":
      return s.pending !== null ? begin(s, s.pending) : { ...s, phase: "rest" };
    default:
      return s;
  }
}
export const exitTime = 440;
export function exitTimeFor(from: number, to: number) {
  if ((from === 1 && to === 2) || (from === 2 && to === 1)) return 560;
  if ((from === 17 && to === 18) || (from === 18 && to === 17)) return 620;
  return exitTime;
}
export function entryTime(id: number) {
  if (id === 1) return 2200;
  if (id === 17) return 2350;
  if (id === 2) return 1350;
  if (id === 10) return 1260;
  if (id === 18) return 1120;
  if ([3, 7, 9, 14, 15, 16].includes(id)) return 960;
  if (id === 5) return 840;
  return 820;
}
export function isRevealException(id: number) {
  return [1, 2, 10, 17, 18].includes(id);
}
