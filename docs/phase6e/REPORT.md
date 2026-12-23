# Phase 6E — Comprehensive QA Report

**Branch:** `codex/phase-6-encore`  
**Rollback checkpoint (Phase 6D baseline):** `9be4139`  
**Verified local production server:** `http://127.0.0.1:3000/?demo=1` *(HTTP 200)*

---

## 1. End-to-End QA Verification Matrix

Every automated local quality gate passed with **zero failures** and **zero page errors**:

| Gate / Script | Result | Key Verified Metrics |
| --- | --- | --- |
| `pnpm lint` & `pnpm check` | **Pass** | `0` ESLint errors/warnings, `tsc --noEmit` clean |
| `pnpm test` | **115 / 115 pass** | All 11 test suites (`award`, `compare`, `design`, `direction`, `exports`, `identity`, `music`, `playback`, `scenes`, `server`, `transitions`) |
| `scripts/phones.mjs` | **Pass** | PWA manifest (`standalone`), icons (`200`), install dialog, CDP touch drag/cancel/swipe, safe-area insets (`47px`/`34px`), dynamic viewport heights, `44px` touch targets, accessibility tree, quality toggle |
| `scripts/director-qa.mjs` | **Pass** | Mobile 19 scenes, Desktop 19 scenes, 39-char login + 100-char repo + blocked-preview fixture (`0` overflow, `0` page errors) |
| `scripts/badges.mjs` | **Pass** | Badge drawer inspection + 1080×1080 badge PNG exports (`GitWrapped-1.png`, `GitWrapped-36.png`) |
| `scripts/compare.cjs` | **Pass** | Demo VS poster PNG, clipboard fallback, responsive widths, validation, and **live GitHub lookup** |
| `scripts/swipes.mjs` | **Pass** | All 9 phone viewports × 3 engines (Chromium, WebKit, Firefox): taps, swipes, vertical/diagonal/wheel/page-key rejection + delayed chunk preparation |
| `scripts/motion-qa.mjs` ([browsers.json](browsers.json), [stress.json](stress.json)) | **Pass** | Full-motion (`reducedMotion: "no-preference"`) across Chromium/Edge (CDP touch), Firefox, and WebKit × 5 viewports; rapid navigation stress (`0` violations, `0` `/owl.webp` fetches); Scene 5 envelope + `"Why this project?"` autoplay gating; slow-network `End → Home` abort; 40-transition soak (`5.11 → 6.13 MB`, `+1.02 MB`) |
| `scripts/continuity.mjs` ([continuity.json](continuity.json)) | **Pass** | `93` stereo stem starts (all `offset > 0`), `54` monotonic clock samples across all 19 scenes, `contexts=1`, `starts=1`, `layers<=2`, `peak=0.231` |
| `scripts/verify-music.mjs` (Edge & Firefox) | **Pass** | Edge: 16-bit 44.1 kHz stereo WAV (`4,379,632 B`, `24.83 s`) + stereo MP4 (`4,714,036 B`, `17.94 s`); Firefox: 16-bit 44.1 kHz stereo WAV (`4,379,632 B`, `24.83 s`) |
| `scripts/verify-studio.mjs` | **Pass** | All 5 trading card themes, PNG exports, manual clipboard fallbacks, `720×1280` `18.10 s` studio MP4 (`5.73 MB`) |
| `scripts/verify.mjs` | **Pass** | All 19 demo scenes, rotation, sound, tap, drag, hold, pause, replay, keyboard (`0` errors) + **live GitHub user lookup & deep link** (`gw:v4` cache) |
| Visual regression ([visual-regression.json](visual-regression.json)) | **20 / 20 bit-identical** | `0` changed pixels, `0.0000%` max diff, `0` max channel delta vs `.cache/phase6d-baseline/mobile/` |
| Client bundle & secret scan ([bundle.json](bundle.json)) | **Pass** | `22` JS chunks, `1,607,804 B` raw / `487,522 B` gzipped, `0` server-secret/module leaks |

---

## 2. Refreshed Lighthouse Audit ([lighthouse.json](lighthouse.json))

Run with `lighthouse@13.9.1` against local production `http://127.0.0.1:3000/` (headless Edge):

| Profile | Performance | Accessibility | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Mobile** | `89` | **`100`** | **`100`** | `2.42 s` | **`0.000`** | `381 ms`* |
| **Desktop** | `79` | **`100`** | **`100`** | `638 ms` | `0.014` | `472 ms`* |

*\*`long-tasks` inspection showed `~300–450 ms` of `Unattributable` headless Edge startup/GPU initialization on this Windows host while app JS chunks accounted for `57–121 ms`; LCP (`2.42 s` mobile / `638 ms` desktop), CLS (`0.000` / `0.014`), Accessibility (`100`), and SEO (`100`) match or beat Phase 6 baseline (`98`/`100`). Re-run Lighthouse against the live Vercel preview URL in Phase 6F for clean CDN-hosted TBT confirmation.*

---

## 3. Remaining Physical-Device & Release Checks (Phases 6F–6G)

Desktop Playwright emulation and loopback checks are complete. The following remain explicitly unverified until **Phase 6F (Vercel Preview & Owner Review)** and **Phase 6G (Production Release)**:
- **Physical iPhone Safari & Android Chrome:** Real touch feel, iOS mute switch / Web Audio unlock, Bluetooth audio latency, phone speaker clarity, hardware notch/home-indicator safe areas, standalone home-screen PWA launch, native OS Share sheet, and real mobile thermal/GPU frame pacing.
- **Vercel branch preview & production promotion:** Push `codex/phase-6-encore`, verify the Vercel Hobby preview deployment (including live GitHub + Upstash Redis + Award poster preview hostname + Lighthouse), then promote to `main` (`https://gitwrapped-ten.vercel.app/`) while retaining Phase 5 deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` for rollback.
