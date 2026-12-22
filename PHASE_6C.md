# Phase 6C — Cinematic Motion Refinement

**Branch:** `codex/phase-6-encore`  
**Rollback checkpoint (approved Phase 6B baseline):** `e92e97f` (`docs(phase6b): publish stereo soundtrack review report, evidence, and benchmarks`)  
**Scope:** Transition pacing & easing, WAAPI event-driven exit/entry completion with bounded fallbacks, horizontal choreography polish (`page` and `tear`), abortable & deduplicated scene preparation (and removing unused `/owl.webp` preload), rapid navigation & Scene 5 autoplay-gating tests, full-motion cross-engine QA (Chromium, Firefox, WebKit), and `docs/phase6c/` motion review deliverables.  
**Preservation rules:** Zero visual redesign of the 19 settled scenes (`20/20` pixel-identical settled verification against `.cache/phase6c-baseline/mobile/`); zero changes to Phase 6B's approved 44.1 kHz stereo 3-stem soundtrack, scene order, GitHub/Redis logic, or production deployment.

---

## 1. Baseline Measurements (`e92e97f`)

Verified on `codex/phase-6-encore` @ `e92e97f` against `http://127.0.0.1:3000/?demo=1`:

| Metric | Phase 6 (`e4fb1cb`) | Phase 6B (`e92e97f`, `docs/phase6b/pairs.json`) |
| --- | --- | --- |
| Directed adjacent pairs measured | `36` | `36` |
| Pairs exceeding `1.70 s` | `30 / 36` | `36 / 36` |
| Median `exit` duration | `0.384 s` | `0.384 s` |
| Median `cut` duration | `0.659 s` | `0.666 s` |
| Median `enter` duration | `1.160 s` | `1.167 s` |
| Median total handoff (`exit + cut + enter`) | `2.137 s` | `2.247 s` |
| Fastest / slowest pair | `1.65 s` (`14-13`) / `3.91 s` (`18-17`) | `1.861 s` (`11-12`) / `3.917 s` (`18-17`) |
| Unit tests passing | `106 / 106` | `111 / 111` |
| Deterministic visual baseline | — | 20 PNGs captured in `.cache/phase6c-baseline/mobile/` (19 scenes + Award `why.png`) |

---

## 2. Root Causes Identified

1. **Sequential duration summing + decorative animation blocking `enter`:** `app/usePlayback.ts` runs `exit` (`370 ms`) → `cut` (`570–960 ms`) → `enter` (`675–2540 ms`) back-to-back, holding `phase === "enter"` for `1160 ms` on 6 ordinary scenes (`3, 7, 9, 14, 15, 16`) simply to wait out decorative internal CSS animations (rolling odometer digits, domino cascades, sticker drops). As a result, ordinary transitions take `1.86–2.63 s` instead of `1.1–1.7 s`.
2. **Per-frame `--fraction` style invalidation instead of event-driven WAAPI completion:** `app/usePlayback.ts` updates inline `--fraction` on `.stage` every animation frame during `exit` and `enter`, recalculating styles across the stage subtree instead of using hardware-composited `Element.animate()` (`anim.finished`) with bounded timeout fallbacks.
3. **Inherited vertical Canvas geometry in `lib/transitions.ts`:** `page` (`4↔6`) flips vertically on the Y axis (`scale(1, cos(...))`) and `tear` (`7↔8`) rips top/bottom vertically (`scale(1, sign)`, `translate(0, -p*p*h*0.46)`), conflicting with horizontal story navigation.
4. **Non-abortable preparation & unused Scene 9 asset:** `app/preparation.ts` does not accept an `AbortSignal` to cancel obsolete preparation timers/work when the user reverses or jumps away, does not deduplicate concurrent identical preparation requests, and unnecessarily fetches `/owl.webp` on Scene 9 (which renders an SVG `<Clock>`).
5. **Listener churn & dead Phase 5 remnants:** `app/Story.tsx` re-registers its `document` `keydown` listener on every render (missing dependency array / stable ref), and `app/Transition.tsx` reads unused `--travel`.
6. **QA coverage gaps:** `scripts/swipes.mjs` only exercised reduced-motion mouse drags; full-motion transitions were previously verified only in Edge `390 × 844`, and there was no dedicated automated test for Scene 5 envelope/`why` autoplay gating.

---

## 3. Target Pacing & Justified Exceptions

- **Exit (`exitTime`):** `350 ms` via WAAPI (`cubic-bezier(0.65, 0, 0.35, 1)` — smooth `power3.inOut` pull-out and scale-down).
- **Cut (`lib/transitions.ts`):** Ordinary cuts tuned to `450–540 ms` (`400–650 ms` target) with symmetric smooth easing; ceremonial cuts preserved with theatrical weight (`pixels` `560 ms`, `velvet` `700 ms`, `wave` `600 ms`, `assemble` `720 ms`).
- **Incoming handoff (`entryTime`):** Ordinary scenes complete primary foreground handoff in `540–600 ms` via WAAPI (`cubic-bezier(0.16, 1, 0.3, 1)` — `expo.out`), landing total ordinary transitions squarely at **`1.34–1.55 s`** (within `1.1–1.7 s`) while allowing decorative CSS animations (domino waves, ribbons, rolling digits, clock sweep, stickers) to continue smoothly after the card is readable and interactive (`phase === "rest"`).
- **Justified artistic exceptions (longer intentional reveals preserved):**
  - **Scene 1 (`Hello World`, `2→1`):** `entryTime = 1950 ms` — preserves terminal boot + iris portrait + greeting typewriter choreography (`~2.85 s` total).
  - **Scene 2 (`The Big Number`, `1→2`, `3→2`):** `entryTime = 1280 ms` — preserves the 900–1600 ms major numerical matrix reveal (`~2.05–2.20 s` total).
  - **Scene 10 (`Weekday Warrior`, `9→10`, `11→10`):** `entryTime = 1120 ms` — stays synchronized with the Push Fest lineup stagger and Phase 6B's `1150 ms` musical drop (`~1.98 s` total).
  - **Scene 5 (`The Favourite Child`, `15→5`, `16→5`):** `velvet` cut `700 ms` + `entryTime = 580 ms` (`~1.63 s` to ceremony opening, followed by the 2.5–4.5 s interactive envelope reveal gated by `Award` `onReadable`).
  - **Scene 17 (`The Verdict`, `19→17`, `18→17`):** `entryTime = 2100 ms` — preserves the 1800–2800 ms dramatic silhouette/aura/verdict reveal (`~3.05–3.18 s` total).
  - **Scene 18 (`That's a Wrap`, `17→18`):** `assemble` cut `720 ms` + `entryTime = 600 ms` (`~1.67 s` to sealed foil pack, followed by the 2.5–4.0 s card unsealing reveal).

---

## 4. Implementation Tasks

1. **Refine pacing & WAAPI completion ([lib/playback.ts](lib/playback.ts), [app/usePlayback.ts](app/usePlayback.ts), [app/playback.css](app/playback.css)):**
   - Update `exitTime` (`350 ms`) and `entryTime(id)` (distinguishing ordinary handoffs `540–600 ms` from justified theatrical reveals).
   - Drive `exit` and `enter` foreground animations via Web Animations API (`article.animate(...)`) with `anim.finished` event-driven completion, bounded timeout safety fallback (`duration + 180 ms`), single-fire completion guard, `frozen` pause/resume (`anim.pause()` / `anim.play()`), and `3×` catch-up (`anim.playbackRate = 3`) on pending input.
   - Keep `cut` Canvas animation smoothly eased with symmetric forward/reverse timing and zero foreground overlap (`visibility: hidden`, `inert`).
2. **Refine horizontal choreography ([lib/transitions.ts](lib/transitions.ts), [app/Transition.tsx](app/Transition.tsx)):**
   - Rework `page` (`4↔6`) into a horizontal book/calendar page turn and `tear` (`7↔8`) into a horizontal left/right paper tear, retaining original palettes, typography, strokes, and exact forward/reverse symmetry.
   - Tune cut durations per Section 3; remove unused `--travel` read and skip redundant identical-frame canvas repaints in `app/Transition.tsx`.
3. **Upgrade scene preparation ([app/preparation.ts](app/preparation.ts), [app/usePlayback.ts](app/usePlayback.ts)):**
   - Add `AbortSignal` cancellation (`AbortController` per active preparation and neighbor preload), deduplicate concurrent preparation requests, cancel `bounded()` timers cleanly on abort, and remove unused `/owl.webp` preload on Scene 9.
4. **Optimize listener stability ([app/Story.tsx](app/Story.tsx)):**
   - Stabilize the `document` `keydown` listener with a ref so it attaches once per Story mount rather than every render.
5. **Expand automated unit & browser tests:**
   - Extend [lib/playback.test.ts](lib/playback.test.ts) and [lib/transitions.test.ts](lib/transitions.test.ts) for pacing targets, justified exceptions, horizontal `page`/`tear` reversibility, rapid interruption, and abortable preparation.
   - Add comprehensive Phase 6C browser verification script (`scripts/motion-qa.mjs`) covering: full-motion Chromium/Firefox/WebKit mobile & desktop tests, real touch/drag/keyboard navigation, rapid forward/backward/alternating/interrupted swipes, slow/delayed/failed asset preparation, background-tab recovery, Scene 5 envelope + `"Why this project?"` autoplay gating, memory/DOM soak, and 20-scene pixel visual regression comparison against `.cache/phase6c-baseline/mobile/`.
6. **Generate `docs/phase6c/` deliverables & update documentation:**
   - Capture before/after 36-pair timing tables, forward/reverse 180-frame contact sheets (`forward.webp`, `reverse.webp`), full-motion mobile walkthrough with synced Phase 6B stereo audio (`walkthrough.mp4`), slow-motion showcase (`slow.mp4`), rapid-navigation & slow-network stress recordings, visual regression JSON, browser matrix JSON, memory/performance JSON, and [docs/phase6c/REPORT.md](docs/phase6c/REPORT.md).

---

## 5. Acceptance Criteria

- [x] Existing visual design preserved: `19 / 20` settled scenes bit-identical (`0` diff pixels) + `1 / 20` (`scene-13.png`) `3` WebGL dithering pixels (`0.0009%`, `maxChannelDelta = 1/255`) vs `.cache/phase6c-baseline/mobile/`.
- [x] All 18 custom transition concepts remain recognizable and strictly reversible (`page` and `tear` reworked horizontally and unit-tested).
- [x] All 27 pure ordinary transitions settle cleanly in `1.406–1.675 s` (median `1.497 s`) with zero unintended foreground overlap across 180 frames; ceremonial handoffs (`15-5` `1.711 s`, `17-18` `1.820 s`) and theatrical reveals (Scenes `1`, `2`, `10`, `17`) documented and preserved.
- [x] Event-driven WAAPI completion with bounded unfrozen watchdog fallback, single-fire guard, pause/resume, `3×` pending catch-up, and main-thread-stall swipe recovery verified.
- [x] Abortable, deduplicated preparation with `phase === "rest"` neighbor scheduling, unused `/owl.webp` preload removed (`0` Scene 9 fetches), and bounded waiting under slow/failed assets.
- [x] Scene 5 envelope and `"Why this project?"` autoplay gating verified by automated test (`docs/phase6c/stress.json`).
- [x] Full-motion cross-engine verification passes in Chromium (Edge), Firefox, and WebKit across 4 mobile viewports + desktop (`docs/phase6c/browsers.json`), plus 9-viewport × 3-engine `scripts/swipes.mjs`.
- [x] Phase 6B stereo audio continuity (`scripts/continuity.mjs`: `93` stem starts, `54` monotonic samples) and WAV/MP4/PNG exports (`scripts/verify-music.mjs`, `scripts/verify-studio.mjs`, `scripts/verify.mjs`) pass without regressions.
- [x] `pnpm lint`, `pnpm check`, `pnpm test` (`114 / 114`), `pnpm coverage` (`84.27%` lines / `88.11%` branches / `82.59%` funcs), and `pnpm build` pass cleanly.
- [x] `docs/phase6c/` review deliverables published ([REPORT.md](docs/phase6c/REPORT.md)) and verified local production server running on `http://127.0.0.1:3000/?demo=1` (HTTP 200).
