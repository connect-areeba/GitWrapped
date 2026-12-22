# Story motion · Encore

## Current implementation (`codex/phase-6-encore`)

Swipe left or tap right to advance. Swipe right or tap left to go back. Hold (`330 ms`) to pause. Play or Space starts timed playback. Left and right arrow keys step; `Home`/`End` jump; `Escape` closes. Wheel events, vertical drags, and interactive controls (`button, a, input, select, textarea, [data-interactive], summary, details, [contenteditable=true]`) never turn scenes.

- **State machine (`lib/playback.ts`):** Owns scene identity and phase transitions (`preparing → exit → cut → enter → rest`, plus `error` with Retry). A single `pending` slot absorbs rapid input bursts and accelerates active settlement `3×`. Epoch and phase checks reject stale completions.
- **Preparation & single foreground (`app/usePlayback.ts`, `app/preparation.ts`, `app/Story.tsx`):** Preloads `index ± 1` neighbors (fonts, avatars, Three.js, transition SVGs, Award preview, Reveal art, Music PCM, music buffers) with bounded deadlines while keeping the current scene mounted. Required chunk failures retain the active foreground. Only the outgoing foreground exits (`inert` during exit/cut); it becomes `visibility: hidden` during `cut` while `app/Transition.tsx` paints the reversible Canvas cut from `lib/transitions.ts`. The destination mounts on `cut → enter`. Autoplay waits for `phase === "rest"` (and on Scene 5, Award `readable`). Reduced motion bypasses travel.

Preserve these single-foreground boundaries and Codex's visual design baseline when editing animations.

## Recorded transitions (`5879be6` / `e4fb1cb`)

Measured from exit start through entry completion, excluding preparation and subsequent reading or interaction, on one `390 × 844` Edge run. Columns in the [forward](docs/phase6/forward.webp) and [reverse](docs/phase6/reverse.webp) sheets show `0%`, `25%`, `50%`, `75%`, and `100%`. Numbers below are stable scene IDs. See [raw timings](docs/phase6/pairs.json).

| IDs | Exit (s) | Cut (s) | Entry (s) | Total (s) |
| --- | ---: | ---: | ---: | ---: |
| 1-2 | 0.42 | 0.72 | 1.79 | 2.93 |
| 2-3 | 0.43 | 0.61 | 1.16 | 2.19 |
| 3-4 | 0.38 | 0.62 | 0.72 | 1.72 |
| 4-6 | 0.38 | 0.62 | 0.68 | 1.68 |
| 6-7 | 0.38 | 0.68 | 1.18 | 2.23 |
| 7-8 | 0.38 | 0.59 | 0.70 | 1.66 |
| 8-9 | 0.38 | 0.67 | 1.18 | 2.23 |
| 9-10 | 0.37 | 0.65 | 1.60 | 2.62 |
| 10-11 | 0.38 | 0.64 | 0.76 | 1.78 |
| 11-12 | 0.39 | 0.59 | 0.72 | 1.69 |
| 12-13 | 0.38 | 0.67 | 0.70 | 1.75 |
| 13-14 | 0.38 | 0.58 | 1.18 | 2.14 |
| 14-15 | 0.38 | 0.58 | 1.16 | 2.13 |
| 15-5 | 0.38 | 0.97 | 0.68 | 2.03 |
| 5-16 | 0.40 | 0.77 | 1.18 | 2.34 |
| 16-19 | 0.39 | 0.69 | 0.70 | 1.78 |
| 19-17 | 0.39 | 0.80 | 2.56 | 3.76 |
| 17-18 | 0.39 | 0.98 | 0.70 | 2.07 |
| 18-17 | 0.39 | 0.97 | 2.55 | 3.91 |
| 17-19 | 0.38 | 0.80 | 0.69 | 1.86 |
| 19-16 | 0.39 | 0.68 | 1.17 | 2.24 |
| 16-5 | 0.39 | 0.76 | 0.68 | 1.83 |
| 5-15 | 0.38 | 0.97 | 1.18 | 2.52 |
| 15-14 | 0.38 | 0.58 | 1.18 | 2.15 |
| 14-13 | 0.38 | 0.59 | 0.68 | 1.65 |
| 13-12 | 0.39 | 0.67 | 0.68 | 1.74 |
| 12-11 | 0.39 | 0.58 | 0.68 | 1.65 |
| 11-10 | 0.38 | 0.63 | 1.61 | 2.62 |
| 10-9 | 0.39 | 0.65 | 1.18 | 2.22 |
| 9-8 | 0.39 | 0.67 | 0.68 | 1.74 |
| 8-7 | 0.38 | 0.59 | 1.18 | 2.16 |
| 7-6 | 0.39 | 0.66 | 0.68 | 1.74 |
| 6-4 | 0.39 | 0.62 | 0.68 | 1.69 |
| 4-3 | 0.38 | 0.61 | 1.17 | 2.16 |
| 3-2 | 0.39 | 0.58 | 1.78 | 2.75 |
| 2-1 | 0.38 | 0.78 | 2.40 | 3.55 |

## Known limitations & verification gaps (audited)

- **Sequential summing exceeds pacing target:** `exit`, `cut`, and `enter` run sequentially without controlled overlap, so **30 of 36** measured pairs exceed the 1.1–1.7 s ordinary transition target (median `2.14 s`, max `3.91 s` on `18-17`), and half the cuts exceed 650 ms (`570–960 ms`).
- **Un-reworked Canvas geometry:** `lib/transitions.ts` `paintTravel()` retains Phase 5's exact Canvas geometry (only cut durations and a `10%` horizontal CSS translate on `.travelFx` changed); `tear` and `page` still animate vertically.
- **Fixed rAF timers & non-abortable preparation:** `app/usePlayback.ts` completes `exit`/`enter` on hardcoded rAF timers rather than DOM animation completion events; `app/preparation.ts` does not pass an `AbortSignal` to cancel obsolete loads (stale completions are safely ignored via `epoch`) and preloads unused `/owl.webp` on Scene 9; `app/Transition.tsx` retains unused `--travel` read and `reverse` prop.
- **QA coverage gaps:** The 9-viewport × 3-engine swipe suite (`scripts/swipes.mjs`) ran under `reducedMotion: "reduce"` with mouse drags; full-motion transitions were verified only in Edge `390 × 844`, and no physical phone touch testing has been performed.

## Proposed refinements — Phase 6C & 6E (pending owner approval)

*Not yet implemented.* Proposed Phase 6C work (see [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md)) targets controlled cut/entry overlap or tighter pacing toward `1.1–1.7 s` while keeping zero foreground text overlap, horizontal choreography polish for `tear`/`page` in `lib/transitions.ts` (preserving approved visual identity), abortable preparation, and full-motion cross-engine verification in Phase 6E.
