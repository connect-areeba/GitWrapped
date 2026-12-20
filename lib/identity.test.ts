import { test } from "node:test";
import assert from "node:assert/strict";
import {
  personality,
  mascot,
  badge,
  roast,
  earned,
  scores,
  personas,
  achievements,
} from "./identity";
import { lines } from "./lines";
import type { Recap } from "./types";
const empty: Recap = {
  username: "hello",
  year: 2026,
  commits: 0,
  activeDays: 0,
  months: Array(12).fill(0),
  prs: 0,
  reviews: 0,
  issues: 0,
  streak: 0,
  hour: null,
  repo: null,
  language: null,
};
const base = {
  ...empty,
  commits: 20,
  activeDays: 18,
  months: [20, ...Array(11).fill(0)],
};
const cases: Partial<Recap>[] = [
  { sampleSize: 50, hour: 23 },
  { commits: 200 },
  { repoCount: 4, languages: { A: 10, B: 5, C: 5 } },
  { languages: { A: 5, B: 5, C: 5, D: 5 } },
  empty,
  { streak: 31 },
  { weekdays: [9, 4, 2, 1, 2, 2, 0] },
  { external: 15 },
  { commits: 42 },
  { reviews: 30 },
  { created: 8 },
  { commits: 32, previous: 6 },
  { commits: 52, languages: { A: 52 } },
  { repoCount: 7, months: [3, 3, 3, 3, 3, 5] },
  { commits: 54, months: [48, 5, 1] },
  { sampleSize: 50, hour: 6 },
  { issues: 15 },
  {},
];
for (const [i, patch] of cases.entries())
  test(personas[i].name, () => {
    const d = { ...base, ...patch };
    assert.equal(personality(d).id, i + 1);
    assert.equal(
      personality(d).id,
      personality({ ...d, username: "changed" }).id,
    );
    assert.ok(scores(d).every((v) => Number.isFinite(v) && v >= 0 && v <= 1.2));
    assert.ok(mascot(i + 1).startsWith("<svg"));
    for (const mode of ["Wholesome", "Sarcastic", "Savage"] as const) {
      const line = roast(d, mode);
      assert.equal(line, roast({ ...d }, mode));
      assert.doesNotMatch(line, /undefined|[{}]/);
    }
  });
test("No unsupported time claims, partial lone wolf or accidental duplicate lines", () => {
  assert.equal(personality({ ...base, hour: 1, sampleSize: 9 }).id, 18);
  assert.equal(personality({ ...base, commits: 45, partial: true }).id, 18);
  assert.equal(roast(base, "Disabled"), "");
  assert.equal(roast(base), roast(base, "Sarcastic"));
  assert.equal(new Set(lines.flatMap((row) => row.split("|"))).size, 162);
});
const checks: [number[], (n: number) => Partial<Recap>][] = [
  [[1, 100, 1000], (n) => ({ contributions: n })],
  [[1, 100, 1000], (n) => ({ commits: n })],
  [[3, 7, 30], (n) => ({ streak: n })],
  [[1, 5, 15], (n) => ({ created: n })],
  [
    [2, 4, 7],
    (n) => ({
      languages: Object.fromEntries(
        Array.from({ length: n }, (_, i) => [i, 1]),
      ),
    }),
  ],
  [[1, 10, 50], (n) => ({ prs: n })],
  [[1, 10, 50], (n) => ({ reviews: n })],
  [[1, 5, 25], (n) => ({ issues: n })],
  [[1, 10, 100], (n) => ({ external: n })],
  [[3, 6, 12], (n) => ({ months: Array(n).fill(1) })],
  [[1, 12, 50], (n) => ({ weekdays: [n, 0, 0, 0, 0, 0, 0] })],
  [[1, 50, 200], (n) => ({ previous: 10, commits: 10 + n })],
  [[30], (n) => ({ previous: 10, commits: n })],
];
for (const [i, [targets, build]] of checks.entries())
  for (const [j, t] of targets.entries()) {
    const a = achievements[3 * i + j];
    test(a.name + " unlock threshold", () => {
      assert.ok(!a.eligible({ ...empty, ...build(t - 1) }));
      assert.ok(earned({ ...empty, ...build(t) }).some((b) => b.id === a.id));
      assert.ok(badge(a.id).startsWith("<svg"));
    });
  }
test("Unknown prior period never unlocks growth", () => {
  assert.deepEqual(earned(empty), []);
  assert.ok(!earned({ ...base, commits: 300 }).some((b) => b.id >= 34));
});
