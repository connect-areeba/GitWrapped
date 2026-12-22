import test from "node:test";
import assert from "node:assert/strict";
import {
  playback,
  opening,
  exitTime,
  entryTime,
  isRevealException,
  type Playback,
} from "./playback";
import { order } from "./chapters";
import { transitionDuration } from "./transitions";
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
test("ordinary adjacent pairs target 1100–1700 ms while theatrical reveals stay deliberate", () => {
  assert(exitTime >= 350 && exitTime <= 500);
  let ordinary = 0,
    exceptions = 0;
  for (let i = 1; i < order.length; i++) {
    for (const [a, b] of [
      [order[i - 1], order[i]],
      [order[i], order[i - 1]],
    ]) {
      const cut = transitionDuration(a, b);
      const enter = entryTime(b);
      const total = exitTime + cut + enter;
      if (isRevealException(b)) {
        exceptions++;
        assert(total > 1700 && total <= 3300, `${a}->${b} exception ${total}`);
      } else {
        ordinary++;
        assert(
          total >= 1100 && total <= 1700,
          `${a}->${b} ordinary total ${total} out of [1100, 1700]`,
        );
      }
    }
  }
  assert.equal(ordinary, 29);
  assert.equal(exceptions, 7);
});
test("duplicate phase completion is a no-op and enter interruption restarts cleanly", () => {
  const resting = done(opening);
  const prep = go(resting, 1);
  const exiting = done(prep);
  // Sending the same preparing completion twice cannot double-advance.
  assert.equal(
    playback(exiting, { type: "done", epoch: prep.epoch, phase: prep.phase }),
    exiting,
  );
  const entering = done(done(exiting));
  assert.equal(entering.phase, "enter");
  assert.equal(entering.index, 1);
  // Swiping during enter immediately initiates a fresh preparation without queueing.
  const interrupted = go(entering, 1);
  assert.equal(interrupted.phase, "preparing");
  assert.equal(interrupted.target, 2);
  assert.equal(interrupted.pending, null);
  assert(interrupted.epoch > entering.epoch);
  // Replaying the current scene increments run and re-enters cleanly.
  const replayed = playback(resting, {
    type: "request",
    to: 0,
    relative: false,
    count: 19,
  });
  assert.equal(replayed.phase, "enter");
  assert.equal(replayed.run, resting.run + 1);
});
