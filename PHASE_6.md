# Encore • Phase 6

**Branch:** `codex/phase-6-encore` (`5879be6`, `e4fb1cb`, `331cbb8` Phase 6A approved, `e92e97f` Phase 6B approved, Phase 6C motion refinement complete — awaiting owner review)  
**Production baseline (live & unchanged):** `main` @ `136510b` (Phase 5, Vercel deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`)  
**Phase 6B & 6C plans & reviews:** [PHASE_6B.md](PHASE_6B.md) · [docs/phase6b/REPORT.md](docs/phase6b/REPORT.md) · [PHASE_6C.md](PHASE_6C.md) · [docs/phase6c/REPORT.md](docs/phase6c/REPORT.md) · [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md)

## Baseline & Phase 5 root-cause diagnosis
Start from `main` `136510b`, deployed as `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`. Retain that deployment on `gitwrapped` for alias rollback. Correct shared history with a reviewed revert if necessary. Local baseline footage and the previous mix are under `docs/phase6/baseline/` (`journey.webm`, `continuous.wav`).

Phase 4 (`e59912c`) used horizontal intent and taps. Phase 5 `useVertical.go` mounted the destination immediately after starting settle. The peek layer could show the next statistic during a drag and the overlay still drew text while destination CSS animations ran. Only one article was mounted, but three visual systems could compete. Story also started autoplay on index change. Lazy imports and canvas preparation effects did not gate the swap. The seven-channel loop preserved time but mapped many consecutive scenes to the same channel, chord cycle, and drum bed.

## Original Phase 6 acceptance summary
- Restore horizontal swipes, half-screen taps, and timed playback. Vertical input, wheels, and nested controls never change a scene.
- Prepare neighbors, bound optional resources, finish the outgoing foreground before the central cut, and wait for readable content before starting its viewing time. Keep only one pending intent.
- Retain all 18 reversible graphic ideas (reworked for horizontal flow) and target ~1.1–1.7 s ordinary transitions without overlapping foregrounds. Reserve the loudest accent for the moment of recognition. Verify both directions and reduced motion.
- Retain the persistent musical clock and separate levels, replace the repetitive loop with 19 distinctive upbeat scene arrangements (+ extended-listening and revisit variation), and render samples. Inspect exported audio and video.
- Exercise nine mobile widths and heights, three engines, autoplay, rapid input, privacy, public data, cache, install, and exports. Audit production bundle, validate the Vercel preview, then promote and verify the public release.

## Recorded local verification (`5879be6` / `e4fb1cb`)
- [36 transition measurements](MOTION_SYSTEM.md) and [soundtrack guide](AUDIO_DIRECTION.md): Median exit `384 ms`, central cut `659 ms`, entry `1160 ms`, total `2137 ms`. Outgoing content clears and the next reveal starts after roughly a second. Full settlement exceeds the ordinary 1.1–1.7 s target on 30 of 36 pairs (longest `3.91 s` on `18-17`) because `exit`, `cut`, and `enter` run sequentially without overlap and internal entry animations finish independently.
- TypeScript, ESLint, production build, and 106 unit tests passed (coverage: 82.67% lines, 86.88% branches, 82.09% functions). Tested 9 phone viewports per engine in Chromium, WebKit, and Firefox (`scripts/swipes.mjs` — note: ran under `reducedMotion: "reduce"`). Additional checks covered delayed JS chunk loading, rotation, nested controls, touch cancellation, autoplay (Scene 1→2 + dialog pause), separate audio controls, 20 replays holding at 827 DOM nodes (`7.94 → 8.70 MB` heap), and 60 reduced-motion replays holding at 763 DOM nodes (`5.87 → 6.75 MB` heap).
- Reviewed 180 recorded frames across both directions (`docs/phase6/forward.webp`, `docs/phase6/reverse.webp`). No competing foreground was visible in the sampled central cuts. Local-only MP4 recordings (`docs/phase6/walkthrough.mp4` with master audio, `docs/phase6/slow.mp4` silent 19 s `1.45×` excerpt) can be regenerated with `scripts/encore-film.mjs` and `scripts/encore-review.mjs` when `FFMPEG` is set. `node --import tsx scripts/score6.mjs` regenerates the published 114 s `docs/phase6/continuous.wav` and 19 eight-second WAV clips in `docs/phase6/samples/`.
- Demo and local live public lookup passed (`connect-areeba` returned 270 commits with a matching expiring `gw:v4` Redis entry). Verified comparison, privacy, five card themes, PNG and QR payloads across 20 profiles, project awards, WAV (`24.83 s`), and silent/scored MP4 (`720 × 1280`, `18.08 s` picture, `17.94 s` audio; `docs/phase6/reel.json`).
- [Lighthouse](docs/phase6/lighthouse.json) local production homepage scored 98 mobile (`2.41 s` LCP, `0.013` CLS, `58 ms` TBT) and 100 desktop (`0.62 s` LCP, `0.014` CLS, `24 ms` TBT), with 100 accessibility and SEO on both.

## Remaining requirements & verification gaps (after Phase 6C)
Full details are in [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md), [docs/phase6b/REPORT.md](docs/phase6b/REPORT.md), and [docs/phase6c/REPORT.md](docs/phase6c/REPORT.md):
- **Phase 6C owner creative sign-off:** Automated motion, pacing (`1.517 s` median across all 36 pairs; `1.497 s` ordinary median), horizontal `page`/`tear` choreography, full-motion 3-engine QA, Scene 5 autoplay gating, Phase 6B stereo continuity, and settled visual invariance (`19/20` bit-identical + `1/20` ≤1/255 WebGL rounding) all passed; owner review of `docs/phase6c/` recordings and live `/?demo=1` testing is required before proceeding to Phase 6D.
- **Unshipped release steps (6F–6G):** Production bundle audit, Vercel branch preview validation, merge of `codex/phase-6-encore` to `main`, and live production verification on `https://gitwrapped-ten.vercel.app/` have **not** been performed.
- **Remaining Phase 6D–6E items:** Minor technical cleanup (`Studio.tsx` 30 vs 24 fps copy & PNG deps, hardcoded host in `print.ts`, legacy `arrangement` fields / unused `reverse` prop); full-matrix Phase 6E QA & Lighthouse refresh; physical iPhone Safari & Android Chrome testing.

## Approved Phase 6 roadmap
- **Phase 6A:** Context consolidation *(completed & approved, checkpoint `331cbb8`)*.
- **Phase 6B:** Soundtrack refinement *(completed & approved, checkpoint `e92e97f`)*.
- **Phase 6C:** Motion refinement *(completed on `codex/phase-6-encore`; awaiting owner motion review)*.
- **Phase 6D:** Technical cleanup *(next — pending Phase 6C approval)*.
- **Phase 6E:** Comprehensive QA *(planned)*.
- **Phase 6F:** Preview deployment and owner review *(planned)*.
- **Phase 6G:** Production release *(planned)*.

All subsequent phases must preserve the approved visual baseline per `AGENTS.md`, `context.md`, and `CREATIVE_DIRECTION.md`.
