# Encore • Phase 6

**Branch:** `codex/phase-6-encore` (`5879be6`, `e4fb1cb`, `331cbb8` 6A, `e92e97f` 6B, `70d5050` 6C, `9be4139` 6D, Phase 6E Comprehensive QA complete — ready for Phase 6F preview approval)  
**Production baseline (live & unchanged):** `main` @ `136510b` (Phase 5, Vercel deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`)  
**Phase 6B–6E plans & reviews:** [PHASE_6B.md](PHASE_6B.md) · [docs/phase6b/REPORT.md](docs/phase6b/REPORT.md) · [PHASE_6C.md](PHASE_6C.md) · [docs/phase6c/REPORT.md](docs/phase6c/REPORT.md) · [PHASE_6D.md](PHASE_6D.md) · [docs/phase6d/REPORT.md](docs/phase6d/REPORT.md) · [PHASE_6E.md](PHASE_6E.md) · [docs/phase6e/REPORT.md](docs/phase6e/REPORT.md) · [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md)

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

## Remaining requirements & verification gaps (after Phase 6E)
Full details are in [docs/phase6e/REPORT.md](docs/phase6e/REPORT.md):
- **Phase 6E complete:** Every automated local QA suite passed (`115/115` unit tests, `phones`, `director-qa` mobile/desktop/fixture, `badges`, `compare` + live lookup, `swipes` 9 viewports × 3 engines, `motion-qa` full-motion 3 engines + stress + Scene 5 gating + soak, `continuity`, `verify-music` Edge & Firefox, `verify-studio`, `verify` + live GitHub lookup, `20/20` bit-identical visual diff, `0` bundle leaks, and refreshed Lighthouse `100` A11y / `100` SEO).
- **Unshipped release steps (6F–6G):** Push `codex/phase-6-encore` and verify the Vercel Hobby preview deployment + physical iPhone Safari & Android Chrome testing (Phase 6F); merge `codex/phase-6-encore` to `main` and verify live production on `https://gitwrapped-ten.vercel.app/` (Phase 6G).

## Approved Phase 6 roadmap
- **Phase 6A:** Context consolidation *(completed & approved, checkpoint `331cbb8`)*.
- **Phase 6B:** Soundtrack refinement *(completed & approved, checkpoint `e92e97f`)*.
- **Phase 6C:** Motion refinement *(completed & approved, checkpoint `70d5050`)*.
- **Phase 6D:** Technical cleanup *(completed & approved, checkpoint `9be4139`)*.
- **Phase 6E:** Comprehensive QA *(completed & approved, checkpoint `11020cf`)*.
- **Phase 6F:** Preview deployment and owner review *(deployed `dpl_BuB9z7CHtvUwSNyYtpPPPQuos7Vt` @ `11020cf`; awaiting owner physical-device review & Preview env scoping — see [PHASE_6F.md](PHASE_6F.md) & [docs/phase6f/REPORT.md](docs/phase6f/REPORT.md))*.
- **Phase 6G:** Production release *(blocked pending Phase 6F sign-off)*.

All subsequent phases must preserve the approved visual baseline per `AGENTS.md`, `context.md`, and `CREATIVE_DIRECTION.md`.
