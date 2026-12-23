import test from "node:test";
import assert from "node:assert/strict";
import { order } from "./chapters";
import { paintTravel, transitionPair, transitionDuration } from "./transitions";
import { demoData } from "./demo";
import { scenes } from "./scenes";

test("18 unique cuts follow the canonical story in either direction", () => {
  const names = new Set();
  for (let i = 1; i < order.length; i++) {
    const a = order[i - 1],
      b = order[i];
    const f = transitionPair(a, b),
      r = transitionPair(b, a);
    assert.equal(f.kind, r.kind);
    assert.equal(f.duration, transitionDuration(b, a));
    assert(f.duration >= 300 && f.duration <= 2000);
    assert(!f.reverse && r.reverse);
    names.add(f.kind);
  }
  assert.equal(names.size, 18);
  assert(!names.has("iris"));
  assert.equal(transitionPair(15, 5).kind, "velvet");
});

test("gaps use an evidence-free iris", () => {
  for (const [i, a] of order.entries())
    for (const b of order.slice(i + 2)) {
      assert.equal(transitionPair(a, b).kind, "iris");
      assert.equal(transitionPair(b, a).kind, "iris");
    }
});

test("scrubbing backwards retraces the same geometry and both endpoints are transparent", () => {
  const d = demoData(2026);
  const list = scenes(d);
  function log(a: number, b: number, t: number) {
    const ops: unknown[] = [];
    const canvas = { width: 390, height: 844 };
    const target = new Proxy(
      { canvas },
      {
        get: (obj, key) =>
          key === "canvas"
            ? obj.canvas
            : (...args: unknown[]) => {
                ops.push([key, ...args]);
                return { addColorStop() {} };
              },
      },
    ) as unknown as CanvasRenderingContext2D;
    paintTravel(target, list[a], list[b], d, t, {});
    return ops;
  }
  for (let i = 1; i < list.length; i++) {
    assert.deepEqual(log(i - 1, i, 0), []);
    assert.deepEqual(log(i - 1, i, 1), []);
    const forward = log(i - 1, i, 0.25);
    assert(forward.length > 5);
    assert.deepEqual(forward, log(i, i - 1, 0.75));
  }
});

test("page and tear transitions use horizontal choreography in both directions", () => {
  const d = demoData(2026);
  const list = scenes(d);
  function opsFor(fromId: number, toId: number, t: number) {
    const ops: [string, ...number[]][] = [];
    const canvas = { width: 390, height: 844 };
    const ctx = new Proxy(
      { canvas },
      {
        get: (obj, key) =>
          key === "canvas"
            ? obj.canvas
            : (...args: number[]) => {
                ops.push([String(key), ...args]);
                return { addColorStop() {} };
              },
      },
    ) as unknown as CanvasRenderingContext2D;
    const a = list.find((s) => s.id === fromId)!;
    const b = list.find((s) => s.id === toId)!;
    paintTravel(ctx, a, b, d, t, {});
    return ops;
  }
  // Page (4 -> 6): flips on horizontal X axis (scale(fold, 1)), not vertical scale(1, fold).
  const pageOps = opsFor(4, 6, 0.45);
  const pageScales = pageOps.filter(
    ([k, sx, sy]) => k === "scale" && sy === 1 && sx !== 1 && sx !== -1,
  );
  assert(pageScales.length >= 2, "expected horizontal page-turn scales");
  // Tear (7 -> 8): parts horizontally along X axis (translate(dx, 0) with dx < 0).
  const tearOps = opsFor(7, 8, 0.5);
  const tearTranslates = tearOps.filter(
    ([k, x, y]) => k === "translate" && x < -10 && y === 0,
  );
  assert.equal(tearTranslates.length, 2, "expected two horizontal tear halves");
  assert.deepEqual(opsFor(7, 8, 0.25), opsFor(8, 7, 0.75));
  assert.deepEqual(opsFor(4, 6, 0.25), opsFor(6, 4, 0.75));
});
