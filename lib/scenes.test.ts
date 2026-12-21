import { test } from "node:test";
import assert from "node:assert/strict";
import { demoData } from "./demo";
import { scenes, gesture } from "./scenes";
import type { Recap } from "./types";
const sparse: Recap = {
  username: "x",
  year: 2026,
  commits: 0,
  prs: 0,
  issues: 0,
  reviews: 0,
  streak: 0,
  activeDays: 0,
  months: Array(12).fill(0),
  repo: null,
  language: null,
  hour: null,
};
test("demo has one ordered scene for every reveal with coherent activity totals", () => {
  for (const friend of [true, false]) {
    const d = demoData(2026, friend);
    assert.deepEqual(
      scenes(d).map((s) => s.id),
      [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18],
    );
    assert.equal(d.contributions, d.commits + d.prs + d.issues + d.reviews);
    for (const list of [d.months, d.weekdays!, Object.values(d.languages!)])
      assert.equal(
        list.reduce((a, b) => a + b, 0),
        d.commits,
      );
  }
});
test("absent fields never become invented numeric scenes", () => {
  assert.deepEqual(
    scenes(sparse).map((s) => s.id),
    [1, 3, 12, 19, 17, 18],
  );
  const zero = scenes({
    ...sparse,
    elapsed: 20,
    stars: 0,
    created: 0,
    previous: 0,
    contributions: 0,
    weekdays: Array(7).fill(0),
  });
  assert.deepEqual(
    zero.map((s) => s.id),
    [1, 2, 3, 8, 11, 12, 13, 15, 19, 17, 18],
  );
  assert.equal(zero.find((s) => s.id === 8)?.value, "20");
});
test("honour missing samples and partial periods", () => {
  const d = demoData(2026);
  const list = scenes({ ...d, partial: true, hour: 0, sampleSize: 0 });
  assert.deepEqual(
    list.filter((s) => [8, 9, 14, 15].includes(s.id)),
    [],
  );
  assert.equal(
    scenes({ ...d, hour: 0 }).find((s) => s.id === 9)?.value,
    "12 AM",
  );
  assert.equal(
    scenes({ ...d, hour: 12 }).find((s) => s.id === 9)?.value,
    "12 PM",
  );
});
test("swipes require horizontal intent, short taps navigate and holds stay put", () => {
  assert.equal(gesture(0, 0, 130, true), 1);
  assert.equal(gesture(1, 0, 110, false), -1);
  assert.equal(gesture(-51, 1, 110, false), 1);
  assert.equal(gesture(71, 2, 110, true), -1);
  for (const [x, y, t] of [
    [-60, 70, 120],
    [10, 0, 600],
    [40, 0, 100],
    [0, 101, 100],
    [100, 1, 1350],
  ])
    assert.equal(gesture(x, y, t, true), 0);
});
