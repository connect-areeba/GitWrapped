# GitWrapped — The Director’s Cut

> [!NOTE]
> **Historical document (Phase 4).** Preserved for archival reference. Six-act canonical order (`lib/chapters.ts`), Favourite Child scoring (`REPOSITORY_SCORING.md`), and `gw:v4` caching remain active; six-chapter audio mapping has been superseded on `codex/phase-6-encore` by 19 scene arrangements. See [context.md](context.md) and [PHASE_6.md](PHASE_6.md) for current project state.

## Baseline and scope
Branch codex/phase-4-directors-cut starts at db920e8 on main. Preserve that commit and production deployment dpl_3DzueBhrfAFtsukwUNpigxQdP1K7. The 84 existing Node tests and a fresh Edge traversal of the public release including real lookup passed. Captures are in docs/phase4/baseline. Mobile Lighthouse on the unchanged build scored 94 with 2.42 s LCP. The prior Phase 3 report recorded 97.

## Audit and plan
- Home and Intro already establish the brand. Keep the chrome poster, add film credits, real fetch status and a terminal iris opening. Preserve canonical handles.
- Story currently divides most screens between a left-aligned statistic and isolated artwork. Art duplicates towers on 3 and 11, bar charts on 6 and 10, and leaves large flat gaps, especially on 12 and 15. Replace these with distinct staged compositions. Group lib/scenes into six chapters. Store chapter, transition, timing, evidence and copy in the director registry.
- The repository folder on 5 discloses the leading repo immediately. Move the award after the wider activity arc. Expand public metadata within the existing budget. Add transparent ranking, nominees, sealed envelope, trophy, optional preview and poster.
- Collection and Reveal need stronger hierarchy and callbacks. Music needs separate chapters, expressive motion and a quieter idle state. Studio, print and reel need distinct materials, crop-safe art and timed highlights. Keep privacy and comparison intact.
- Acceptance passes cover composition, motion and audio, then touch, accessibility, browser playback, resource limits and file decoding. Keep the local production build, branch preview and public release checks separate.

## Release and rollback
Verify the branch on the existing gitwrapped project before merging. Confirm production deployment SHA and alias after main advances. If a release needs rollback, promote the retained db920e8 deployment in the same Vercel project, then revert the merge on main in a reviewed corrective commit. Never reset shared history. Keep previous cache namespaces isolated until expiry.

See [Phase 4 release evidence](docs/phase4/REPORT.md) for the three review passes, 98 tests, browser checks, decoded samples, hardware gaps and Lighthouse results.
