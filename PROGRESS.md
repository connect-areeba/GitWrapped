# Progress — 2026 edition

## Current status — Phase 6 · Encore (`codex/phase-6-encore`)

[Release checks](PHASE_6.md) · [Acceptance audit (76.25%)](PHASE_6_ACCEPTANCE_AUDIT.md) · [Project context](context.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

- **Branch & deployment split:** Phase 6 Encore (`5879be6`, `e4fb1cb`, `331cbb8` Phase 6A approved, `e92e97f` Phase 6B approved, and Phase 6C motion refinement) is implemented and locally verified on `codex/phase-6-encore`. Production (`main` @ `136510b`, deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`) remains on Phase 5 and has not been modified.
- **Phase 6A (Context consolidation) approved at `331cbb8`:** Audited all 16 original Phase 6 requirements, created `PHASE_6_ACCEPTANCE_AUDIT.md`, reconciled all active Markdown docs, labelled historical phase docs, and locked the Visual Design Preservation baseline.
- **Phase 6B (Adaptive soundtrack refinement) approved at `e92e97f`:** 44.1 kHz stereo 3-stem adaptive engine (`rhythm`, `harmony`, `melody`), 19 upgraded scene arrangements, 18 bespoke Scene 17 personalities, 5-variant extended-listening & revisit evolution, special musical moments, and stereo WAV/MP4 exports ([docs/phase6b/REPORT.md](docs/phase6b/REPORT.md)).
- **Phase 6C (Cinematic motion refinement) completed — awaiting owner motion review:**
  - Upgraded `lib/playback.ts`, `app/usePlayback.ts`, `app/playback.css`, `lib/transitions.ts`, `app/Transition.tsx`, `app/preparation.ts`, and `app/Story.tsx`: event-driven WAAPI `exit` (`350 ms`, `power3.inOut`) & `enter` (`540–590 ms` ordinary, `expo.out`) with bounded unfrozen watchdog fallback, single-fire guard, `3×` pending catch-up, and stall-safe horizontal swipe recovery; neighbor preloading deferred to `phase === "rest"` (`index + 1` at `80 ms`, `index - 1` at `280 ms`); abortable deduplicated `prepare()` with unused Scene 9 `/owl.webp` removed; horizontal choreography for `page` (`4↔6`) and `tear` (`7↔8`); single-attach keyboard listener in `Story.tsx`.
  - **Pacing:** Median total across all 36 pairs dropped from `2.247 s → 1.517 s` (`exit` `0.372 s`, `cut` `0.529 s`, `enter` `0.623 s`); all `27/27` pure ordinary transitions landed strictly inside `1.406–1.675 s` (median `1.497 s`), preserving ceremonial (`15-5` `1.71 s`, `17-18` `1.82 s`) and theatrical reveal exceptions (Scenes `1`, `2`, `10`, `17`).
  - **Verification:** `114 / 114` unit tests passed (`84.27%` lines, `88.11%` branches, `82.59%` functions), `pnpm lint`, `pnpm check`, `pnpm build` (`+2,243 B` / `+0.14%`), full-motion 3-engine matrix (`chromium-edge` with CDP touch, `firefox`, `webkit` × 5 viewports), `scripts/swipes.mjs` (9 phone viewports × 3 engines), Scene 5 autoplay gating, rapid-nav + slow-network abort stress tests, 40-transition soak (`4.73 → 6.32 MB` heap), `scripts/continuity.mjs` (`93` stem starts, `54` monotonic samples, `peak 0.224`), `scripts/verify-music.mjs`, `scripts/verify-studio.mjs`, and `scripts/verify.mjs` (`SKIP_LIVE=1`) all passed.
  - **Visual invariance verified:** Pixel comparison of all 20 deterministic captures (19 scenes + Award `why.png`) against `.cache/phase6c-baseline/mobile/` recorded `19 / 20` bit-identical (`0` diff pixels) and `1 / 20` (`scene-13.png`) with `3` WebGL dithering pixels (`0.0009%`, `maxChannelDelta = 1/255`).
  - **Deliverables:** Full motion review suite and report in [docs/phase6c/REPORT.md](docs/phase6c/REPORT.md); local production server running on `http://127.0.0.1:3000/?demo=1`.

### Unresolved issues & remaining Phase 6 gaps
- **Awaiting owner motion sign-off on Phase 6C:** Review `docs/phase6c/` recordings and live `http://127.0.0.1:3000/?demo=1`.
- **Phase 6D (Technical cleanup):** `app/Studio.tsx` `target 30 fps` vs `24 fps` label & PNG deps; hardcoded `gitwrapped-ten.vercel.app` in `lib/print.ts` Award footer; remaining Phase 5 dead props/fields (`reverse` prop in `Transition.tsx`, legacy `arrangement` fields in `chapters.ts`/`direction.ts`).
- **Phase 6E–6G (QA, preview & release):** Production bundle audit, refreshed Lighthouse sweep, physical iOS Safari & Android Chrome verification, Vercel preview deployment, merge to `main`, and live production verification.

### Next steps
- Owner reviews Phase 6C deliverables in `docs/phase6c/` and live `http://127.0.0.1:3000/?demo=1`, and approves continuing to **Phase 6D (Technical cleanup)**.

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
