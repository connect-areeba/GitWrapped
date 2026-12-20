import type { Recap } from "./types";
import { lines } from "./lines";
export { badge, mascot } from "./illustrations";
export type Persona = {
  id: number;
  name: string;
  color: string;
  description: string;
  ability: string;
  weakness: string;
  phrase: string;
  rule: string;
};
const profiles = [
  "Night Owl|FF48B0|Your sampled peak lands in the UTC night.|Moonlit focus|Sun glare|Ship by starlight.|Peak 21–04 UTC, sample ≥10, full weight at 50",
  "Commit Goblin|CEFF00|You pack commits into busy days.|Rapid saves|Squash merges|One more checkpoint.|≥50 commits and ≥5 per active day, full at 12",
  "Mad Scientist|16E9EB|Different labs, different experiments.|Cross-pollination|Labelling cables|What if we fork it?|≥4 repos and ≥3 languages, full at 12 repos",
  "Language Collector|FFC100|Your projects span many primary languages.|Syntax switching|Picking favourites|Add another dialect.|≥4 languages, full at 7",
  "Ghost Developer|D5BBFF|A light public footprint leaves plenty to the imagination.|Stealth mode|Spotlights|Catch me in the logs.|Fewer than 5 visible events",
  "Marathon Runner|FF541C|Your commit days form a long chain.|Pacing|Rest days|Keep the chain alive.|≥14 consecutive days, full at 45",
  "Weekend Warrior|47DCFF|Weekend squares stand out on your graph.|Bonus rounds|Monday alarms|Insert weekend.|≥20 commits and ≥40% weekend, full at 80%",
  "Open Source Hero|54F69B|Your commits travel beyond your own repositories.|Bridge building|Fork traffic|Pass it forward.|≥10 external commits and ≥30% external, full at 100",
  "Lone Wolf|B3BFFF|Commits dominate your public trail.|Solo missions|Group calendars|Follow the diff.|≥40 commits with zero observed PRs, issues or reviews, full at 250",
  "Code Critic|FF887B|You leave a trail of pull request reviews.|Detail vision|Tiny fonts|Look again.|≥8 reviews, full at 60",
  "Serial Founder|FCEC54|You opened several new project doors.|Launching|Naming things|Claim the namespace.|≥5 public repos created, full at 15",
  "Comeback Kid|FF724A|Your commit count bounced up over the matching period.|Reboots|Cold starts|Run that again.|Prior 1–20 commits and ≥30 now at ≥3×, full at 10×",
  "One-Trick Wizard|BD92FF|One primary language towers over your commits.|Deep spells|New syntax|Learn the incantation.|≥50 commits, ≥90% in one repo language, full at 100%",
  "Architect|50C5FF|Your work stretches across projects and months.|Long-range plans|Moving walls|Draw it twice.|≥5 repos and ≥6 months active, full at 12 months",
  "Chaos Engineer|FF5BC5|Your busiest month is a dramatic outlier.|Burst speed|Straight lines|Turn up the contrast.|≥50 commits, ≥3 active months, ≥60% in one month, full at 90%",
  "Early Bird|FFBF75|Your sample peaks in the UTC morning.|First light|Snooze buttons|Start with a push.|Peak 05–09 UTC, sample ≥10, full at 50",
  "Bug Hunter|A5FC5D|You open issues that give work a place to start.|Tracking clues|Missing steps|Can you reproduce it?|≥5 issues opened, full at 35",
  "Silent Builder|9ED9ED|Small signals add up to a public trail.|Quiet progress|Loud keyboards|Let the log speak.|Default with ≥5 visible events",
];
export const personas: Persona[] = profiles.map((s, i) => {
  const [name, color, description, ability, weakness, phrase, rule] =
    s.split("|");
  return {
    id: i + 1,
    name: "The " + name,
    color: "#" + color,
    description,
    ability,
    weakness,
    phrase,
    rule,
  };
});
function facts(d: Recap) {
  const langs = Object.values(d.languages ?? {}).filter((v) => v > 0);
  const weekend = (d.weekdays?.[0] ?? 0) + (d.weekdays?.[6] ?? 0);
  const months = d.months.filter((v) => v > 0).length;
  const rebound =
    d.previous !== undefined &&
    d.previous > 0 &&
    d.previous <= 20 &&
    d.commits >= 30 &&
    d.commits >= 3 * d.previous;
  return { langs, weekend, months, rebound };
}
// Scores saturate at the indicated reference level. Ties favor the earlier profile.
export function scores(d: Recap) {
  const { langs, weekend, months, rebound } = facts(d);
  const {
    hour: h,
    sampleSize: n = 0,
    commits: c,
    repoCount: r = 0,
    external: x = 0,
    created: a = 0,
  } = d;
  const daily = c / Math.max(1, d.activeDays),
    peak = Math.max(0, ...d.months) / Math.max(1, c);
  const total = c + d.prs + d.issues + d.reviews;
  const strength = (ok: boolean, v: number, weight = 1) =>
    ok ? weight * (0.7 + 0.3 * Math.min(1, v)) : 0;
  return [
    strength(h !== null && (h < 5 || h >= 21) && n >= 10, n / 50, 1.08),
    strength(c >= 50 && daily >= 5, daily / 12),
    strength(r >= 4 && langs.length >= 3, r / 12, 0.94),
    strength(langs.length >= 4, langs.length / 7, 1.04),
    total < 5 ? 1.2 : 0,
    strength(d.streak >= 14, d.streak / 45),
    strength(c >= 20 && weekend >= 0.4 * c, weekend / (0.8 * c), 1.04),
    strength(x >= 10 && x >= 0.3 * c, x / 100, 1.06),
    strength(c >= 40 && total === c && !d.partial, c / 250, 0.91),
    strength(d.reviews >= 8, d.reviews / 60),
    strength(a >= 5, a / 15),
    strength(rebound, c / ((d.previous || 1) * 10), 1.07),
    strength(
      c >= 50 && Math.max(0, ...langs) >= 0.9 * c,
      Math.max(0, ...langs) / c,
      0.96,
    ),
    strength(r >= 5 && months >= 6, months / 12),
    strength(c >= 50 && months >= 3 && peak >= 0.6, peak / 0.9),
    strength(h !== null && h >= 5 && h <= 9 && n >= 10, n / 50, 1.08),
    strength(d.issues >= 5, d.issues / 35),
    total >= 5 ? 0.5 : 0,
  ];
}
export function personality(d: Recap) {
  const s = scores(d);
  return personas[s.indexOf(Math.max(...s))];
}
export type RoastMode = "Wholesome" | "Sarcastic" | "Savage" | "Disabled";
export function roast(d: Recap, mode: RoastMode = "Sarcastic") {
  if (mode === "Disabled") return "";
  let seed = d.year;
  for (const ch of d.username.toLowerCase())
    seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
  const offset = mode === "Wholesome" ? 0 : mode === "Savage" ? 6 : 3;
  return lines[personality(d).id - 1]
    .split("|")
    [offset + (seed % 3)].replace("{c}", String(d.commits))
    .replace("{r}", String(d.reviews))
    .replace("{a}", String(d.created));
}
export type Badge = {
  id: number;
  name: string;
  description: string;
  rarity: string;
};
const awards: [string, string, (d: Recap) => number | undefined, number[]][] = [
  [
    "First Light|Signal Boost|Supernova",
    "visible contributions",
    (d) => d.contributions,
    [1, 100, 1000],
  ],
  [
    "Save Point|Push Artist|Four Figures",
    "public commits",
    (d) => d.commits,
    [1, 100, 1000],
  ],
  [
    "Hat Trick|Week Link|Chain Reaction",
    "consecutive commit days",
    (d) => d.streak,
    [3, 7, 30],
  ],
  [
    "Groundbreaking|Block Party|Skyline",
    "public repos created",
    (d) => d.created,
    [1, 5, 15],
  ],
  [
    "Duet|Quartet|Orchestra",
    "repo primary languages with commits",
    (d) => facts(d).langs.length,
    [2, 4, 7],
  ],
  [
    "Open Gate|Drawbridge|Merge Lane",
    "pull requests",
    (d) => d.prs,
    [1, 10, 50],
  ],
  [
    "Fresh Eyes|Proof Positive|Sharp Focus",
    "PR reviews",
    (d) => d.reviews,
    [1, 10, 50],
  ],
  [
    "Ticket Stub|Case File|Paper Trail",
    "issues opened",
    (d) => d.issues,
    [1, 5, 25],
  ],
  [
    "First Contact|Cross Border|World Tour",
    "commits outside your own repos",
    (d) => d.external,
    [1, 10, 100],
  ],
  [
    "Quarter Turn|Six Pack|Full Orbit",
    "months with public commits",
    (d) => facts(d).months,
    [3, 6, 12],
  ],
  [
    "Saturday Special|Weekend Shift|Bonus Stage",
    "weekend commits",
    (d) => facts(d).weekend,
    [1, 12, 50],
  ],
  [
    "Second Wind|Updraft|Lift Off",
    "more commits than the matching period last year",
    (d) => (d.previous === undefined ? undefined : d.commits - d.previous),
    [1, 50, 200],
  ],
];
export const achievements = awards.flatMap(([names, unit, value, targets], i) =>
  targets.map((target, j) => ({
    id: i * 3 + j + 1,
    name: names.split("|")[j],
    description:
      target === 1
        ? "Earned for your first " +
          unit.replace(
            /^(weekend commits|public commits|PR reviews|issues|pull requests|visible contributions|commits|public repos|months|repo primary languages)/,
            (word) => word.slice(0, -1),
          ) +
          "."
        : "At least " + target + " " + unit + ".",
    rarity: ["Classic", "Shiny", "Legendary"][j],
    eligible: (d: Recap) => (value(d) ?? -1) >= target,
  })),
);
achievements.push({
  id: 37,
  name: "Phoenix Mode",
  description:
    "Rise from 1–20 commits to at least 30 and triple the prior equivalent period.",
  rarity: "Legendary",
  eligible: (d) => facts(d).rebound,
});
export function earned(d: Recap): Badge[] {
  return achievements
    .filter((a) => a.eligible(d))
    .map(({ id, name, description, rarity }) => ({
      id,
      name,
      description,
      rarity,
    }));
}
