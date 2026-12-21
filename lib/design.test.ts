import { test } from "node:test";
import assert from "node:assert/strict";
import { demoData } from "./demo";
import { design, fingerprint, dressed, styles } from "./design";
test("calendar designs are stable across language ordering and change with activity", () => {
  const d = demoData(2024);
  assert(d.daily);
  assert.equal(d.daily.length, 366);
  assert.equal(
    d.daily.reduce((a, b) => a + b, 0),
    d.commits,
  );
  assert.deepEqual(
    design(d),
    design({
      ...d,
      languages: Object.fromEntries(Object.entries(d.languages!).reverse()),
    }),
  );
  assert.notEqual(
    design(d).serial,
    design({ ...d, daily: d.daily.slice().reverse() }).serial,
  );
  assert.equal(dressed(d), dressed({ ...d }));
  assert.equal(new Set(styles.map((_, i) => fingerprint(d, i))).size, 7);
});
test("no account strings or invalid coordinates in generated markup on day one", () => {
  const d = {
    ...demoData(2026),
    daily: [0],
    username: "<script>",
    language: "<script>",
  };
  for (const svg of [dressed(d), ...styles.map((_, i) => fingerprint(d, i))])
    assert.doesNotMatch(svg, /NaN|Infinity|<script>|undefined/);
});
