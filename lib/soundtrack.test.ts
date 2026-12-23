import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { order } from "./chapters";
import { curatedTrackFor, allCuratedTracks } from "./soundtrack";

test("curated soundtrack covers every scene with zero consecutive repeats and keeps Scene 19 personalized", () => {
  assert.equal(curatedTrackFor(19, 0), null);
  let prev = "";
  const used = new Set<string>();
  for (const id of order) {
    if (id === 19) {
      prev = "";
      continue;
    }
    const track = curatedTrackFor(id, 0);
    assert(track, `missing curated track for scene ${id}`);
    assert.notEqual(track.slug, prev, `consecutive repeat at scene ${id}`);
    assert.equal(track.license, "CC0-1.0");
    used.add(track.slug);
    prev = track.slug;
  }
  assert(used.size >= 17, `expected at least 17 distinct tracks, got ${used.size}`);
});

test("all 18 personalities map to curated verdict tracks and every audio asset exists on disk", () => {
  const verdictSlugs = new Set<string>();
  for (let style = 0; style < 18; style++) {
    const t = curatedTrackFor(17, style);
    assert(t, `missing verdict track for style ${style}`);
    verdictSlugs.add(t.slug);
  }
  assert.equal(verdictSlugs.size, 4);
  for (const t of allCuratedTracks) {
    const fullPath = join(process.cwd(), "public", t.file.replace(/^\//, ""));
    assert(existsSync(fullPath), `missing audio file ${fullPath}`);
  }
});
