import type { Recap } from "./types";
import { earned, personality } from "./identity";

export const handle = (name: string) => name.trim().replace(/^@/, "");
export function validPair(names: string[]) {
  return (
    names.length === 2 &&
    names.every((n) =>
      /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(handle(n)),
    ) &&
    handle(names[0]).toLowerCase() !== handle(names[1]).toLowerCase()
  );
}

export function comparison(a: Recap, b: Recap) {
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const pair = [a, b];
  const peak = (d: Recap) => {
    const max = Math.max(...d.months);
    if (!max) return "—";
    const ties = months.filter((_, i) => d.months[i] === max);
    return ties[0] + (ties.length > 1 ? " +" + (ties.length - 1) : "");
  };
  const languages = (d: Recap) =>
    Object.keys(d.languages ?? {})
      .filter((l) => d.languages![l] > 0)
      .sort((x, y) => d.languages![y] - d.languages![x]);
  const common = languages(a).filter((l) => languages(b).includes(l));
  const label = (n: number | undefined) =>
    n === undefined ? "—" : n.toLocaleString("en-US");
  const row = (
    title: string,
    value: (d: Recap) => number | string | undefined,
  ) => ({
    title,
    values: pair.map((d) => {
      const result = value(d);
      return typeof result === "string" ? result : label(result);
    }),
  });
  return {
    rows: [
      row("Contributions", (d) => d.contributions),
      row("Commits", (d) => d.commits),
      row("Active days", (d) => d.activeDays),
      row("Day streak", (d) => d.streak),
      row("Top month", peak),
      row("Top language", (d) => languages(d)[0] ?? "—"),
      row("Repos coded in", (d) => d.repoCount),
      row("Repos created", (d) => d.created),
      row("Badges", (d) => earned(d).length),
    ],
    common,
    people: pair.map((d) => ({
      name: d.username,
      persona: personality(d),
      badges: earned(d),
      languages: languages(d),
    })),
  };
}
