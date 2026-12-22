# Phase 6D — Technical Cleanup

**Branch:** `codex/phase-6-encore`  
**Rollback checkpoint (Phase 6C baseline):** `70d5050` (`docs(phase6c): publish motion review report, 36-pair timings, and updated project docs`)  
**Scope:** Targeted technical debt cleanup, resource hygiene, security/configuration verification, bundle & dependency audit, and documentation reconciliation. Zero visual redesign, zero changes to approved Phase 6B music compositions, zero changes to Phase 6C motion architecture or GitHub/Redis infrastructure.

---

## 1. Baseline Snapshot (`70d5050`)

- **Tests:** `114 / 114` passing (`84.27%` lines, `88.11%` branches, `82.59%` functions).
- **Client JS bundle (`.next/static/chunks`):** `22` JS files, `1,607,470` bytes raw (`487,406` bytes gzipped), `0` server-secret/module leaks.
- **Visual baseline:** 20 deterministic mobile screenshots (19 scenes + Award `why.png`) captured in `.cache/phase6d-baseline/mobile/`.
- **Live local preview:** `http://127.0.0.1:3000/?demo=1` returning HTTP `200`.

---

## 2. Issues Already Resolved Prior to Phase 6D

- **Scene 9 unused `/owl.webp` preload (`app/preparation.ts`):** Removed and verified (`0` requests) in Phase 6C (`4d69a36`).
- **Unused `--travel` CSS property read (`app/Transition.tsx`):** Removed in Phase 6C (`4d69a36`).
- **Misplaced `scratch` SFX cue on Scene 8 & Scene 17 hardcoded `beatClock().energy` (`lib/music-engine.ts`):** Fixed in Phase 6B (`6748a95`).
- **`Story.tsx` `keydown` listener churn:** Stabilized with a single mount listener in Phase 6C (`4d69a36`).

---

## 3. Scoped Phase 6D Checklist

### Known Technical Debt
- [x] **Studio FPS copy (`app/Studio.tsx`):** Updated `"Vertical reel · target 30 fps"` to `"Vertical reel · target 24 fps"` to match `lib/reel.ts` (`captureStream(24)`, `1000 / 24 - 2`).
- [x] **Studio PNG effect dependencies (`app/Studio.tsx`):** Removed video-only dependencies (`music`, `hd`, `audio`, `long`) from the PNG generation `useEffect` and isolated video-mode reset so video checkboxes trigger `0` PNG regenerations.
- [x] **Award poster hostname (`lib/print.ts`):** Replaced hardcoded `"gitwrapped-ten.vercel.app   /   @" + d.username` with `siteHost() + "   /   @" + d.username` using trusted `http:`/`https:` origin parsing (`location.origin` or `NEXT_PUBLIC_SITE_URL`, fallback `"gitwrapped"`), and validated origin consistently in `recapURL()`.
- [x] **Obsolete Phase 5 code (`app/Transition.tsx`, `app/Story.tsx`, `lib/direction.ts`):** Removed unused `reverse` prop from `Transition.tsx` + `const reverse` in `Story.tsx`, and dead `arrangement` field from `lib/direction.ts`. Retained `arrangement` in `lib/chapters.ts` / `lib/score.ts` (active test/compatibility export in `lib/music.test.ts`).

### Resource Hygiene & Low-Risk Cleanup
- [x] **Offscreen canvas release:** Zeroed `canvas.width = canvas.height = 0` on Studio unmount (`app/Studio.tsx`) and after offscreen `toDataURL()`/`toBlob()` in `app/Collection.tsx` and `app/compare/Compare.tsx`.
- [x] **Bounded recorder timers (`lib/reel.ts`):** Tracked and cleared `startTimer` (`60 ms`) and `stopTimer` (`120 ms`) in `finally` / `begin()` so cancelled recordings leave zero dangling timers.

### Audits, Verification & Documentation
- [x] **Controlled resource/memory study:** Ran 3 equivalent 10-transition full-motion cycles with explicit CDP GC (`docs/phase6d/resources.json`): steady-state delta `0` DOM nodes (`334`), `0` event listeners (`336`), `+0.09 MB` heap (`4.60 → 4.69 MB`).
- [x] **Security & configuration audit:** Verified server-only credentials, `0` client-bundle secret leaks, preview allowlists, URL validation, API validation, rate limits, Redis boundaries, and `.gitignore`.
- [x] **Dependency & bundle audit:** Verified `0` unused dependencies, `22` chunks (`1,607,804 B` raw / `487,522 B` gzip, `+334 B` raw / `+116 B` gzip vs `70d5050`).
- [x] **Regression tests & visual verification:** Added `siteOrigin`/`siteHost`/`recapURL` unit tests (`115 / 115` pass); ran `lint`, `check`, `test`, `coverage`, `build`, `director-qa`, `verify-studio`, `verify-music`, `verify`, `continuity`, and Studio/Compare checks; confirmed `20 / 20` bit-identical settled screenshots (`0` diff pixels).
- [x] **Documentation reconciliation:** Published [docs/phase6d/REPORT.md](docs/phase6d/REPORT.md) and updated `PHASE_6D.md`, `PHASE_6.md`, `context.md`, `PLAN.md`, `PROGRESS.md`, `README.md`.
