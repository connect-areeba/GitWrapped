# Phase 6C — Cinematic Motion Refinement Review Package

**Branch:** `codex/phase-6-encore`  
**Rollback checkpoint (approved Phase 6B baseline):** `e92e97f`  
**Live local review URL:** `http://127.0.0.1:3000/?demo=1` *(HTTP 200 verified)*

> [!IMPORTANT]
> Automated tests verify pacing budgets, zero foreground overlap across 180 intermediate frames, horizontal `page`/`tear` choreography, full-motion cross-engine stability (Chromium/Edge, Firefox, WebKit), rapid-navigation recovery, Scene 5 autoplay gating, Phase 6B stereo audio continuity, and settled visual invariance (`19/20` bit-identical + `1/20` ≤ 1/255 WebGL rounding). **Your personal motion feel and creative approval is still required before moving to Phase 6D.**

---

## 1. Local Review Recordings & Published Evidence (`docs/phase6c/`)

Large binary video/audio captures are saved locally in `docs/phase6c/` (gitignored per `.gitignore`), while compact JSON, WebP contact sheets, and this report are committed:

| Deliverable | File | Details |
| --- | --- | --- |
| **Full-motion mobile walkthrough (synced Phase 6B stereo audio)** | `docs/phase6c/walkthrough.mp4` | `390 × 844` full 19-scene forward journey (`86.57 s`, down from `114 s` baseline) muxed with live Phase 6B stereo Web Audio |
| **Slow-motion transition showcase** | `docs/phase6c/slow.mp4` | `1.45×` slowed opening & multi-scene transition showcase |
| **Forward & reverse intermediate contact sheets** | [forward.webp](forward.webp), [reverse.webp](reverse.webp) | 180 sampled frames (`0%`, `25%`, `50%`, `75%`, `100%`) across all 36 directed adjacent transitions |
| **Rapid navigation stress recording** | `docs/phase6c/rapid-stress.webm` | Rapid forward/backward bursts, alternating reversals, touch+keyboard mix, hidden-tab recovery, Finale jump & Replay with active Phase 6B audio |
| **Slow-network preparation recording** | `docs/phase6c/slow-network.webm` | `2400 ms` throttled JS chunks, `End → Home` abort mid-`preparing`, stale-hijack prevention, and clean slow completion |
| **Structured JSON evidence** | [pairs.json](pairs.json), [timing.json](timing.json), [browsers.json](browsers.json), [stress.json](stress.json), [continuity.json](continuity.json), [visual-regression.json](visual-regression.json), [performance.json](performance.json) | Raw 36-pair timings, 3-engine full-motion matrix, stress/gating results, 54-sample audio continuity trace, 20-image pixel diff, and 40-transition memory soak |

---

## 2. Before-and-After Pacing Summary (All 36 Directed Pairs)

Measured via `scripts/encore-film.mjs` + `scripts/encore-review.mjs` (`390 × 844` mobile Edge, live Phase 6B stereo audio active):

| Metric | Phase 6B Baseline (`e92e97f`) | Phase 6C Refined | Delta |
| --- | ---: | ---: | --- |
| Median `exit` | `0.384 s` | `0.372 s` | `-3%` (within `350–500 ms` target) |
| Median `cut` | `0.666 s` | `0.529 s` | `-21%` (within `400–650 ms` target) |
| Median `enter` | `1.167 s` | `0.623 s` | **`-47%`** (deferred neighbor preload to `rest` + WAAPI handoff) |
| Median total (all 36 pairs) | `2.247 s` | **`1.517 s`** | **`-32.5%` (`-0.73 s` per transition)** |
| Ordinary transitions median (`29` non-reveal pairs) | `2.072 s` | **`1.497 s`** | **27/27 pure ordinary pairs strictly `1.406–1.675 s`** |
| Fastest / slowest pair | `1.861 s` / `3.917 s` | `1.406 s` (`7-8`) / `3.338 s` (`2-1`) | Zero pairs rushed; theatrical reveals preserved |

### Justified Timing Exceptions (> 1.70 s)
1. **Deliberate Artistic Reveals (`7` pairs):**
   - `1-2` (`2.41 s`) & `3-2` (`2.23 s`) — Scene 2 *The Big Number*: preserves the 900–1600 ms 365-day matrix rearrangement into the contribution headline.
   - `9-10` (`2.07 s`) & `11-10` (`2.05 s`) — Scene 10 *Weekday Warrior*: keeps Push Fest lineup stagger synchronized with Phase 6B's `1150 ms` musical drop.
   - `19-17` (`3.15 s`) & `18-17` (`3.26 s`) — Scene 17 *The Verdict*: preserves the 1800–2800 ms dramatic silhouette/aura/personality reveal.
   - `2-1` (`3.34 s`) — Scene 1 *Hello World* (reverse return): preserves the iconic terminal boot + iris portrait + greeting typewriter choreography.
2. **Ceremonial Handoffs (`2` pairs marginally over `1.70 s`):**
   - `15-5` (`1.711 s`, `11 ms` over `1.70 s`) — *Velvet* curtains parting into *The Favourite Child* gala ceremony (`680 ms` theatrical curtain cut).
   - `17-18` (`1.820 s`) — *Assemble* collectible trading card converging into *That's a Wrap* Finale (`700 ms` card-assembly cut).

---

## 3. Verification Matrix

| Suite | Result | Key Evidence |
| --- | --- | --- |
| Unit tests & coverage (`pnpm test`, `pnpm coverage`) | **114 / 114 pass** | `84.27%` lines, `88.11%` branches, `82.59%` funcs (`lib/playback.ts` `100%` lines, `lib/transitions.ts` `97.52%` lines) |
| Lint, TypeScript & production build | **Pass** | `0` ESLint errors/warnings, `tsc --noEmit` clean, `next build` clean (`+2,243 B` / `+0.14%` JS chunks) |
| Full-motion cross-engine matrix ([browsers.json](browsers.json)) | **Pass (3 engines × 5 viewports)** | Chromium/Edge (CDP real touch), Firefox, and WebKit under `reducedMotion: "no-preference"` on `320×568`, `375×812`, `390×844`, `430×932`, `1440×900` |
| 9-viewport × 3-engine swipe matrix (`scripts/swipes.mjs`) | **Pass** | All 9 mobile sizes across Chromium, WebKit, Firefox + delayed chunk preparation |
| Rapid nav, Scene 5 gating, slow network ([stress.json](stress.json)) | **Pass** | `0` DOM/overlay violations, `0` `/owl.webp` fetches on Scene 9, Scene 5 `data-ready="false"` while sealed or `"Why this project?"` open, `End → Home` cancels mid-`preparing` cleanly |
| Audio continuity (`scripts/continuity.mjs`, [continuity.json](continuity.json)) | **Pass** | `93` stem starts (all `offset > 0`), `54` monotonic samples, `contexts=1`, `starts=1`, `layers<=2`, `peak=0.224` |
| Visual regression ([visual-regression.json](visual-regression.json)) | **Pass** | `19 / 20` bit-identical (`0` diff pixels); `scene-13.png` has `3` pixels (`0.0009%`) at `±1/255` WebGL `<Star>` dithering |
| Exports & app QA (`verify-music.mjs`, `verify-studio.mjs`, `verify.mjs`) | **Pass** | 44.1 kHz stereo WAV (`24.83 s`), stereo MP4 (`17.94 s` audio), 5 card themes, `720×1280` `18.74 s` studio MP4, all 19 demo scenes |
| 40-transition full-motion soak ([performance.json](performance.json)) | **Pass** | `543 → 726` DOM nodes, `4.73 → 6.32 MB` JS heap (`+1.59 MB`, below Phase 6's `8.70 MB` soak end) |

---

## 4. Remaining Limitations (Explicit)
- **Physical mobile hardware not yet tested:** Desktop Playwright emulation (including CDP touch on Edge and pointer/tap emulation on Firefox/WebKit) cannot substitute for real iPhone Safari and Android Chrome touch feel, safe-area insets, thermal throttling, or mobile GPU frame pacing (planned in Phase 6E/6F).
- **Subjective motion review pending:** Please test `http://127.0.0.1:3000/?demo=1` live and inspect `walkthrough.mp4`, `slow.mp4`, `forward.webp`, and `reverse.webp` to confirm the pacing and horizontal `page`/`tear` feel match your creative bar.
