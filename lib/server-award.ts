import type { RepositoryCandidate as Repo } from "./types";
import { scoreRepositories } from "./award";
import { approvedImage } from "./preview";

export interface SourceRepo {
  id?: string;
  visibility: string;
  nameWithOwner: string;
  primaryLanguage?: { name: string } | null;
  isMirror?: boolean;
  isFork?: boolean;
  isTemplate?: boolean;
  isArchived?: boolean;
  isEmpty?: boolean;
  stargazerCount?: number;
  forkCount?: number;
  description?: string | null;
  homepageUrl?: string | null;
}

interface Detail {
  id: string;
  visibility: string;
  defaultBranchRef?: { name: string } | null;
  readme?: { __typename: string } | null;
  repositoryTopics?: { nodes: { topic: { name: string } }[] };
  languages?: { edges: { size: number; node: { name: string } }[] };
  releases?: {
    nodes: { isDraft: boolean; publishedAt?: string | null }[];
    pageInfo: { hasNextPage: boolean };
  };
  openGraphImageUrl?: string;
  usesCustomOpenGraphImage?: boolean;
}
const metadataQuery = `query($ids:[ID!]!) {
 nodes(ids:$ids) { ... on Repository {
    id visibility openGraphImageUrl usesCustomOpenGraphImage
    defaultBranchRef {name}
    readme:object(expression:"HEAD:README.md"){__typename}
    repositoryTopics(first:6){nodes{topic{name}}}
    languages(first:6,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}
    releases(first:12,orderBy:{field:CREATED_AT,direction:DESC}){
      nodes{isDraft publishedAt} pageInfo{hasNextPage}
    }
 } }
}`;
function clean(text: string) {
  if (
    /gh[pousr]_|github_pat_|-----BEGIN|password|bearer |token[:=]|api[_ -]?key/i.test(
      text,
    )
  )
    return "";
  return text
    .replace(/[\u0000-\u001F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/https?:\/\/\S+|\S+@\S+|\S{40,}/gi, "…")
    .trim()
    .slice(0, 140);
}
export function buildCandidate(
  repo: SourceRepo,
  commits: number,
  dates: Set<string>,
  sampled: boolean,
): Repo {
  const [owner, name] = repo.nameWithOwner.split("/");
  return {
    id: repo.id || repo.nameWithOwner,
    owner,
    name,
    fullName: repo.nameWithOwner,
    url: "https://github.com/" + repo.nameWithOwner,
    visibility: "PUBLIC",
    isFork: repo.isFork,
    isMirror: repo.isMirror,
    isEmpty: repo.isEmpty,
    isArchived: repo.isArchived,
    isTemplate: repo.isTemplate,
    language: repo.primaryLanguage?.name,
    stars: repo.stargazerCount,
    forks: repo.forkCount,
    commits,
    days: dates.size,
    months: new Set([...dates].map((d) => d.slice(0, 7))).size,
    sampled,
    description:
      repo.description === undefined
        ? undefined
        : clean(repo.description || ""),
    homepage:
      repo.homepageUrl === undefined
        ? undefined
        : /^https?:\/\//i.test(repo.homepageUrl || ""),
  };
}
export async function projectResults(
  repos: Repo[],
  login: string,
  year: number,
  partial: boolean,
  query?: <T>(query: string, variables: object) => Promise<T>,
) {
  const initial = scoreRepositories(repos, login, year, partial);
  const ids = initial.ranked
    .slice(0, 12)
    .map((r) => r.repo.id)
    .filter((id) => !id.includes("/"));
  if (ids.length && query) {
    const metadata = await query<{ nodes: (Detail | null)[] }>(metadataQuery, {
      ids,
    }).catch(() => null);
    for (const record of metadata?.nodes ?? []) {
      if (!record || record.visibility !== "PUBLIC") continue;
      const r = repos.find((r) => r.id === record.id);
      if (!r) continue;
      r.defaultBranch = record.defaultBranchRef?.name;
      r.readme =
        record.readme === undefined
          ? undefined
          : record.readme?.__typename === "Blob";
      r.topics = record.repositoryTopics?.nodes.map((n) => n.topic.name);
      if (record.languages)
        r.languageBytes = Object.fromEntries(
          record.languages.edges.map((e) => [e.node.name, e.size]),
        );
      if (record.releases && !record.releases.pageInfo.hasNextPage)
        r.releases = record.releases.nodes.filter(
          (n) => !n.isDraft && n.publishedAt?.startsWith(year + "-"),
        ).length;
      r.image = approvedImage(record.openGraphImageUrl);
      r.customImage = record.usesCustomOpenGraphImage;
    }
  }
  const { award } = scoreRepositories(repos, login, year, partial);
  // Only the winner needs a cover. Keep the rest small for the versioned 16 KiB cache.
  if (award)
    award.nominees = award.nominees.map(
      ({
        id,
        owner,
        name,
        fullName,
        url,
        visibility,
        commits,
        days,
        months,
        stars,
        language,
      }) => ({
        id,
        owner,
        name,
        fullName,
        url,
        visibility,
        commits,
        days,
        months,
        stars,
        language,
      }),
    );
  const projects = repos
    .slice()
    .sort(
      (a, b) => b.commits - a.commits || a.fullName.localeCompare(b.fullName),
    )
    .slice(0, 20)
    .map(({ fullName, commits, stars }) => ({ fullName, commits, stars }));
  return { award: award ?? null, projects };
}
