# Director’s Cut release checks

The development branch `codex/phase-4-directors-cut` starts at `db920e8`. See [release and rollback](../../PHASE_4.md) and [repository scoring](../../REPOSITORY_SCORING.md). The existing public address is [gitwrapped-ten.vercel.app](https://gitwrapped-ten.vercel.app/).

## Visual review

1. Reworked the campaign strip, album layout, mobile actions and long names. Compare [old project scene](baseline-scene-05.webp) and [award](mobile-scene-05.webp).
2. Refined chapter handoffs, pack convergence and reveal timing. Reviewed the animated journey as well as still frames.
3. Checked narrow and landscape layouts, export timing, privacy, QR readability and browser fallbacks. A concurrent recording run cut audio short. An encoder startup change initially stalled Edge. The final version warms the canvas and caps the wait for the start event.

[Mobile scenes](mobile.webp) · [Desktop scenes](desktop.webp) · [Long names](long-names.webp) · [Award posters](award-posters.webp) · [Formats](award-formats.webp) · [Card examples](contact-sheet.webp) · [Editions](card-editions.webp) · [WAV](soundtrack.wav) · [MP4](recap.mp4) · [Decoded frames](reel-frames.webp)

Full-resolution PNG captures and the browser journey recording stay in the local docs/phase4 folder. Examples use demo or synthetic data.

## Verification scope

- The baseline passed 84 tests. The expanded suite passed 98 including deterministic rankings, partial data, rate limits and privacy. Rate-limit tests used controlled inputs to avoid draining the live quota.
- Checked all 19 scenes in Edge, Firefox and WebKit automation, along with keyboard and touch navigation. Tested 28 intro combinations, 39-character handles, a 100-character project name and unavailable artwork. Checked demo and real data, comparison, hidden fields, 20 sample cards with decoded QR codes, five editions, ten award cases and four award aspect ratios.
- A real GitHub lookup for connect-areeba returned 13 eligible projects. The matching Redis v4 record was 4,435 bytes with expiry. No credential values were found in the checked public responses or client scripts. No new paid service or scheduled work.
- [Profile](profile.json) recorded 712 nodes per sample over 20 cycles. [Replay](replay.json) recorded 715 at sampled points over 60 passes. Heap grew from about 5.8 MB to 8.2 MB, with little change from pass 40 to pass 60. This does not establish a leak-free long session.

## Boundaries

Only public commit-credit groups qualify. No PR-only candidates or merged-PR scoring. The optional enrichment request covers up to 12 leaders. Missing common signals drop from the pool. The city is a selection. Preview artwork can fall back to a generated poster. Transitions use choreographed shapes and cuts, with chapter crossfades independent of the beat.

Audio and recording depend on browser codecs, user activation and available resources. Windows WebKit exercised the unavailable-audio path. Device checks still needed include iOS Safari and Android Chrome, in-app browsers, notch and rotation, native share and save, speaker balance, low-memory recording and extended playback. Simulated viewports and lab measurements cannot establish real-user performance.

## Release build

TypeScript, ESLint, Next production build and 98 tests passed. Edge decoded 11 distinct highlights at 720 × 1280. [Measured duration](reel.json) was 18.040 s with 17.941 s audio. The silent version ran 18.156 s. The 1080 × 1920 full story played for 51.90 s in the check immediately before shortening the recorder startup deadline. WAV duration was 34.29 s.

[Lighthouse 13.9.1](lighthouse.json) measured local production builds. Mobile performance rose from 94 to 98, LCP changed from 2.42 to 2.41 s and total blocking time fell from 237 to 58 ms. Desktop scored 100 with 615 ms LCP, matching the [historical desktop score](../phase3/lighthouse.json). Accessibility and SEO scored 100 on both viewports. Single lab runs vary.
