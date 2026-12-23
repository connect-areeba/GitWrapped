# Release plan

## Active phase — Phase 6 · Encore (`codex/phase-6-encore`)

[Release checks](PHASE_6.md) · [Acceptance audit (76.25%)](PHASE_6_ACCEPTANCE_AUDIT.md) · [Project context](context.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

Horizontal navigation (`app/usePlayback.ts`, `lib/playback.ts`, `app/preparation.ts`) supersedes Phase 5 vertical input on `codex/phase-6-encore`, while preserving the persistent music clock, preparation gate, single foreground, `gw:v4` Redis contract, and existing Vercel Hobby project. Production on `main` (`136510b`, deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`) remains on Phase 5 for rollback until Phase 6 is completed, verified on preview, and explicitly approved for release.

### Approved Phase 6 roadmap

> [!IMPORTANT]
> Phases 6A and 6B are approved, Phase 6C is complete (`70d5050`), and Phase 6D technical cleanup is complete locally (awaiting owner approval before Phase 6E). All refinements preserve the owner-approved visual design baseline recorded in `AGENTS.md`, `context.md`, and `CREATIVE_DIRECTION.md`.

- **Phase 6A — Context Consolidation:** Completed & approved (`331cbb8`). Reconciled documentation, created `PHASE_6_ACCEPTANCE_AUDIT.md`, labelled historical docs, and codified visual design preservation.
- **Phase 6B — Soundtrack Refinement:** Completed & approved (`e92e97f`). Upgraded to 44.1 kHz stereo 3-stem synthesis, 18 bespoke personality themes, 5-variant extended-listening & revisit evolution, special musical moments, and stereo WAV/MP4 exports ([docs/phase6b/REPORT.md](docs/phase6b/REPORT.md)).
- **Phase 6C — Motion Refinement:** Completed (`70d5050`). Event-driven WAAPI `exit`/`enter` completion with bounded fallbacks, `phase === "rest"` neighbor scheduling, `1.517 s` median total pacing (`27/27` pure ordinary pairs `1.406–1.675 s`), horizontal `page`/`tear` choreography, abortable deduplicated preparation (removing Scene 9 `/owl.webp`), full-motion 3-engine QA, Scene 5 autoplay gating, and settled visual invariance ([docs/phase6c/REPORT.md](docs/phase6c/REPORT.md)).
- **Phase 6D — Technical Cleanup:** Completed & approved (`9be4139`). Corrected `Studio.tsx` `target 24 fps` label & PNG/video dependency separation, replaced hardcoded Award poster host with trusted `siteHost()` in `lib/print.ts`, removed obsolete Phase 5 `reverse` prop & `direction.arrangement`, tightened offscreen canvas & `reel.ts` timer cleanup, verified steady-state post-GC resource stability (`0` node/listener growth), audited bundle/dependencies/security, and reconciled docs ([docs/phase6d/REPORT.md](docs/phase6d/REPORT.md)).
- **Phase 6E — Comprehensive QA:** Completed locally (awaiting owner approval to push & deploy Phase 6F preview). Verified all 13 automated local QA suites + live GitHub lookup + `20/20` bit-identical visual diff + refreshed Lighthouse (`100` A11y / `100` SEO) ([docs/phase6e/REPORT.md](docs/phase6e/REPORT.md)).
- **Phase 6F — Preview Deployment & Owner Review:** Deployed `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt` @ `11020cf` (`https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app`, Vercel SSO protected); awaiting owner physical-device review & Preview env scoping ([docs/phase6f/REPORT.md](docs/phase6f/REPORT.md)).
- **Phase 6G — Production Release (Planned):** Merge `codex/phase-6-encore` into `main`, confirm Vercel promotion and live verification on `https://gitwrapped-ten.vercel.app/`, and retain `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` for rollback.

---

## Historical shipped phases (completed)

### Phase 1 — Initial 2026 foundation (`1102c54`–`a93a694`)
1. Set up the root Next.js project, shared `Recap` contract, and poster assets.
2. Connected bounded public GitHub GraphQL retrieval and Upstash Redis caching to username lookup.
3. Delivered the isolated demo, interactive 6-slide story, link sharing, and downloadable trading card.
4. Refined desktop/mobile poster layout, live data, error paths, and keyboard navigation.

### Phase 2 — 18-scene mobile redesign (`d2b7676`, `e400397`, `1ee48a4`)
See [PHASE_2.md](PHASE_2.md) and [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md) for the historical 18-scene mobile redesign, personalities, mascots, badges, roasts, `/compare`, and local export studio. *(Superseded by Phases 3–6 for scene count and deployment status.)*

### Phase 3 — Personalization, sound & first verified production release (`db920e8`)
Added personalized intro, daily commit history, Web Audio SFX & generated music, sealed card reveal, two-sided cards, and `gw:v3` caching; shipped to `https://gitwrapped-ten.vercel.app/`. See [docs/phase3/REPORT.md](docs/phase3/REPORT.md).

### Phase 4 — The Director's Cut (`b577f86`, `e59912c`)
Established the 6-act, 19-scene canonical order (`lib/chapters.ts`), Favourite Child scoring and ceremony (`REPOSITORY_SCORING.md`), 5 physical card editions, and `gw:v4` cache namespace. See [PHASE_4.md](PHASE_4.md) and [docs/phase4/REPORT.md](docs/phase4/REPORT.md).

### Phase 5 — Immersive vertical experience (`7c21c47`, `136510b` · live on `main`)
Added PWA installability, vertical Reels-style controls, 18 reversible Canvas transitions, and the persistent single-clock audio transport. Preserved as `136510b` / `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` for rollback. See [PHASE_5.md](PHASE_5.md).
