import { test } from "node:test";
import assert from "node:assert/strict";
import { demoData } from "./demo";
import { scenes } from "./scenes";
import { order, chapter } from "./chapters";
test("six acts keep stable identities and skip absent evidence without dangling transitions", () => {
  const d = demoData(2026);
  const list = scenes(d);
  assert.deepEqual(
    list.map((s) => s.id),
    order,
  );
  assert.deepEqual(
    [...new Set(list.map((s) => chapter(s.id)))],
    [1, 2, 3, 4, 5, 6],
  );
  assert.deepEqual(list, scenes({ ...d }));
  const subset = scenes({
    ...d,
    award: null,
    pattern: undefined,
    sampleSize: 0,
    previous: undefined,
    languages: {},
  });
  assert(!subset.some((s) => [4, 5, 9, 14, 15].includes(s.id)));
  assert.equal(subset.find((s) => s.id === 6)?.direction?.entry, "iris");
  assert.equal(list.at(-1)?.direction?.exit, undefined);
  assert.equal(list.find((s) => s.id === 5)?.direction?.duration, 16400);
  for (const { direction } of list) {
    assert(direction?.setup && direction.poster && direction.description);
    assert(direction?.reveal < direction.duration);
  }
});
