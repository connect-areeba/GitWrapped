# Favourite Child selection

The award is a deterministic interpretation of visible GitHub contribution evidence. It is not a quality assessment. The existing top repository field still identifies the public project with the most observed personal commit credits and drives the time and headline sample.

## Candidate coverage

The live input is GitHub's public commit-credit groups from January 1 UTC through the reporting endpoint. Up to 100 groups per query are available, with the existing quarterly recovery path for incomplete annual data. Combine disjoint observations by full name and count distinct UTC dates and months. A personal commit credit in the period is required. Exclude nonpublic projects, mirrors, empty projects and untouched forks. A fork with observed personal work or an archived project can win. This cannot identify modifications that GitHub does not credit. PR-only work does not qualify. Merged PR counts are unavailable in this aggregation.

Compare the login and owner case-insensitively. Prefer eligible owned projects. Only when none qualify, compare external projects as an explicitly attributed external contribution spotlight. A sole owned candidate becomes a project spotlight. No candidate yields a null award. With multiple owned projects and no common day or month evidence, compare commit counts only and label the result “Most worked-on public project”.

## Signals

| Signal | Weight | Definition |
| --- | ---: | --- |
| Development days | 25 | Distinct observed dates with personal commit credit |
| Commit credits | 20 | Public personal credits in the selected interval |
| Consistency | 15 | Distinct months with those credits |
| Stars | 15 | Current public count |
| Forks | 5 | Current public count |
| Maintenance | 10 | Nondraft releases published during the selected year, only for fully enumerated histories |
| Documentation | 10 | Fraction of common indicators present among HEAD README.md, HTTP(S) homepage metadata, topics and a cleaned description of at least 20 characters |

A homepage indicator checks metadata only. GitWrapped never requests its URL. These indicators do not measure correctness, file count or project size.

[Scoring implementation](lib/award.ts) uses the same observable indicators for every eligible project. If any project lacks an indicator, drop it across the pool. If a project's date history is truncated, withhold the day and month indicators. Coverage is the sum of the nominal weights of commonly observed signals divided by 100. Confirmed all-zero signals count as observed but earn no points and are removed from the scoring denominator. Confidence is limited for partial accounts, incomplete date samples or count-only ranking. Otherwise at least 90% coverage is high and the rest is medium.

Use the nearest-rank 90th percentile as each signal's reference. If zero, use the maximum. For count signals use min(1, log1p(value) / log1p(reference)). For months and documentation use a capped linear ratio. Renormalize the remaining weights to 100 and sum the resulting points. Sort by unrounded total, stronger evidence completeness, active days, active months, commits and stable ID in ascending code-unit order. The scorer returns ranked candidates and point breakdowns. The recap sends the winner, up to three actual nominees, the winner's points, coverage, missing signals, reasons and confidence. Reasons use observed personal activity and the greatest positive point advantage over the runner-up, or identify a tie-break.

## Cost and preview safety

[Server enrichment](lib/server-award.ts) uses one optional GraphQL nodes batch for up to 12 preliminary leaders under the existing shared request ceiling and deadline. Preliminary selection uses all comparable base signals, including activity, popularity and documentation. Additional evidence can affect ranking only when available for the whole pool. Larger pools still compare every eligible project. Fetch at most 12 releases, six topics and six language byte weights per enriched repository. The city receives up to 20 compact project summaries, reduced further if required by the 16 KiB cache ceiling. The v4 cache isolates the new fields from previous releases.

[Browser preview loader](lib/preview.ts) permits specific paths on GitHub's two official preview origins. It rejects redirects, credentials, queries and unsupported media. Anonymous CORS retrieval has a 2.8-second timeout, a 2 MiB stream ceiling and accepts PNG, JPEG or WebP. Reject tiny, oversized or poorly proportioned artwork. A missing image or failed request returns null for generated poster fallback. No preview binary is stored in Redis.

Tests in [award.test.ts](lib/award.test.ts) cover ownership, forks, missing data, ties, outliers, bounded enrichment, failed previews, demo reconciliation and single-project cases.
