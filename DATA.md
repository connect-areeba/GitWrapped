# Public activity data contract

The live API accepts one public GitHub username at /api/recap?username=… and uses GitHub GraphQL on the server. The configured year runs from January 1 UTC through the current instant or December 31 UTC, whichever comes first. Elapsed days include today. Prior-year commit credit uses the same UTC month, day and time, with February 29 mapped to February 28. Periods can differ by one day in leap years.

## What each number means

- Contributions are the sum of visible public commit, pull request, review and issue contribution credits returned in the selected range. This definition excludes repository creations, restricted activity and other possible GitHub profile calendar events. The API deliberately avoids using the calendar total as a public count.
- Commits use contribution credit, which can differ from raw Git history. Active days, weekday totals, month totals, breaks and streaks use those public commits grouped by the UTC date of GitHub's occurredAt. A commit-free day can still include other contributions. An empty account has no inferred time, language or top repository.
- Top repository and repository count use repositories receiving public commit credit. External commits went to a repository owned by another account, potentially including an organization the author belongs to. Language weights use these commit counts grouped by the repository's current primary language. Unknown languages are omitted. This does not identify the files or languages actually edited.
- Stars are current stargazer counts on currently public owned repositories, including forks. Created counts those repositories whose creation timestamp fell in the selected interval. Deleted repositories, transferred repositories and repositories now private are outside this scope.
- The optional time sample uses up to 100 author-filtered default-branch commits in the leading repository. Its UTC hour uses committedDate, with the earliest hour winning ties. Safe headline categories require at least two matching prefixes. No raw headline enters a response or cache.
- Prior-year figures are omitted for incomplete comparisons. A dash denotes unavailable data. Comparison month ties show the first peak and the number of additional matching months. The demo is a separate fictional dataset.

## Request limits and failure handling

A baseline request combines annual public activity groups, prior-year commit counts, the account avatar and the first owned page. Each contribution category initially requests up to 100 repository groups. Groups are filtered for public visibility before aggregation. Capped results or incomplete daily counts trigger up to four non-overlapping quarterly queries, two at a time. These can recover repositories across different periods. A capped quarter or incomplete daily count sets partial. Partial results may undercount, particularly on extremely active accounts.

Owned repositories use at most four cursor pages of 100, newest first. Stars are omitted without a full scan. Created counts are omitted unless the scan covers the selected year. Missing optional metrics do not imply zero. A typical profile requires one or two GitHub calls. All queries, pagination and retries share the lower of MAX_GITHUB_REQUESTS_PER_RECAP and 15. Network and 5xx failures allow one delayed retry within a 23-second GitHub budget. Optional work stops near quota exhaustion. GraphQL responses are bounded to 1.5 MB and cache entries to 16 KiB.

## Cost and privacy

- A process keeps 256 entries, coalesces concurrent lookups by normalized username and year, and permits up to six concurrent new lookups. A warm hit costs zero Redis commands. A Redis hit costs one GET. A cold success normally costs four commands across three round trips.
- Cache keys use gw:v2, configured year and lowercase username. Refresh is demand-driven. Fresh TTL defaults to six hours, capped at 24 hours. Missing users expire within five minutes and partial results within ten. After expiry a matching positive entry may be reused on upstream failure for at most one extra hour, marked stale with no-store. A confirmed missing user overrides stale data. Public visibility can change between refreshes.
- Cold limits use eight attempts per minute, keyed by a truncated hash of the Vercel client IP. Other environments share a local fallback identifier. Raw client addresses are never sent to Redis. A bounded local counter survives Redis eviction on the same process. On Redis failures a cooldown limits further calls and the local cold limit drops to three. These controls are best effort across cold starts and distributed instances. They do not guarantee a monthly cost ceiling. Monitor monthly Upstash commands, storage and bandwidth.
- No account sign-in or persistent user database is required. Recap and comparison URLs include public usernames. Shared URLs load fresh data as caches expire. Browser downloads stay on the device.
