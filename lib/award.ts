import type { RepositoryCandidate as Repo, RepositoryAward } from "./types";

function number(n?: number) {
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : undefined;
}
const weights = {
  days: 25,
  commits: 20,
  months: 15,
  stars: 15,
  forks: 5,
  releases: 10,
  documentation: 10,
};
type Key = keyof typeof weights;
const keys = Object.keys(weights) as Key[];
const activity = (r: Repo) =>
  Number(!r.sampled) +
  Number(r.days !== undefined) +
  Number(r.months !== undefined);
const compare = (a: Repo, b: Repo) =>
  activity(b) - activity(a) ||
  (b.days ?? 0) - (a.days ?? 0) ||
  (b.months ?? 0) - (a.months ?? 0) ||
  b.commits - a.commits ||
  (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export function scoreRepositories(
  candidates: Repo[],
  username: string,
  year: number,
  partial = false,
): {
  award?: RepositoryAward;
  ranked: { repo: Repo; score: number; points: Record<string, number> }[];
} {
  const valid = candidates.filter(
    (r) =>
      r.visibility === "PUBLIC" &&
      !r.isEmpty &&
      !r.isMirror &&
      Number.isSafeInteger(r.commits) &&
      r.commits > 0,
  );
  const owned = valid.filter(
    (r) => r.owner.toLowerCase() === username.toLowerCase(),
  );
  const external = owned.length === 0;
  const pool = external ? valid : owned;
  if (!pool.length) return { ranked: [] };
  const docs = [
    (r: Repo) => r.readme,
    (r: Repo) => r.homepage,
    (r: Repo) => r.topics && r.topics.length > 0,
    (r: Repo) =>
      r.description === undefined
        ? undefined
        : r.description.trim().length >= 20,
  ].filter((fn) => pool.every((r) => fn(r) !== undefined));
  const rows = pool.map((repo) => {
    const signals = {
      days: repo.sampled ? undefined : number(repo.days),
      months: repo.sampled ? undefined : number(repo.months),
      commits: repo.commits,
      stars: number(repo.stars),
      forks: number(repo.forks),
      releases: number(repo.releases),
      documentation: docs.length
        ? docs.filter((fn) => fn(repo)).length / docs.length
        : undefined,
    };
    return { repo, signals };
  });
  const shared = keys.filter((key) =>
    rows.every((row) => row.signals[key] !== undefined),
  );
  const missing = keys.filter((key) => !shared.includes(key));
  const reference = (key: Key) => {
    const list = rows.map((row) => row.signals[key]!).sort((a, b) => a - b);
    return list[Math.ceil(0.9 * list.length) - 1] || list[list.length - 1];
  };
  const measurable = shared.filter((key) => reference(key) > 0);
  const basis = measurable.some((k) => k === "days" || k === "months")
    ? measurable
    : ["commits" as const];
  const total = basis.reduce((n, k) => n + weights[k], 0);
  const scales = basis.map((k) => ({ k, ref: reference(k) }));
  const ranked = rows
    .map(({ repo, signals }) => {
      const points: Record<string, number> = {};
      let score = 0;
      for (const { k, ref } of scales) {
        const v = signals[k]!;
        const normalized = Math.min(
          1,
          k === "months" || k === "documentation"
            ? v / ref
            : Math.log1p(v) / Math.log1p(ref),
        );
        const pts = (normalized * weights[k] * 100) / total;
        score += pts;
        points[k] = Math.round(100 * pts) / 100;
      }
      return { repo, score, points };
    })
    .sort((a, b) => b.score - a.score || compare(a.repo, b.repo));
  const { repo: winner, points } = ranked[0];
  const single = ranked.length === 1;
  const limited = partial || pool.some((r) => r.sampled) || basis.length === 1;
  const title = external
    ? "External contribution spotlight"
    : single
      ? "Project spotlight"
      : basis.length === 1
        ? "Most worked-on public project"
        : "Favourite Child";
  const coverage = shared.reduce((sum, k) => sum + weights[k], 0) / 100;
  const plural = (n: number, label: string) =>
    n + " " + label + (n === 1 ? "" : "s");
  const reasons = [
    (external
      ? "Your contribution to " + winner.owner + "’s project"
      : single
        ? "Your one eligible public project"
        : "The pick among " + pool.length + " eligible public projects") +
      " earned " +
      plural(winner.commits, "commit credit") +
      " in " +
      year +
      ".",
  ];
  if (winner.days && winner.months)
    reasons.push(
      "You contributed on " +
        plural(winner.days, "day") +
        " across " +
        plural(winner.months, "month") +
        ".",
    );
  if (!single && basis.length > 1) {
    const lead = basis
      .slice()
      .sort(
        (a, b) =>
          points[b] - ranked[1].points[b] - (points[a] - ranked[1].points[a]),
      )[0];
    reasons.push(
      ranked[0].score === ranked[1].score
        ? "Equal scores went to the activity and repository ID tie-break."
        : "The biggest edge over the runner-up came from " +
            {
              days: "active days",
              commits: "personal commits",
              months: "active months",
              stars: "current stars",
              forks: "current forks",
              releases: "published releases",
              documentation: "documentation signals",
            }[lead] +
            ".",
    );
  }
  if (partial || pool.some((r) => r.sampled))
    reasons.push(
      "Based on incomplete public activity. Counts may be lower than the full year.",
    );
  return {
    ranked,
    award: {
      title,
      year,
      external,
      winner,
      points,
      reasons,
      coverage,
      confidence: limited ? "limited" : coverage >= 0.9 ? "high" : "medium",
      missing,
      eligible: pool.length,
      nominees: ranked.slice(0, 3).map((row) => row.repo),
    },
  };
}
