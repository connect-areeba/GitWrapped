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
  hour: number | null;
}
