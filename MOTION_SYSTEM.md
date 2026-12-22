# Story motion · Encore

## Current implementation (`codex/phase-6-encore` — Phase 6C)

Swipe left or tap right to advance. Swipe right or tap left to go back. Hold (`330 ms`) to pause (with stall-safe recovery if an intentional horizontal drag starts during a main-thread frame hitch). Play or Space starts timed playback. Left and right arrow keys step; `Home`/`End` jump; `Escape` closes. Wheel events, vertical drags, and interactive controls (`button, a, input, select, textarea, [data-interactive], summary, details, [contenteditable=true]`) never turn scenes.

- **State machine (`lib/playback.ts`):** Owns scene identity and phase transitions (`preparing → exit → cut → enter → rest`, plus `error` with Retry). A single `pending` slot absorbs rapid input bursts and accelerates active settlement `3×`. Epoch, phase, and single-fire completion guards reject stale or duplicate completions.
- **Event-driven WAAPI foreground + Canvas cuts (`app/usePlayback.ts`, `app/Transition.tsx`, `lib/transitions.ts`):**
  - `exit` (`350 ms`, `cubic-bezier(0.65, 0, 0.35, 1)`) and `enter` (`540–590 ms` ordinary handoffs, `cubic-bezier(0.16, 1, 0.3, 1)`) animate the single `<article>` on the compositor via `Element.animate()` (`anim.finished`) with pause/resume, `3×` pending `playbackRate`, and a bounded unfrozen safety watchdog (`duration + 220 ms`). Decorative CSS sub-animations continue naturally after `phase === "rest"` without blocking interaction.
  - During `cut`, the outgoing `<article>` is `inert` and `visibility: hidden` while `app/Transition.tsx` paints one of 18 strictly reversible Canvas 2D motifs (`+ iris` fallback) using symmetric eased progress. In Phase 6C, `page` (`4↔6`) and `tear` (`7↔8`) were reworked to horizontal book-turn and left/right paper-tear choreography while preserving original palettes, strokes, typography, and forward/reverse symmetry.
- **Abortable & non-competing scene preparation (`app/preparation.ts`, `app/usePlayback.ts`):** `prepare()` supports `AbortSignal` cancellation, deduplicates concurrent identical requests, clears bounded timers immediately on abort, and omits the unused Scene 9 `/owl.webp` fetch. Neighbor preloading (`index + 1` at `80 ms`, `index - 1` at `280 ms`) runs only once `phase === "rest"` so audio/asset preparation never competes with active entrance animations.
- **Autoplay & reading time (`app/Story.tsx`, `app/Award.tsx`, `lib/direction.ts`):** Viewing timers start only when `phase === "rest"` (and on Scene 5, after the golden envelope opens, the winner poster lands, and `"Why this project?"` is closed). Reduced motion bypasses travel immediately.

Preserve these single-foreground boundaries and Codex's visual design baseline when editing animations.

## Recorded transitions (Phase 6C — `docs/phase6c/pairs.json`)

Measured from `exit` start through `enter` completion on `390 × 844` mobile Edge with live Phase 6B stereo audio active (`scripts/encore-film.mjs` + `scripts/encore-review.mjs`). Columns in [forward.webp](docs/phase6c/forward.webp) and [reverse.webp](docs/phase6c/reverse.webp) show `0%`, `25%`, `50%`, `75%`, and `100%`. Numbers below are stable scene IDs.

- **Summary:** Median `exit` `0.372 s`, median `cut` `0.529 s`, median `enter` `0.623 s`, median total across all 36 pairs **`1.517 s`** (down from `2.247 s` in Phase 6B / `2.137 s` in Phase 6). All 27 pure ordinary transitions measure **`1.406–1.675 s`** (median `1.497 s`).
- **Justified exceptions (`> 1.70 s`):** Scene 2 Big Number matrix (`1-2` `2.41 s`, `3-2` `2.23 s`), Scene 10 Weekday Festival drop (`9-10` `2.07 s`, `11-10` `2.05 s`), Scene 17 Verdict silhouette (`19-17` `3.15 s`, `18-17` `3.26 s`), Scene 1 Hello World boot (`2-1` `3.34 s`), and ceremonial handoffs (`15-5` velvet `1.71 s`, `17-18` finale assembly `1.82 s`).

| IDs | Phase 6B Total (s) | 6C Exit (s) | 6C Cut (s) | 6C Entry (s) | 6C Total (s) | Class |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1-2 | 3.07 | 0.37 | 0.59 | 1.45 | 2.41 | Reveal exception (Big Number) |
| 2-3 | 2.59 | 0.39 | 0.51 | 0.63 | 1.52 | Ordinary |
| 3-4 | 1.93 | 0.37 | 0.50 | 0.58 | 1.45 | Ordinary |
| 4-6 | 1.94 | 0.35 | 0.50 | 0.58 | 1.43 | Ordinary (horizontal `page`) |
| 6-7 | 2.52 | 0.37 | 0.54 | 0.63 | 1.54 | Ordinary |
| 7-8 | 1.87 | 0.36 | 0.48 | 0.56 | 1.41 | Ordinary (horizontal `tear`) |
| 8-9 | 2.51 | 0.38 | 0.54 | 0.63 | 1.54 | Ordinary |
| 9-10 | 2.65 | 0.37 | 0.52 | 1.18 | 2.07 | Reveal exception (Festival drop) |
| 10-11 | 1.94 | 0.37 | 0.52 | 0.60 | 1.49 | Ordinary |
| 11-12 | 1.86 | 0.37 | 0.49 | 0.58 | 1.44 | Ordinary |
| 12-13 | 2.07 | 0.38 | 0.54 | 0.58 | 1.50 | Ordinary |
| 13-14 | 2.16 | 0.39 | 0.49 | 0.63 | 1.51 | Ordinary |
| 14-15 | 2.13 | 0.37 | 0.49 | 0.62 | 1.47 | Ordinary |
| 15-5 | 2.41 | 0.36 | 0.70 | 0.64 | 1.71 | Ceremonial (`velvet` curtains) |
| 5-16 | 2.63 | 0.43 | 0.55 | 0.63 | 1.61 | Ordinary |
| 16-19 | 2.02 | 0.37 | 0.54 | 0.60 | 1.51 | Ordinary |
| 19-17 | 3.74 | 0.38 | 0.62 | 2.15 | 3.15 | Reveal exception (Verdict) |
| 17-18 | 2.07 | 0.40 | 0.72 | 0.71 | 1.82 | Ceremonial (`assemble` Finale) |
| 18-17 | 3.92 | 0.38 | 0.72 | 2.16 | 3.26 | Reveal exception (Verdict) |
| 17-19 | 2.24 | 0.37 | 0.62 | 0.59 | 1.59 | Ordinary |
| 19-16 | 2.25 | 0.47 | 0.54 | 0.63 | 1.65 | Ordinary |
| 16-5 | 1.91 | 0.35 | 0.56 | 0.60 | 1.51 | Ordinary |
| 5-15 | 2.51 | 0.36 | 0.70 | 0.63 | 1.70 | Ordinary (reverse `velvet`) |
| 15-14 | 2.48 | 0.36 | 0.49 | 0.61 | 1.46 | Ordinary |
| 14-13 | 2.07 | 0.36 | 0.49 | 0.58 | 1.43 | Ordinary |
| 13-12 | 2.04 | 0.36 | 0.54 | 0.60 | 1.50 | Ordinary |
| 12-11 | 1.90 | 0.37 | 0.48 | 0.58 | 1.44 | Ordinary |
| 11-10 | 2.61 | 0.37 | 0.51 | 1.17 | 2.05 | Reveal exception (Festival drop) |
| 10-9 | 2.32 | 0.36 | 0.52 | 0.62 | 1.50 | Ordinary |
| 9-8 | 2.10 | 0.37 | 0.54 | 0.57 | 1.48 | Ordinary |
| 8-7 | 2.44 | 0.41 | 0.48 | 0.63 | 1.52 | Ordinary (reverse horizontal `tear`) |
| 7-6 | 2.03 | 0.38 | 0.54 | 0.58 | 1.49 | Ordinary |
| 6-4 | 2.01 | 0.37 | 0.50 | 0.58 | 1.46 | Ordinary (reverse horizontal `page`) |
| 4-3 | 2.44 | 0.47 | 0.49 | 0.63 | 1.59 | Ordinary |
| 3-2 | 3.06 | 0.38 | 0.47 | 1.38 | 2.23 | Reveal exception (Big Number) |
| 2-1 | 3.57 | 0.60 | 0.60 | 2.14 | 3.34 | Reveal exception (Hello World) |

## Remaining limitations

- Full-motion cross-engine QA (`scripts/motion-qa.mjs`) verified Chromium/Edge (CDP touch), Firefox, and WebKit on desktop and mobile viewports (`docs/phase6c/browsers.json`), but physical iOS Safari and Android Chrome touch feel, safe areas, and hardware GPU timing still require real-device verification in Phase 6E/6F.
- Owner creative approval of Phase 6C motion feel is pending review of `docs/phase6c/REPORT.md`, `walkthrough.mp4`, `slow.mp4`, and live testing on `/?demo=1`.
