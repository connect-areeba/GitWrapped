# Story motion · Encore

Swipe left or tap right to advance. Swipe right or tap left to go back. Hold to pause. Play or Space starts timed playback. Left and right arrow keys step. Wheel, vertical drags and interactive controls do not turn pages.

lib/playback.ts owns scene identity. app/usePlayback.ts prepares neighbors and keeps the active scene during a requested load. Required module failures retain the current foreground. Optional image, font and artwork waits are bounded. A single pending target absorbs bursts. Epoch and phase checks reject old callbacks. Only the outgoing foreground exits. It becomes hidden and inert for the graphic cut. The destination mounts for entry. The viewing timer waits for rest and, for the award, readable results. Reduced motion bypasses travel. Preserve these boundaries when editing animations.

## Recorded transitions

From exit start through entry completion, excluding preparation and subsequent reading or interaction. Seconds on one 390 × 844 Edge run. Columns in the [forward](docs/phase6/forward.webp) and [reverse](docs/phase6/reverse.webp) sheets show 0, 25, 50, 75 and 100 percent. Numbers below are stable scene IDs. See [raw timings](docs/phase6/pairs.json).

| IDs | Exit | Cut | Entry | Total |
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
