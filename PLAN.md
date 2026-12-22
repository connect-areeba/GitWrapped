# Release plan

## Active phase — Phase 6 · Encore (`codex/phase-6-encore`)

[Release checks](PHASE_6.md) · [Acceptance audit (76.25%)](PHASE_6_ACCEPTANCE_AUDIT.md) · [Project context](context.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

Horizontal navigation (`app/usePlayback.ts`, `lib/playback.ts`, `app/preparation.ts`) supersedes Phase 5 vertical input on `codex/phase-6-encore`, while preserving the persistent music clock, preparation gate, single foreground, `gw:v4` Redis contract, and existing Vercel Hobby project. Production on `main` (`136510b`, deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`) remains on Phase 5 for rollback until Phase 6 is completed, verified on preview, and explicitly approved for release.

### Proposed remaining Phase 6 roadmap (pending owner approval)

> [!IMPORTANT]
> Phases 6B–6G below are **proposed and not yet started or approved**. All future refinements must preserve the owner-approved visual design baseline recorded in `AGENTS.md`, `context.md`, and `CREATIVE_DIRECTION.md`.

- **Phase 6A — Context Consolidation:** Completed on `codex/phase-6-encore` (awaiting owner approval). Reconciled documentation, created `PHASE_6_ACCEPTANCE_AUDIT.md`, labelled historical docs, and codified visual design preservation.
- **Phase 6B — Soundtrack Refinement (Proposed):** Improve stereo imaging/production depth, add extended-hold and revisit variation, address scene-specific musical gaps (Scene 14 scratches/glitches, Scene 5 suspense→celebration arc, Scene 10 drop, Scene 18 outro), and fix `beatClock()` Scene 17 energy.
- **Phase 6C — Motion Refinement (Proposed):** Introduce controlled cut/entry overlap or tuned pacing toward the 1.1–1.7 s ordinary transition target without foreground collisions, refine horizontal choreography in `lib/transitions.ts` (`tear`/`page`), and evaluate abortable preparation.
- **Phase 6D — Technical Cleanup (Proposed):** Reconcile `Studio.tsx` 24/30 fps label and PNG effect deps, derive Award poster host dynamically in `lib/print.ts`, remove unused `/owl.webp` preload on Scene 9, and remove Phase 5 dead code (`--travel`, unused `reverse` prop, legacy 7-channel helpers).
- **Phase 6E — Comprehensive QA (Proposed):** Run full-motion cross-engine swipe/transition suites (removing `reducedMotion: "reduce"` blind spot), add Scene 5 autoplay-gating and audio-variation tests, perform production bundle audit, refresh recordings, and capture before/after screenshots.
- **Phase 6F — Preview Deployment & Owner Review (Proposed):** Validate Vercel branch preview on `gitwrapped`, complete owner review of audio/video/motion, and run physical iPhone Safari and Android Chrome checks.
- **Phase 6G — Production Release (Proposed):** Merge `codex/phase-6-encore` into `main`, confirm Vercel promotion and live verification on `https://gitwrapped-ten.vercel.app/`, and retain `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` for rollback.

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
