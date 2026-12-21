export interface Recap {
  username: string;
  year: number;
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  streak: number;
  activeDays: number;
  months: number[];
  language: string | null;
  repo: string | null;
  award?: RepositoryAward | null;
  projects?: ProjectEvidence[];
  hourly?: number[];
  streakRange?: [string, string];

  contributions?: number;
  weekdays?: number[];
  languages?: Record<string, number>;
  created?: number;
  stars?: number;
  previous?: number;
  pattern?: string;
  sampleSize?: number;
  external?: number;
  repoCount?: number;
  daily?: number[];
  displayName?: string;
  avatar?: string;
  partial?: boolean;
  elapsed?: number;
  stale?: boolean;
  hour: number | null;
}

export interface ProjectEvidence {
  fullName: string;
  commits: number;
  stars?: number;
}
export interface RepositoryCandidate extends ProjectEvidence {
  id: string;
  name: string;
  owner: string;
  url: string;
  days?: number;
  months?: number;
  forks?: number;
  language?: string;
  description?: string;
  image?: string;
  customImage?: boolean;
  visibility: "PUBLIC" | "PRIVATE" | "INTERNAL";
  isEmpty?: boolean;
  isFork?: boolean;
  isMirror?: boolean;
  isArchived?: boolean;
  isTemplate?: boolean;
  defaultBranch?: string;
  releases?: number;
  readme?: boolean;
  homepage?: boolean;
  topics?: string[];
  languageBytes?: Record<string, number>;
  sampled?: boolean;
  mergedPRs?: number;
}
export interface RepositoryAward {
  winner: RepositoryCandidate;
  nominees: RepositoryCandidate[];
  title: string;
  reasons: string[];
  coverage: number;
  confidence: "high" | "medium" | "limited";
  missing: string[];
  external: boolean;
  year: number;
  eligible: number;
  points: Record<string, number>;
}
