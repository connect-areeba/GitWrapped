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
  avatar?: string;
  partial?: boolean;
  elapsed?: number;
  stale?: boolean;
  hour: number | null;
}

