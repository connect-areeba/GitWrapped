# Progress — 2026 edition

## Phase 6 · Encore

[Release checks](PHASE_6.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

Horizontal navigation supersedes Phase 5 vertical input. Preserve the persistent music clock, preparation gate and single foreground. The GitHub and Redis contracts and Hobby project remain unchanged. Physical iOS and Android playback still need testing.


Completed all four phases in PLAN.md. The first milestone established the app and shared schema. The second added the API, poster, six-slide story and card. The final pass refined typography, spacing, artwork clipping, errors and tests.

## Verification

- Four tests pass covering date aggregation, username validation, public filtering, request budgets, caching, concurrency and rate limits. TypeScript and the production build passed. The home route prerenders.
- Live GitHub and Upstash checks included connect-areeba, octocat, a missing account and torvalds. A busy-profile pagination issue was fixed and retested.
- Playwright in Edge passed at 1440 × 960 and 390 × 844 with mobile emulation. Verified username errors, demo, keyboard, swipe, slide controls, deep links, intercepted clipboard writes, PNG signature and dimensions, exit and a live lookup.
- Compared captures to the supplied poster in multiple rounds. Desktop keeps the three-column composition. Mobile stacks the art under the headline and gives the trading card its own row. See docs for every slide.

## Handoff

Run instructions, API limits and artwork notes are in README.md. No deployment was performed. Hosting configuration, production traffic and physical iOS devices have not been verified. The monthly Upstash allowance depends on demand. Preserve .env.local and keep it ignored.

## Phase 2 · 2026 mobile release
- Milestone d2b7676 introduced bounded public activity, versioned Redis results, 18 personality rules, original mascots, badges and roast selection. Milestone e400397 integrated the 18 scenes, studio, comparison and tests.
- The scene registry lives in lib/scenes.ts. See lib/demo.ts for the isolated fictional pair. Story.tsx manages playback and dialogs. Art.tsx and Star.tsx render illustrations. Studio.tsx uses print.ts and reel.ts for on-device exports. The original landing card remains independently downloadable.
- Browser QA fixed nested modal stacking, keyboard focus recovery, tap interception, wide-screen layout, simulated keyboard sizing, unsupported Web Audio and zero-size WebGL. Local production checks include all three browser engines, live GitHub queries, generated file playback and repeated traversal.
- See FINAL_QA_REPORT.md for metrics, docs/qa for captures and README.md for reproduction. Old screenshots at docs root show the initial six-slide version only.
- Vercel authentication restored. Existing production is https://gitwrapped-ten.vercel.app with GitHub main connected. Do not paste or echo values. Exercise actual OS sharing, in-app browsers, notch and keyboard behavior and field Web Vitals on devices.

## Phase 3 · Personalization and sound
- Added public display name and daily commit history to the v3 recap cache. The intro uses the canonical login and avatar with a mascot fallback.
- Added 30 effect cues, generated music, card reveal, two-sided studio exports, seven calendar designs and personalized comparison. See docs/phase3/REPORT.md for tests and remaining device limitations.

## Phase 4 · The Director’s Cut
- Branch codex/phase-4-directors-cut began at db920e8. See PHASE_4.md for status and rollback.
- Director metadata, dedicated scene artwork, repository awards and previews, six audio chapters, five physical card treatments, exports and QA scripts are integrated.
- Baseline traversal and 84 tests passed. Visual review found inherited language and album styling, poor desktop alignment, and overflow on long award names. Updated CSS, controls and fallback sizing. The second mobile, desktop and long-name capture run found no overflowing controls or page errors.

See [Phase 4 release evidence](docs/phase4/REPORT.md) for the three review passes, 98 tests, browser checks, decoded samples, hardware gaps and Lighthouse results.

## Phase 5
Installable home screen app, vertical controls, adaptive soundtrack, chapter transitions and final reveals integrated. First Edge pass logged one seven-channel source across the 19 scenes. Desktop and phone recordings and individual reveal clips are in docs/phase5. See PHASE_5.md for release checks and limitations.
