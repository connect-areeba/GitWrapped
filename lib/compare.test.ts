import { test } from "node:test";
import assert from "node:assert/strict";
import { comparison, validPair } from "./compare";
import { demoData } from "./demo";
test("pairs normalize handles and reject matching, malformed or missing usernames", () => {
  assert.ok(validPair(["@ABC", "B-e"]));
  assert.ok(!validPair(["@ABC", "abc"]));
  assert.ok(!validPair(["a", "b--c"]));
  assert.ok(!validPair(["a"]));
});
test("comparison identifies shared languages, tied months, zeroes and missing evidence", () => {
  const a = {
    ...demoData(2026),
    created: undefined,
    months: Array(12).fill(2),
  };
  const b = { ...demoData(2026, true), created: 0, months: Array(12).fill(0) };
  const result = comparison(a, b);
  assert.deepEqual(result.common, ["TypeScript", "Python"]);
  assert.deepEqual(
    result.rows.find((r) => r.title === "Repos created")?.values,
    ["—", "0"],
  );
  assert.deepEqual(result.rows.find((r) => r.title === "Top month")?.values, [
    "Jan +11",
    "—",
  ]);
  assert.deepEqual(
    result.rows.find((r) => r.title === "Top language")?.values,
    ["TypeScript", "Python"],
  );
});
