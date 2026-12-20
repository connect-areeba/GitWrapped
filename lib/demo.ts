import type { Recap } from "./types";
export function demoData(year: number, friend = false): Recap {
  const demo = {
    username: "demo",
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
  return friend
    ? {
        ...demo,
        username: "pixel",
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
}
