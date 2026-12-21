import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreRepositories } from "./award";
import { approvedImage, loadPreview } from "./preview";
import { demoData } from "./demo";
import { buildCandidate, projectResults } from "./server-award";
import type { RepositoryCandidate } from "./types";

function repo(
  name: string,
  changes: Partial<RepositoryCandidate> = {},
): RepositoryCandidate {
  const owner = changes.owner ?? "Case";
  const fullName = owner + "/" + name;
  return {
    id: fullName,
    owner,
    name,
    fullName,
    url: "https://github.com/" + fullName,
    visibility: "PUBLIC",
    commits: 9,
    days: 6,
    months: 2,
    stars: 0,
    forks: 0,
    ...changes,
  };
}
const evaluate = (...items: RepositoryCandidate[]) =>
  scoreRepositories(items, "case", 2026);

test("empty account, mirrors, private, untouched forks, invalid credits are ineligible", () => {
  assert.equal(evaluate().award, undefined);
  assert.equal(
    evaluate(
      repo("x", { isEmpty: true }),
      repo("y", { isMirror: true }),
      repo("p", { visibility: "PRIVATE" }),
      repo("f", { isFork: true, commits: 0 }),
      repo("bad", { commits: Infinity }),
    ).award,
    undefined,
  );
});
test("modified archived fork with a personal commit qualifies for solo recognition without a ranking", () => {
  const a = evaluate(
    repo("fork", {
      isFork: true,
      isArchived: true,
      commits: 1,
      days: 1,
      months: 1,
    }),
  ).award!;
  assert.equal(a.title, "Project spotlight");
  assert.equal(a.eligible, 1);
  assert.match(a.reasons[0], /1 commit credit in 2026/);
  assert.equal(a.points.stars, undefined);
  assert.ok(!a.missing.includes("stars"));
});
test("organization contributions get a separate label only if needed", () => {
  const big = repo("big", { owner: "org", commits: 90000, stars: 10000 });
  assert.equal(evaluate(big, repo("small")).award?.winner.name, "small");
  const alt = evaluate(big).award!;
  assert.equal(alt.external, true);
  assert.match(alt.reasons[0], /org’s project/);
});
test("missing common evidence never silently turns unknown into zero", () => {
  const popular = repo("viral", {
    stars: 1e6,
    days: undefined,
    months: undefined,
  });
  const a = evaluate(popular, repo("work", { commits: 12 })).award!;
  assert.equal(a.title, "Most worked-on public project");
  assert.equal(a.winner.name, "work");
  assert.deepEqual(a.points, { commits: 100 });
  assert.ok(a.missing.includes("days"));
  const b = evaluate(repo("sample", { sampled: true }), repo("full")).award!;
  assert.equal(b.confidence, "limited");
  assert.equal(b.winner.name, "full");
  assert.match(b.reasons.join(" "), /incomplete/);
});
test("sustained effort beats a popular drive-by and concentrated burst", () => {
  const r = evaluate(
    repo("main", { days: 120, months: 10, commits: 250 }),
    repo("viral", { stars: 1e6, forks: 2000, days: 1, months: 1 }),
    repo("burst", { commits: 10000, days: 1, months: 1 }),
  );
  assert.equal(r.award?.winner.name, "main");
  assert.match(r.award!.reasons[1], /120 days across 10 months/);
  assert.ok(r.ranked.every((x) => x.score <= 100.000001 && x.score >= 0));
});
test("ties are stable across order and strong outliers are capped", () => {
  const many = Array.from({ length: 300 }, (_, i) =>
    repo("p" + i, { stars: 2 }),
  );
  const extreme = repo("ZZ", { stars: 1e8 });
  const a = evaluate(...many, extreme);
  assert.deepEqual(a, evaluate(extreme, ...many.reverse()));
  assert.equal(a.ranked[0].points.stars, a.ranked[1].points.stars);
  assert.equal(a.award?.nominees.length, 3);
  assert.match(a.award!.reasons.join(" "), /tie-break/);
});
test("weights apply to shared release and documentation evidence", () => {
  const a = evaluate(
    repo("a", { releases: 1, readme: true, stars: 1, forks: 1 }),
    repo("b", { releases: 0, readme: false }),
  ).award!;
  assert.deepEqual(a.points, {
    days: 25,
    commits: 20,
    months: 15,
    stars: 15,
    forks: 5,
    releases: 10,
    documentation: 10,
  });
});
test("metadata requests use one bounded batch, failure keeps baseline", async () => {
  const many = Array.from({ length: 250 }, (_, i) =>
    repo("item" + i, { id: "id" + i }),
  );
  let calls = 0;
  const result = await projectResults(
    many,
    "case",
    2026,
    false,
    async (_, variables) => {
      calls++;
      assert.equal((variables as { ids: string[] }).ids.length, 12);
      throw Error();
    },
  );
  assert.equal(calls, 1);
  assert.equal(result.award?.eligible, 250);
  assert.equal(result.projects.length, 20);
  const item = buildCandidate(
    {
      nameWithOwner: "case/repo",
      visibility: "PUBLIC",
      description: "password: unsafe",
      homepageUrl: "http://localhost/",
    },
    3,
    new Set(["2026-02-01"]),
    false,
  );
  assert.equal(item.description, "");
  assert.equal(item.months, 1);
  assert.equal(item.homepage, true);
  assert.doesNotMatch(JSON.stringify(item), /localhost/);
});
test("official previews refuse redirects, oversized or unsafe content, and fail closed offline", async (t) => {
  const image = "https://opengraph.githubassets.com/hash/Case/My-Repo";
  assert.equal(approvedImage(image), image);
  for (const url of [
    image.replace("https", "http"),
    image + "?secret",
    image.replace(".com", ".com.invalid"),
    image.replace("hash", ".."),
    image.replace("opengraph", "a@opengraph"),
    "https://example.com",
    "invalid",
  ])
    assert.equal(approvedImage(url), undefined);
  const candidate = repo("My-Repo", { image });
  const responses = [
    new Response("bad", { headers: { "content-type": "text/html" } }),
    new Response("bad", {
      headers: { "content-length": "9999999", "content-type": "image/png" },
    }),
    new Response(new Uint8Array(2100000), {
      headers: { "content-type": "image/jpeg" },
    }),
    Response.redirect("https://example.com/"),
  ];
  const spy = t.mock.method(
    globalThis,
    "fetch",
    async (_: string, o: RequestInit) => {
      assert.equal(o.redirect, "error");
      assert.equal(o.credentials, "omit");
      if (responses.length) return responses.shift();
      throw Error();
    },
  );
  for (let i = 0; i < 5; i++) assert.equal(await loadPreview(candidate), null);
  assert.equal(
    await loadPreview({ ...candidate, visibility: "PRIVATE" }),
    null,
  );
  assert.equal(spy.mock.callCount(), 5);
});
test("fictional calendars, hourly sample and repository totals reconcile", () => {
  for (const friend of [true, false])
    for (const year of [2024, 2026]) {
      const d = demoData(year, friend);
      assert.equal(d.daily?.filter(Boolean).length, d.activeDays);
      assert.equal(
        d.projects?.reduce((sum, p) => sum + p.commits, 0),
        d.commits,
      );
      assert.equal(
        d.hourly?.reduce((sum, n) => sum + n, 0),
        d.sampleSize,
      );
      assert.equal(d.hourly?.indexOf(Math.max(...d.hourly!)), d.hour);
      assert.equal(d.award?.winner.fullName, d.repo);
      assert.equal(
        Math.max(
          ...d
            .daily!.map((n) => Number(n > 0))
            .join("")
            .split("0")
            .map((s) => s.length),
        ),
        d.streak,
      );
    }
});
