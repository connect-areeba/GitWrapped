# Release plan

## Phase 6 · Encore

[Release checks](PHASE_6.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

Horizontal navigation supersedes Phase 5 vertical input. Preserve the persistent music clock, preparation gate and single foreground. The GitHub and Redis contracts and Hobby project remain unchanged. Physical iOS and Android playback still need testing.

1. Set up the root project, shared contract and poster assets.
2. Connect bounded public activity retrieval and caching to username lookup.
3. Deliver the demo, interactive recap, link sharing and downloadable card.
4. Compare desktop and mobile captures with the reference. Exercise live data, error paths and keyboard navigation. Record evidence and push main.

All four phases are complete. See PROGRESS.md for validation and limitations.

## Phase 2
See PHASE_2.md and FINAL_QA_REPORT.md for the mobile redesign, interactive recaps, comparison, local media export, production checks and outstanding hosted verification.

## Phase 3
Personalized intro, sound, contribution art, cards and exports are implemented. Recheck the mobile browser and export matrix in docs/phase3/REPORT.md on changes. Next device checks include real iPhone Safari, Android Chrome, native share targets and audio interruptions.

## Phase 4
The Director’s Cut keeps the existing routes and data budgets. See PHASE_4.md for release gates, rollback, tests and creative notes. Preserve chronological order through lib/chapters.ts when updating the export timeline.

## Phase 5
Preserve e59912c as the rollback release. Gate the vertical player on audio continuity, mobile touch and safe areas, playback, file decoding, performance and a verified Vercel branch preview. See PHASE_5.md.
