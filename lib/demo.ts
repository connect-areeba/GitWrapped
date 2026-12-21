import { scoreRepositories } from "./award";
import type { Recap } from "./types";
export function demoData(year: number, friend = false): Recap {
  const demo = {
    username: "demo",
    displayName: "Nova Reyes",
    year,
    commits: 1284,
    prs: 93,
    issues: 31,
    reviews: 114,
    streak: 42,
    activeDays: 231,
    months: [72, 84, 95, 80, 112, 122, 78, 138, 150, 148, 109, 96],
    language: "TypeScript",
    repo: "demo/orbit",
    hour: 2,
    contributions: 1522,
    weekdays: [155, 201, 124, 254, 180, 191, 179],
    languages: { TypeScript: 800, Python: 310, CSS: 174 },
    created: 14,
    stars: 435,
    previous: 827,
    pattern: "Fixes",
    sampleSize: 100,
    external: 295,
    repoCount: 23,
    elapsed: 365,
  };
  const data = friend
    ? {
        ...demo,
        username: "pixel",
        displayName: "Kai Park",
        repo: "pixel/radio",
        language: "Python",
        languages: { Python: 601, TypeScript: 245 },
        hour: 7,
        streak: 17,
        commits: 846,
        contributions: 1084,
        months: [87, 43, 53, 74, 65, 109, 54, 63, 71, 72, 89, 66],
        weekdays: [123, 111, 210, 102, 131, 82, 87],
        activeDays: 183,
        repoCount: 18,
        stars: 312,
        created: 6,
      }
    : demo;
  // Preserve monthly totals and reserve an exact run in the middle of the year.
  const days = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1 ? 366 : 365;
  const begin = 134;
  const end = begin + data.streak;
  const daily = Array<number>(days).fill(0);
  const weekdays = Array<number>(7).fill(0);
  const date = (day: number) => new Date(Date.UTC(year, 0, day + 1));
  daily.fill(1, begin, end);
  const rest = daily
    .map((_, i) => i)
    .filter((i) => i < begin - 1 || i > end)
    .sort((a, b) => ((a * 139) % 367) - ((b * 139) % 367));
  for (const i of rest.slice(0, data.activeDays - data.streak)) daily[i] = 1;
  for (const [m, count] of data.months.entries()) {
    const active = daily
      .map((_, i) => i)
      .filter((i) => daily[i] && date(i).getUTCMonth() === m);
    for (let j = active.length; j < count; j++)
      daily[active[(j * 17 + j * j) % active.length]]++;
  }
  daily.forEach((n, i) => (weekdays[date(i).getUTCDay()] += n));
  const hourly = Array<number>(24).fill(3);
  hourly[data.hour] += 28;
  const candidates = ["orbit", "atlas", "stereo"].map((slug, i) => {
    const name = i ? slug : data.repo.split("/")[1];
    const owner = data.username;
    const fullName = owner + "/" + name;
    return {
      name,
      owner,
      fullName,
      id: fullName,
      url: "https://github.com/" + fullName,
      visibility: "PUBLIC" as const,
      commits: (friend ? [282, 106, 81] : [502, 175, 89])[i],
      stars: (friend ? [120, 86, 43] : [184, 118, 55])[i],
      forks: [29, 31, 4][i],
      days: [105, 49, 22][i],
      months: [11, 7, 5][i],
      language: [data.language, "TypeScript", friend ? "Python" : "CSS"][i],
      releases: [6, 3, 1][i],
      readme: true,
      homepage: i === 0,
      description: [
        "A tiny signal processor for creative coding sessions.",
        "A field guide for finding lost projects.",
        "A beat sequencer with a pixel interface.",
      ][i],
    };
  });
  const names = [
    "signal",
    "phase",
    "iris",
    "prism",
    "lotus",
    "afterglow",
    "reverb",
    "chroma",
    "mesh",
    "canvas",
    "noon",
    "loop",
    "tea",
    "frost",
    "orbitals",
    "math",
    "field",
    "tint",
    "cloud",
    "needle",
  ];
  const additional = data.repoCount - candidates.length;
  const remaining =
    data.commits -
    data.external -
    candidates.reduce((sum, c) => sum + c.commits, 0);
  const starBudget =
    data.stars - candidates.reduce((sum, c) => sum + c.stars, 0);
  const split = (n: number, i: number, total: number) =>
    Math.floor((n * (i + 1)) / total) - Math.floor((n * i) / total);
  for (let i = 0; i < additional; i++) {
    const external = i < 5,
      owner = external ? "collective" : data.username,
      name = names[i],
      fullName = owner + "/" + name;
    const commits = external
      ? split(data.external, i, 5)
      : split(remaining, i - 5, additional - 5);
    candidates.push({
      id: fullName,
      name,
      owner,
      fullName,
      url: "https://github.com/" + fullName,
      visibility: "PUBLIC",
      commits,
      stars: external ? 15 + i * 31 : split(starBudget, i - 5, additional - 5),
      forks: i % 5,
      days: Math.min(commits, 1 + (i % 9)),
      months: 1,
      language: data.language,
      releases: 0,
      readme: false,
      homepage: false,
      description: "",
    });
  }
  const { award } = scoreRepositories(candidates, data.username, year);
  const projects = candidates.map(({ fullName, stars, commits }) => ({
    fullName,
    stars,
    commits,
  }));
  return {
    ...data,
    daily,
    weekdays,
    hourly,
    streakRange: [
      date(begin).toISOString().slice(0, 10),
      date(end - 1)
        .toISOString()
        .slice(0, 10),
    ],
    award,
    projects,
    elapsed: days,
  };
}
