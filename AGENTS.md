# GitWrapped workspace
- Work in this root with pnpm and Next App Router. Preserve Git settings and keep .env.local private and untracked. Never print tokens or log upstream bodies.
- Use server-only credentials, public GitHub contributions, bounded calls and expiring Redis caches. No scheduled jobs or paid dependencies.
- Keep the demo clearly labelled and independent of network access. See lib/types.ts for the shared data contract.
- Run pnpm test, pnpm check and pnpm build. Verify the story and PNG export on desktop and mobile after UI changes.
- Update PROGRESS.md with checks, unresolved issues and next steps.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Phase 2 maintenance
- Read PHASE_2.md for acceptance criteria, DATA.md for metric semantics and FINAL_QA_REPORT.md for validation limits. Keep public commit metrics distinct from combined public activity and sampled labels.
- Keep real and demo inputs separate. Run pnpm lint and pnpm coverage alongside type, unit and build checks.
- Use scripts/verify.mjs with installed Edge, WebKit and Firefox. Browser scripts default to a loopback server and write docs/qa. Review screenshot diffs before committing.
- Treat a passing local build and a verified public deployment as separate milestones. Store no private tokens or environment dumps in reports.

## Phase 3 maintenance
- Read docs/phase3/REPORT.md before changing the story, sound, or cards. Scene IDs are stable. Scene 19 precedes 17 and 18. Use the slide index for sequencing.
- Scope daily totals to the same public commits as months and weekdays. Do not use unrestricted contribution calendars. Treat profile text as untrusted.
- Keep Web Audio opt-in and card art deterministic. Preserve the seven existing production settings on the gitwrapped Hobby project. A push to main can publish automatically.

## Director’s Cut
Read PHASE_4.md, CREATIVE_DIRECTION.md, MOTION_SYSTEM.md, AUDIO_DIRECTION.md and REPOSITORY_SCORING.md. Stable play order comes from lib/chapters.ts. Use lib/scenes.ts for actual evidence-dependent availability. Preserve gw:v4 and public-only candidate selection. Run scripts/director-qa.mjs, node --import tsx scripts/phase4-print.mjs and the existing browser suites. Record real device limits honestly.

## Phase 5
Read PHASE_5.md and AUDIO_DIRECTION.md. Keep the music transport above the keyed visual article. Use scripts/continuity.mjs and scripts/phones.mjs against a local production build. Set SCREENSHOT_DIR and DIRECTOR_DIR to a new evidence directory before running browser suites. Keep real-device limitations explicit.

## Phase 6
Use PHASE_6.md, MOTION_SYSTEM.md and AUDIO_DIRECTION.md for current behavior. Run scripts/swipes.mjs, scripts/continuity.mjs and scripts/phones.mjs with BASE_URL pointing to a production build. Keep one visible foreground and one transport. Avoid wheel or vertical navigation.
