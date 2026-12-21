import {
  buildCandidate,
  projectResults,
  type SourceRepo,
} from "./server-award";
import type { Recap } from "./types";

type Day = { occurredAt: string; commitCount: number };
type Group = {
  repository: SourceRepo;
  contributions: { totalCount: number; nodes?: Day[] };
};
type Activity = {
  commits: Group[];
  prs: Group[];
  issues: Group[];
  reviews: Group[];
};
type Owned = {
  pageInfo: { endCursor: string | null; hasNextPage: boolean };
  nodes: { visibility: string; createdAt: string; stargazerCount: number }[];
};
type Profile = {
  id: string;
  login: string;
  name?: string | null;
  avatarUrl?: string;
  activity: Activity;
  prior?: { commits: Group[] };
  owned?: Owned;
};

export class RecapError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const counts = "{repository {visibility} contributions(first:1) {totalCount}}";
const ownerFields = `owned:repositories(first:100,after:$cursor,ownerAffiliations:[OWNER],privacy:PUBLIC,orderBy:{field:CREATED_AT,direction:DESC}) {
    nodes {visibility createdAt stargazerCount}
    pageInfo {endCursor hasNextPage}
  }`;
const profileQuery = (partition = false) => `
query($login:String!, $from:DateTime!, $to:DateTime!${partition ? "" : ", $cursor:String, $previousFrom:DateTime!, $previousTo:DateTime!"}) {
  user(login:$login) {
    id login
    ${
      partition
        ? ""
        : `name avatarUrl(size:320)
    ${ownerFields}
    prior:contributionsCollection(from:$previousFrom,to:$previousTo) {
      commits:commitContributionsByRepository(maxRepositories:100) ${counts}
    }`
    }
    activity: contributionsCollection(from:$from,to:$to) {
      commits: commitContributionsByRepository(maxRepositories:100) {
        repository {id visibility nameWithOwner isEmpty isMirror isFork isTemplate isArchived stargazerCount forkCount description homepageUrl primaryLanguage {name}}
        contributions(first:100) { totalCount nodes {occurredAt commitCount} }
      }
      prs: pullRequestContributionsByRepository(maxRepositories:100) ${counts}
      issues: issueContributionsByRepository(maxRepositories:100) ${counts}
      reviews: pullRequestReviewContributionsByRepository(maxRepositories:100) ${counts}
    }
  }
}`;

const sampleQuery = `
query($owner:String!, $name:String!, $id:ID!, $from:GitTimestamp!, $to:GitTimestamp!) {
  repository(owner:$owner,name:$name) {
    visibility
    defaultBranchRef {target {... on Commit {
      history(first:100,author:{id:$id}, since:$from, until:$to) {
        nodes {committedDate messageHeadline}
      }
    }}}
  }
}`;

const DAY = 86400000;
export function periods(year: number, now = new Date()) {
  if (!Number.isInteger(year) || year < 2008 || year > now.getUTCFullYear())
    throw new Error("Invalid year");
  const first = Date.UTC(year, 0, 1);
  const end = new Date(Math.min(+now, Date.UTC(year + 1, 0, 1) - 1));
  const prior = new Date(+end);
  prior.setUTCFullYear(year - 1);
  // Compare through Feb 28 when the current date is leap day.
  if (prior.getUTCMonth() !== end.getUTCMonth()) prior.setUTCDate(0);
  return {
    elapsed: Math.floor((+end - first) / DAY) + 1,
    from: new Date(first).toISOString(),
    to: end.toISOString(),
    previousFrom: new Date(Date.UTC(year - 1, 0, 1)).toISOString(),
    previousTo: prior.toISOString(),
  };
}

export function summarizeDays(days: Map<string, number>, year: number) {
  const months = Array<number>(12).fill(0);
  const weekdays = Array<number>(7).fill(0);
  let streakRange: [string, string] | undefined;
  let streak = 0,
    current = 0,
    last = -Infinity,
    commits = 0,
    activeDays = 0;
  for (const [date, count] of Array.from(days).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const time = Date.parse(date);
    if (!date.startsWith(year + "-") || !Number.isFinite(time) || count <= 0)
      continue;
    activeDays++;
    commits += count;
    months[new Date(time).getUTCMonth()] += count;
    weekdays[new Date(time).getUTCDay()] += count;
    current = time - last === DAY ? current + 1 : 1;
    if (current > streak) {
      streak = current;
      streakRange = [
        new Date(time - (streak - 1) * DAY).toISOString().slice(0, 10),
        date,
      ];
    }
    last = time;
  }
  return { commits, months, streak, streakRange, activeDays, weekdays };
}

export async function boundedJSON(response: Response, maximum: number) {
  if (
    !response.body ||
    Number(response.headers.get("content-length")) > maximum
  )
    throw new Error("Invalid response size");
  const reader = response.body.getReader();
  let length = 0,
    body = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      if (length > maximum) {
        await reader.cancel();
        throw new Error("Oversized response");
      }
      body += decoder.decode(part.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(body + decoder.decode());
}

function github() {
  const token = process.env.GITHUB_TOKEN;
  const limit = Number(process.env.MAX_GITHUB_REQUESTS_PER_RECAP || 15);
  if (!token || !Number.isInteger(limit) || limit < 1) throw new Error();
  let left = Math.min(15, limit);
  const deadline = Date.now() + 23000;
  async function query<T>(
    document: string,
    variables: object,
    retry = true,
  ): Promise<T> {
    if (left <= 0 || Date.now() >= deadline)
      throw new Error("Budget exhausted");
    left--;
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(
        Math.max(1, Math.min(10500, deadline - Date.now())),
      ),
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        "User-Agent": "GitWrapped",
      },
      body: JSON.stringify({ query: document, variables }),
    }).catch(() => null);
    if (
      response?.status === 429 ||
      response?.status === 403 ||
      response?.headers.get("x-ratelimit-remaining") === "0"
    ) {
      left = 0;
      throw new RecapError(503, "GitHub is busy. Try again later.");
    }
    if (!response || response.status >= 500) {
      if (retry && left > 0) {
        await new Promise((resolve) =>
          setTimeout(resolve, 200 + Math.random() * 250),
        );
        return query<T>(document, variables, false);
      }
      throw new Error("Temporary failure");
    }
    if (!response.ok) throw new Error();
    if (Number(response.headers.get("x-ratelimit-remaining") ?? 100) < 25)
      left = 0;
    const result = await boundedJSON(response, 1500000);
    if (
      result.errors?.some(
        (e: { type: string; path?: string[] }) =>
          e.type === "NOT_FOUND" &&
          (!e.path || (e.path.length === 1 && e.path[0] === "user")),
      ) &&
      !result.data?.user
    )
      throw new RecapError(
        404,
        "GitHub user not found. Check the spelling and try again.",
      );
    if (
      result.errors?.some(
        (e: { path?: string[] }) =>
          !["owned", "prior", "name", "avatarUrl"].includes(e.path?.[1] ?? ""),
      ) ||
      !result.data
    )
      throw new Error();
    return result.data;
  }
  return { query, remaining: () => left };
}

type Commit = { committedDate: string; messageHeadline: string };
export function analyzeSample(commits: Commit[]) {
  const patterns: [string, RegExp][] = [
    ["Fixes", /^(?:fix(?:ed|es)?|bugfix|hotfix)\b/i],
    ["Features", /^(?:feat|feature|add(?:ed|s)?)\b/i],
    ["Documentation", /^(?:docs?|readme|document)\b/i],
    ["Refactoring", /^(?:refactor|cleanup|clean up)\b/i],
    ["Tests", /^tests?\b/i],
    ["Maintenance", /^(?:chore|deps|bump|update)\b/i],
    ["Merges", /^merge\b/i],
  ];
  const hours = Array<number>(24).fill(0),
    matches = patterns.map(() => 0);
  for (const { committedDate, messageHeadline } of commits) {
    hours[new Date(committedDate).getUTCHours()]++;
    const i = patterns.findIndex(([, regex]) => regex.test(messageHeadline));
    if (i >= 0) matches[i]++;
  }
  // Never pass user-authored strings through to a cache or client.
  const peak = Math.max(...hours),
    common = Math.max(...matches);
  return {
    hour: peak ? hours.indexOf(peak) : null,
    hourly: hours,
    sampleSize: commits.length,
    pattern: common >= 2 ? patterns[matches.indexOf(common)][0] : undefined,
  };
}

const isPublic = (g: Group) => g.repository.visibility === "PUBLIC";
const count = (groups: Group[]) =>
  groups.filter(isPublic).reduce((n, g) => n + g.contributions.totalCount, 0);
const capped = (a: Activity) =>
  Object.values(a).some((groups) => groups.length >= 100);
const truncated = (a: Activity) =>
  a.commits
    .filter(isPublic)
    .some(
      (g) =>
        g.contributions.nodes!.reduce((sum, d) => sum + d.commitCount, 0) !==
        g.contributions.totalCount,
    );

export async function fetchRecap(login: string, year: number): Promise<Recap> {
  const { elapsed, ...range } = periods(year);
  const api = github();
  const { user } = await api.query<{ user: Profile }>(profileQuery(), {
    login,
    ...range,
    cursor: null,
  });
  let activities = [user.activity];
  // Quarterly slices reach beyond the first hundred group results and
  // contain at most 92 UTC dates per repository. Only use complete sets.
  if (capped(user.activity) || truncated(user.activity)) {
    const starts = [0, 3, 6, 9].filter(
      (m) => Date.UTC(year, m) <= Date.parse(range.to),
    );
    if (api.remaining() >= starts.length) {
      const parts: Activity[] = [];
      for (let i = 0; i < starts.length; i += 2) {
        const batch = await Promise.all(
          starts.slice(i, i + 2).map(async (month) => {
            const from = new Date(Date.UTC(year, month)).toISOString();
            const to = new Date(
              Math.min(Date.UTC(year, month + 3) - 1, Date.parse(range.to)),
            ).toISOString();
            const result = await api
              .query<{ user: Profile }>(profileQuery(true), { login, from, to })
              .catch(() => null);
            return result?.user?.activity;
          }),
        );
        if (batch.some((a) => !a)) break;
        parts.push(...(batch as Activity[]));
      }
      if (
        parts.length === starts.length &&
        parts.reduce((n, a) => n + count(a.commits), 0) >=
          count(user.activity.commits)
      )
        activities = parts;
    }
  }
  const days = new Map<string, number>(),
    repos = new Map<string, number>(),
    languages = new Map<string, number>();
  const details = new Map<
    string,
    { source: SourceRepo; dates: Set<string>; sampled: boolean }
  >();
  let top: Group | undefined,
    best = 0,
    external = 0;
  for (const group of activities.flatMap((a) => a.commits).filter(isPublic)) {
    let score = 0;
    const name = group.repository.nameWithOwner;
    const detail = details.get(name) ?? {
      source: group.repository,
      dates: new Set<string>(),
      sampled: false,
    };
    for (const day of group.contributions.nodes!) {
      const date = new Date(day.occurredAt).toISOString().slice(0, 10);
      if (!date.startsWith(year + "-") || date > range.to.slice(0, 10))
        continue;
      if (day.commitCount > 0) detail.dates.add(date);
      score += day.commitCount;
      days.set(date, (days.get(date) ?? 0) + day.commitCount);
    }
    if (!score) continue;
    detail.sampled ||= score !== group.contributions.totalCount;
    details.set(name, detail);
    const total = (repos.get(name) ?? 0) + score;
    repos.set(name, total);
    if (total > best) {
      best = total;
      top = group;
    }
    if (name.split("/")[0].toLowerCase() !== user.login.toLowerCase())
      external += score;
    const language = group.repository.primaryLanguage?.name;
    if (language)
      languages.set(language, (languages.get(language) ?? 0) + score);
  }
  const repo = top?.repository.nameWithOwner ?? null;
  let sample: Partial<Recap> = {};
  if (repo && api.remaining()) {
    const [owner, name] = repo.split("/");
    const result = await api
      .query<{
        repository: {
          visibility: string;
          defaultBranchRef?: { target?: { history?: { nodes: Commit[] } } };
        };
      }>(sampleQuery, {
        owner,
        name,
        id: user.id,
        from: range.from,
        to: range.to,
      })
      .catch(() => null);
    const commits =
      result?.repository?.defaultBranchRef?.target?.history?.nodes;
    if (result?.repository?.visibility === "PUBLIC" && commits)
      sample = analyzeSample(commits);
  }
  let page = user.owned,
    created: number | undefined,
    stars: number | undefined;
  let starSum = 0,
    newRepos = 0;
  for (let i = 0; page && i < 4; i++) {
    for (const item of page.nodes) {
      if (item.visibility !== "PUBLIC") continue;
      starSum += item.stargazerCount;
      const date = Date.parse(item.createdAt);
      if (date >= Date.parse(range.from) && date <= Date.parse(range.to))
        newRepos++;
    }
    if (!page.pageInfo.hasNextPage) {
      stars = starSum;
      created = newRepos;
      break;
    }
    if (
      page.nodes.some((r) => Date.parse(r.createdAt) < Date.parse(range.from))
    )
      created = newRepos;
    if (i === 3 || !api.remaining() || !page.pageInfo.endCursor) break;
    const next: { user: { owned: Owned } } | null = await api
      .query<{ user: { owned: Owned } }>(
        `query($login:String!, $cursor:String){user(login:$login){${ownerFields}}}`,
        { login, cursor: page.pageInfo.endCursor },
      )
      .catch(() => null);
    page = next?.user?.owned;
  }
  const prs = count(activities.flatMap((a) => a.prs)),
    issues = count(activities.flatMap((a) => a.issues)),
    reviews = count(activities.flatMap((a) => a.reviews));
  const stats = summarizeDays(days, year);
  const partial =
    activities.some((a) => capped(a) || truncated(a)) ||
    stats.commits !== count(activities.flatMap((a) => a.commits));
  const evidence = await projectResults(
    [...details].map(([name, d]) =>
      buildCandidate(d.source, repos.get(name)!, d.dates, d.sampled),
    ),
    user.login,
    year,
    partial,
    api.remaining() ? api.query : undefined,
  );
  return {
    ...evidence,
    username: user.login,
    displayName:
      user.name
        ?.trim()
        .replace(/[\u0000-\u001F\u202A-\u202E\u2066-\u2069]/g, "")
        .slice(0, 100) || undefined,
    daily: Array.from(
      { length: elapsed },
      (_, i) =>
        days.get(
          new Date(Date.UTC(year, 0, 1 + i)).toISOString().slice(0, 10),
        ) ?? 0,
    ),
    year,
    ...stats,
    prs,
    issues,
    reviews,
    repo,
    hour: null,
    ...sample,
    elapsed,
    language: top?.repository.primaryLanguage?.name ?? null,
    languages: Object.fromEntries(languages),
    contributions: stats.commits + prs + issues + reviews,
    external,
    repoCount: repos.size,
    avatar: user.avatarUrl?.startsWith("https://avatars.githubusercontent.com/")
      ? user.avatarUrl
      : undefined,
    previous:
      !partial && user.prior && user.prior.commits.length < 100
        ? count(user.prior.commits)
        : undefined,
    stars,
    created,
    partial,
  };
}
