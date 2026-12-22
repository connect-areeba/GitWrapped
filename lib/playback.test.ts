import test from "node:test";
import assert from "node:assert/strict";
import { playback, opening, type Playback } from "./playback";
const done = (s: Playback) =>
  playback(s, { type: "done", epoch: s.epoch, phase: s.phase });
const go = (s: Playback, to: number) =>
  playback(s, { type: "request", to, relative: true, count: 19 });
test("preparation and exit retain a single active foreground until the cut completes", () => {
  let s = go(done(opening), 1);
  for (const phase of ["preparing", "exit", "cut", "enter", "rest"]) {
    assert.equal(s.phase, phase);
    assert.equal(s.index, ["rest", "enter"].includes(phase) ? 1 : 0);
    s = done(s);
  }
});
test("rapid requests only retain the latest intention, stale completions ignored", () => {
  let s = go(done(go(opening, 1)), 1);
  for (let i = 0; i < 14; i++) s = go(s, 1);
  assert.equal(s.pending, 2);
  s = go(s, -1);
  assert.equal(s.pending, 0);
  const old = s;
  s = done(done(done(s)));
  assert.equal(s.phase, "preparing");
  assert.equal(s.target, 0);
  assert.equal(
    playback(s, { type: "done", epoch: old.epoch, phase: old.phase }),
    s,
  );
});
test("preparation can be reversed or fail without unmounting the current scene", () => {
  const p = go(opening, 1);
  assert.equal(go(p, -1).phase, "rest");
  const f = playback(p, { type: "failed", phase: p.phase, epoch: p.epoch });
  assert.equal(f.index, 0);
  assert.equal(f.phase, "error");
  assert.equal(go(f, 1).phase, "preparing");
});
