# GitWrapped workspace

- Work in this root with pnpm and Next App Router. Preserve Git settings and keep `.env.local` private and untracked. Never print tokens or log upstream bodies.
- Use server-only credentials, public GitHub contributions, bounded calls and expiring Redis caches (`gw:v4`). No scheduled jobs or paid dependencies.
- Keep the demo clearly labelled and independent of network access. See `lib/types.ts` for the shared data contract.
- Run `pnpm lint`, `pnpm test`, `pnpm coverage`, `pnpm check` and `pnpm build`. Verify the story and PNG/WAV/video exports on desktop and mobile after UI changes.
- Treat a passing local build, a verified Vercel preview deployment and a verified public production release as separate milestones. A push to `main` can publish automatically.
- Update `PROGRESS.md` and `context.md` with checks, unresolved issues and next steps.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Visual design preservation (mandatory)

The existing visual design is owner-approved and is the authoritative visual baseline. Refine and extend the experience; do **not** redesign it.

- Do not redesign existing scenes, layouts, the landing page, trading cards or the Favourite Child ceremony.
- Do not change typography, colour palettes, textures, illustrations, mascots, artwork or visual hierarchy.
- Do not simplify custom cinematic animations into generic transitions or replace custom visuals with generic component-library styling, generic gradients or glassmorphism.
- Do not make unsolicited aesthetic improvements.
- Capture baseline screenshots before any authorized visual modification and compare before/after captures. If a technical fix requires a noticeable visual change, explain why and request explicit owner approval first.

## Current baseline — Phase 6 · Encore (`codex/phase-6-encore`)

- Read `context.md`, `PHASE_6.md`, `PHASE_6_ACCEPTANCE_AUDIT.md`, `MOTION_SYSTEM.md`, `AUDIO_DIRECTION.md`, `CREATIVE_DIRECTION.md`, `DATA.md` and `REPOSITORY_SCORING.md` before making changes.
- Active development branch is `codex/phase-6-encore` (not yet merged to `main`). Production on `main` (`136510b`, deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`) remains on Phase 5 and is preserved for rollback.
- Canonical 19-scene play order comes from `lib/chapters.ts` (`1–4, 6–15, 5, 16, 19, 17, 18`); evidence-dependent availability comes from `lib/scenes.ts`. Scene IDs are stable; use the slide index for numbering and navigation.
- Horizontal navigation (`app/usePlayback.ts`, `lib/playback.ts`, `app/preparation.ts`) supersedes Phase 5 vertical navigation (`app/useVertical.ts` is deleted). Keep one mounted visible foreground (`<article>`), one persistent opt-in `AudioContext` transport above the keyed article, and no wheel or vertical scene turns.
- Keep public commit metrics distinct from combined public activity and sampled labels; treat all GitHub profile text as untrusted; preserve `gw:v4` caching, public-only candidate selection and the seven production environment variables on the `gitwrapped` Hobby project.
- Set `SCREENSHOT_DIR` and `DIRECTOR_DIR` to a disposable or phase-specific directory and point `BASE_URL` at a local production build when running `scripts/swipes.mjs`, `scripts/continuity.mjs`, `scripts/phones.mjs`, `scripts/director-qa.mjs`, `scripts/verify.mjs`, `scripts/verify-studio.mjs` and `scripts/verify-music.mjs`. Keep real-device limitations explicit.

## Historical phase notes (superseded where noted)

- **Phase 2 (`PHASE_2.md`, `FINAL_QA_REPORT.md`):** Historical 18-scene mobile expansion and pre-deployment QA log. Superseded by Phases 3–6 for scene count (now 19), deployment status and audio/cards. Metric semantics remain active in `DATA.md`.
- **Phase 3 (`docs/phase3/REPORT.md`):** Historical personalized intro, sound, contribution art and two-sided card release. Cache namespace `gw:v3` is superseded by `gw:v4`; playback order is superseded by Phase 4 (`lib/chapters.ts`).
- **Phase 4 (`PHASE_4.md`, `docs/phase4/REPORT.md`):** Historical Director's Cut release establishing the 6-act 19-scene order, Favourite Child award and `gw:v4` cache. Six-chapter audio mapping is superseded by Phase 6's 19-scene arrangements (`lib/arrangements.ts`).
- **Phase 5 (`PHASE_5.md`):** Historical vertical Reels-style playback release (currently live on `main` @ `136510b`). Vertical gesture input (`app/useVertical.ts`) and 7-channel audio loop are superseded on `codex/phase-6-encore` by horizontal playback and 19 scene arrangements. PWA installability and persistent single-clock audio concepts remain active.
