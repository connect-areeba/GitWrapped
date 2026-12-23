# Progress — 2026 edition

## Current status — Phase 6 · Encore (`codex/phase-6-encore`)

[Release checks](PHASE_6.md) · [Acceptance audit (76.25%)](PHASE_6_ACCEPTANCE_AUDIT.md) · [Project context](context.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

- **Branch & deployment split:** Phase 6 Encore (`5879be6`, `e4fb1cb`, `331cbb8` Phase 6A, `e92e97f` Phase 6B approved, `70d5050` Phase 6C, and Phase 6D technical cleanup) is implemented and locally verified on `codex/phase-6-encore`. Production (`main` @ `136510b`, deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`) remains on Phase 5 and has not been modified.
- **Phase 6A (Context consolidation) approved at `331cbb8`:** Audited all 16 original Phase 6 requirements, created `PHASE_6_ACCEPTANCE_AUDIT.md`, reconciled all active Markdown docs, labelled historical phase docs, and locked the Visual Design Preservation baseline.
- **Phase 6B (Adaptive soundtrack refinement) approved at `e92e97f`:** 44.1 kHz stereo 3-stem adaptive engine (`rhythm`, `harmony`, `melody`), 19 upgraded scene arrangements, 18 bespoke Scene 17 personalities, 5-variant extended-listening & revisit evolution, special musical moments, and stereo WAV/MP4 exports ([docs/phase6b/REPORT.md](docs/phase6b/REPORT.md)).
- **Phase 6C (Cinematic motion refinement) completed at `70d5050`:** Event-driven WAAPI `exit`/`enter` completion with bounded fallbacks, `phase === "rest"` neighbor preloading, `1.517 s` median total pacing (`27/27` pure ordinary pairs `1.406–1.675 s`), horizontal `page`/`tear` choreography, abortable deduplicated preparation (removed Scene 9 `/owl.webp`), full-motion 3-engine QA, Scene 5 autoplay gating, and settled visual invariance ([docs/phase6c/REPORT.md](docs/phase6c/REPORT.md)).
- **Phase 6D (Technical cleanup) approved at `9be4139`:** `Studio.tsx` `target 24 fps` & PNG/video dep separation, dynamic trusted `siteHost()` in `lib/print.ts`, obsolete Phase 5 removals (`reverse` prop, `direction.arrangement`), offscreen canvas & `reel.ts` timer cleanup, controlled post-GC resource study (`0` steady-state node/listener delta), bundle/security audits ([docs/phase6d/REPORT.md](docs/phase6d/REPORT.md)).
- **Phase 6E (Comprehensive QA) completed — ready for Phase 6F preview approval:**
  - Ran the full end-to-end local verification suite against `http://127.0.0.1:3000`: `pnpm lint`, `pnpm check`, `115 / 115` unit tests, `phones.mjs` (PWA/safe areas/touch), `director-qa.mjs` (mobile + desktop + long-name/blocked-preview fixture), `badges.mjs`, `compare.cjs` (including live lookup), `swipes.mjs` (9 viewports × 3 engines), `motion-qa.mjs` (full-motion Chromium/Edge + Firefox + WebKit, rapid stress, Scene 5 autoplay gating, slow-network abort, 40-transition soak `+1.02 MB`), `continuity.mjs` (`93` stem starts, `54` monotonic samples), `verify-music.mjs` (Edge stereo WAV + MP4, Firefox stereo WAV), `verify-studio.mjs`, `verify.mjs` (including live GitHub lookup & deep link), `20 / 20` bit-identical settled visual regression (`0` diff pixels), `0` client secret leaks, and refreshed Lighthouse (`100` A11y / `100` SEO, `2.42 s` mobile LCP / `638 ms` desktop LCP, `0` mobile CLS).
  - **Deliverables:** Complete pre-preview QA package in [docs/phase6e/REPORT.md](docs/phase6e/REPORT.md).

### Unresolved issues & remaining Phase 6 gaps
- **Awaiting owner approval to begin Phase 6F:** Push `codex/phase-6-encore`, verify the Vercel Hobby branch preview deployment (including preview Lighthouse and live GitHub/Redis), and run physical iPhone Safari & Android Chrome checks.
- **Phase 6G (Production release):** Merge `codex/phase-6-encore` to `main` and verify live production on `https://gitwrapped-ten.vercel.app/` (retaining Phase 5 `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` for rollback).

- **Phase 6F (Vercel preview deployment) deployed at `11020cf` (`dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt`):**
  - Pushed `codex/phase-6-encore` (`11020cf`); Vercel auto-built Preview `https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app` (`● Ready`, `36s`). Production `https://gitwrapped-ten.vercel.app/` remains untouched on Phase 5 (`dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`, `200 OK` on `/` & `/?demo=1`; `/demo` & `/mascots` return `404`).
  - Identified two Preview-only gates before Phase 6G: (1) Vercel Standard Deployment Protection (SSO) requires owner sign-in on phone/browser; (2) all 7 Vercel env vars are currently scoped to `Production` only (enable 6 server/runtime vars for `Preview` to test live GitHub/Redis on Preview).
  - Unloaded 4-category local Lighthouse on `11020cf` scored **Mobile `97` / `100` / `100` / `100` (`74 ms` TBT)** and **Desktop `94` / `100` / `100` / `100`**, confirming no application performance regression.
  - Full details, physical-device checklist, and rollback commands in [docs/phase6f/REPORT.md](docs/phase6f/REPORT.md).

### Next steps
- Owner reviews the Vercel Preview on physical phone (`https://gitwrapped-git-codex-phase-6-encore-areeba15.vercel.app/?demo=1`), scopes the 6 runtime env vars to `Preview` if live Preview lookup is desired, and explicitly authorizes **Phase 6G (Production release)**.

---

## Historical milestones (archived)

### Phase 5 — Immersive vertical experience (`7c21c47`, `136510b` · currently live on `main`)
Integrated installable home-screen manifest/icons, vertical Reels controls, 18 reversible Canvas transitions, and a single 7-channel continuous audio clock across 19 scenes. First Edge continuity pass logged 55 monotonic samples; 102 tests passed; local Lighthouse 98 mobile / 100 desktop. Deployed as `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`. See [PHASE_5.md](PHASE_5.md).

### Phase 4 — The Director's Cut (`b577f86`, `e59912c`)
Introduced the 6-act 19-scene canonical order (`lib/chapters.ts`), Favourite Child scoring and ceremony (`REPOSITORY_SCORING.md`), dedicated scene artwork, 6 audio chapters, 5 physical card editions, `gw:v4` cache namespace, and 98 passing tests. Visual review fixed inherited styling, desktop alignment, long award names, and canvas recorder startup pacing. See [PHASE_4.md](PHASE_4.md) and [docs/phase4/REPORT.md](docs/phase4/REPORT.md).

### Phase 3 — Personalization, sound & first production release (`db920e8`)
Added public display name and daily commit history (`gw:v3`), responsive intro with avatar/mascot fallback, synthesized SFX and generated music, sealed card reveal, two-sided studio exports, 7 calendar fingerprint designs, and personalized comparison. Shipped and verified on `https://gitwrapped-ten.vercel.app/` (84 tests passed). See [docs/phase3/REPORT.md](docs/phase3/REPORT.md).

### Phase 2 — 18-scene mobile redesign (`d2b7676`, `e400397`, `1ee48a4`)
Expanded bounded public GitHub data, versioned Redis caching, 18 personalities and original SVG mascots, 37 badges, 162 roast lines, `/compare`, generative auras, 5 card themes, and local PNG/video exports (78 tests passed). Vercel CLI auth was blocked during Phase 2 QA and later restored in Phase 3. See [PHASE_2.md](PHASE_2.md) and [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md).

### Phase 1 — Initial foundation (`1102c54`–`a93a694`)
Completed the initial four-step setup in `PLAN.md`: root Next.js app, shared `Recap` schema, bounded GitHub GraphQL + Upstash Redis API, isolated demo, 6-slide story, landing poster, downloadable card, and initial 4 unit tests plus Edge desktop/mobile captures (`docs/*.png`). No public deployment was performed at Phase 1 handoff; deployment began in Phase 3.
