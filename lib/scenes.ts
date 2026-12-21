import { direct, order, type Direction, type Shot } from "./direction";
import { trackTitle } from "./score";
import type { Recap } from "./types";
import { personality, earned } from "./identity";

export type Scene = {
  id: number;
  direction?: Direction;
  title: string;
  value: string;
  caption: string;
  color: string;
};
export const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
export const days =
  "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
export const peak = (xs: number[]) => xs.indexOf(Math.max(...xs));
export const fmt = (n: number) => n.toLocaleString("en-US");
export function scenes(d: Recap) {
  const out: Scene[] = [];
  const add = (
    id: number,
    title: string,
    value: string | number,
    caption: string,
    color: string,
  ) =>
    out.push({
      id,
      title,
      value: typeof value === "number" ? fmt(value) : value,
      caption,
      color,
    });
  const lime = "#CEFF00",
    pink = "#FF48B0",
    blue = "#155BFF",
    ink = "#0B0B0F",
    paper = "#F7F5ED",
    orange = "#FF541C",
    violet = "#7047FF";
  add(1, "Hello world", "@" + d.username, d.year + " · Your year in code", ink);
  if (d.contributions != null)
    add(
      2,
      "The big number",
      d.contributions,
      "Public contributions · commits, PRs, reviews and issues",
      blue,
    );
  add(
    3,
    "Push it",
    d.commits,
    d.commits === 1 ? "Public commit" : "Public commits",
    lime,
  );
  const languages = Object.entries(d.languages || {})
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  if (languages.length)
    add(
      4,
      "Your coding DNA",
      languages[0][0],
      "Public commits by current repository language",
      pink,
    );
  if (d.award || (d.award === undefined && d.repo))
    add(
      5,
      "The favourite child",
      d.award?.winner.fullName ?? d.repo!,
      d.award?.title ?? "Most worked-on public project",
      violet,
    );
  if (d.commits) {
    add(
      6,
      "Main character month",
      months[peak(d.months)],
      fmt(Math.max(...d.months)) + " public commits",
      paper,
    );
    add(
      7,
      "The grind",
      d.streak + " day" + (d.streak === 1 ? "" : "s"),
      "Longest public commit streak · " + fmt(d.activeDays) + " active days",
      orange,
    );
  }
  if (d.elapsed != null && d.elapsed >= d.activeDays && !d.partial)
    add(
      8,
      "Touch grass",
      d.elapsed - d.activeDays,
      "Days this year without visible commits through the reporting date",
      lime,
    );
  if (d.hour !== null && d.sampleSize)
    add(
      9,
      "After hours",
      (d.hour % 12 || 12) + (d.hour < 12 ? " AM" : " PM"),
      "Peak in UTC · sample of " + d.sampleSize + " commits from your top repo",
      pink,
    );
  if (d.weekdays?.length === 7 && Math.max(...d.weekdays) > 0)
    add(
      10,
      "Weekday warrior",
      days[peak(d.weekdays)],
      fmt(Math.max(...d.weekdays)) + " commits on this weekday · UTC",
      blue,
    );
  if (d.created != null)
    add(
      11,
      "The architect",
      d.created,
      "Currently public repos you created in " + d.year,
      paper,
    );
  add(
    12,
    "Team player",
    fmt(d.prs) + " PRs",
    fmt(d.reviews) + " reviews · " + fmt(d.issues) + " issues opened",
    orange,
  );
  if (d.stars != null)
    add(
      13,
      "Star power",
      d.stars,
      "Stars on public repos you own today · all years",
      ink,
    );
  if (d.pattern && d.sampleSize)
    add(
      14,
      "Famous last words",
      d.pattern,
      "A common theme in " + d.sampleSize + " sampled commit messages",
      lime,
    );
  if (d.previous != null && !d.partial)
    add(
      15,
      "Character development",
      fmt(d.previous) + " → " + fmt(d.commits),
      "Public commits · same period in " + (d.year - 1) + " and " + d.year,
      violet,
    );
  const n = earned(d).length;
  if (n)
    add(
      16,
      "Achievement unlocked",
      n + " badge" + (n === 1 ? "" : "s"),
      "Your collection is ready.",
      pink,
    );
  const p = personality(d);
  add(
    19,
    "Your year in sound",
    trackTitle(d),
    "Your public activity, set to music.",
    ink,
  );
  add(17, "The verdict", p.name, p.description, p.color);
  add(18, "That’s a wrap", "@" + d.username, d.year + " · " + p.name, paper);
  const list = order.flatMap((id) => out.filter((s) => s.id === id));
  const directed = list.map((s, i) => ({
    ...s,
    direction: direct(s.id as Shot, d, s.value, s.caption, list[i - 1]?.id),
  }));
  directed.forEach((s, i) => {
    s.direction.exit = directed[i + 1]?.direction.entry;
  });
  return directed;
}
export function gesture(dx: number, dy: number, ms: number, right: boolean) {
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.45 * Math.abs(dy) && ms < 950)
    return dx < 0 ? 1 : -1;
  if (Math.hypot(dx, dy) < 12 && ms < 330) return right ? 1 : -1;
  return 0;
}
