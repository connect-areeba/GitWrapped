import type { Recap } from "./types";

type Day = { occurredAt: string; commitCount: number };
type Group = {
  repository: {
    visibility: string;
    nameWithOwner: string;
    primaryLanguage?: { name: string } | null;
  };
  contributions: { totalCount: number; nodes?: Day[] };
};
type Profile = {
  id: string;
  login: string;
  activity: {
    commits: Group[];
    prs: Group[];
    issues: Group[];
    reviews: Group[];
  };
};

export class RecapError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const counts = "{repository {visibility} contributions(first:1) {totalCount}}";
const profileQuery = (commitsOnly = false) => `
query($login:String!, $from:DateTime!, $to:DateTime!) {
  user(login:$login) {
    id login
    activity: contributionsCollection(from:$from,to:$to) {
      commits: commitContributionsByRepository(maxRepositories:100) {
        repository {visibility nameWithOwner primaryLanguage {name}}
        contributions(first:100) {
          totalCount nodes {occurredAt commitCount}
        }
      }
      ${
        commitsOnly
          ? ""
          : `prs: pullRequestContributionsByRepository(maxRepositories:100) ${counts}
      issues: issueContributionsByRepository(maxRepositories:100) ${counts}
      reviews: pullRequestReviewContributionsByRepository(maxRepositories:100) ${counts}`
      }
    }
  }
}`;

const sampleQuery = `
query($owner:String!, $name:String!, $id:ID!, $from:GitTimestamp!, $to:GitTimestamp!) {
  repository(owner:$owner,name:$name) {
    visibility
    defaultBranchRef {target {... on Commit {
      history(first:100,author:{id:$id}, since:$from, until:$to) {
        nodes {committedDate}
      }
    }}}
  }
}`;

export function summarizeDays(days: Map<string, number>, year: number) {
  const months = Array<number>(12).fill(0);
  let streak = 0,
    current = 0,
    last = -Infinity,
    commits = 0;
  for (const date of Array.from(days.keys()).sort()) {
    if (!date.startsWith(year + "-")) continue;
    const count = days.get(date)!;
    commits += count;
    months[Number(date.slice(5, 7)) - 1] += count;
    const time = Date.parse(date);
    current = time - last === 86400000 ? current + 1 : 1;
    streak = Math.max(streak, current);
    last = time;
  }
  return { commits, months, streak, activeDays: days.size };
}

async function query<T>(query: string, variables: object): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error();
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(14000),
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "User-Agent": "GitWrapped",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (
    response.status === 429 ||
    response.headers.get("x-ratelimit-remaining") === "0"
  )
    throw new RecapError(503, "GitHub is busy. Try again later.");
  if (!response.ok) throw new Error();
  const result = await response.json();
  if (result.errors?.[0]?.type === "NOT_FOUND")
    throw new RecapError(
      404,
      "GitHub user not found. Check the spelling and try again.",
    );
  if (result.errors?.length || !result.data) throw new Error();
  return result.data;
}

export async function fetchRecap(login: string, year: number): Promise<Recap> {
  const variables = {
    login,
    from: year + "-01-01T00:00:00Z",
    to: year + "-12-31T23:59:59Z",
  };
  const limit = Number(process.env.MAX_GITHUB_REQUESTS_PER_RECAP || 15);
  if (!Number.isInteger(limit) || limit < 1) throw new Error();
  const { user } = await query<{ user: Profile }>(profileQuery(), variables);
  let requests = 1;
  const isPublic = (g: Group) => g.repository.visibility === "PUBLIC";
  const count = (groups: Group[]) =>
    groups.filter(isPublic).reduce((n, g) => n + g.contributions.totalCount, 0);
  const groups = user.activity.commits.filter(isPublic);
  // A cursor belongs to one repository. For busy profiles, fetch four
  // non-overlapping quarters so each repository fits in one 100-day page.
  const busy = groups.filter(
    (group) =>
      group.contributions.nodes!.reduce((n, d) => n + d.commitCount, 0) !==
      group.contributions.totalCount,
  );
  if (busy.length) {
    if (limit < 5)
      throw new RecapError(503, "This profile exceeds the recap size limit.");
    for (const group of busy) group.contributions.nodes = [];
    const quarterQuery = profileQuery(true);
    await Promise.all(
      [0, 3, 6, 9].map(async (month) => {
        const from = new Date(Date.UTC(year, month)).toISOString();
        const to = new Date(Date.UTC(year, month + 3) - 1000).toISOString();
        const { user: quarter } = await query<{ user: Profile }>(quarterQuery, {
          login,
          from,
          to,
        });
        requests++;
        for (const group of busy) {
          const match = quarter.activity.commits.find(
            (g) =>
              isPublic(g) &&
              g.repository.nameWithOwner === group.repository.nameWithOwner,
          );
          if (match)
            group.contributions.nodes!.push(...match.contributions.nodes!);
        }
      }),
    );
    if (
      busy.some(
        (group) =>
          group.contributions.nodes!.reduce((n, d) => n + d.commitCount, 0) !==
          group.contributions.totalCount,
      )
    )
      throw new RecapError(
        503,
        "Could not load every commit day. Try again later.",
      );
  }
  const days = new Map<string, number>();
  let best = 0,
    top: Group | undefined;
  for (const group of groups) {
    let score = 0;
    for (const day of group.contributions.nodes!) {
      const date = day.occurredAt.slice(0, 10);
      if (!date.startsWith(year + "-")) continue;
      score += day.commitCount;
      days.set(date, (days.get(date) ?? 0) + day.commitCount);
    }
    if (score > best) {
      top = group;
      best = score;
    }
  }
  const repo = top?.repository.nameWithOwner ?? null;
  let hour: number | null = null;
  if (repo && requests < limit) {
    const [owner, name] = repo.split("/");
    const sample = await query<{
      repository: {
        visibility: string;
        defaultBranchRef?: {
          target: { history: { nodes: { committedDate: string }[] } };
        };
      };
    }>(sampleQuery, {
      owner,
      name,
      id: user.id,
      from: variables.from,
      to: variables.to,
    }).catch(() => null);
    if (sample?.repository?.visibility === "PUBLIC") {
      const hours = Array<number>(24).fill(0);
      for (const commit of sample.repository.defaultBranchRef?.target.history
        .nodes ?? [])
        hours[new Date(commit.committedDate).getUTCHours()]++;
      const max = Math.max(...hours);
      if (max) hour = hours.indexOf(max);
    }
  }
  return {
    username: user.login,
    year,
    ...summarizeDays(days, year),
    prs: count(user.activity.prs),
    issues: count(user.activity.issues),
    reviews: count(user.activity.reviews),
    language: top?.repository.primaryLanguage?.name ?? null,
    repo,
    hour,
  };
}
