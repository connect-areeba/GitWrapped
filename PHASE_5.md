# Immersive vertical experience

> [!NOTE]
> **Historical document (Phase 5 — currently live on `main` @ `136510b` / `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`).** Preserved for archival and rollback reference. Vertical Reels-style navigation (`app/useVertical.ts`), wheel progression, and the 7-channel audio loop are **superseded** on `codex/phase-6-encore` by Phase 6 horizontal playback (`app/usePlayback.ts`, `lib/playback.ts`) and 19 scene arrangements (`lib/arrangements.ts`). PWA installability and the persistent single-clock audio concept remain active. See [context.md](context.md), [PHASE_6.md](PHASE_6.md), and [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md).

Start from e59912c on codex/phase-5-vertical. Keep production deployment dpl_Uy47YzjUvFwRn5FRK37AuJNMMNA9 for rollback by reassignment on the existing project, then revert the release changes on main if necessary.

## Audit
Story remounts the article on every run. Its audio effect also called stopScene on each run. The shared engine scheduled teardown and play reset the offset when changing arrangements, entering or leaving the album or returning to the opening. Separate track lifetime from visual replay and scene cues. Verify with measured audio output.

## Plan
Build a single vertical gesture and playback controller. Keep only the current scene live and draw transitions against actual adjacent evidence. Adapt the chrome to safe areas, add home screen installation, test all viewports, sound, exports and memory, then check the preview before release.

## First pass
All 19 scenes traversed in Edge, WebKit and Firefox. The first Edge continuity run recorded 55 samples and one seven-channel start. The contact sheet exposed the intro hint changing button positions. Moved it after the controls and shared the 3D renderer across scenes.

## Implementation

The story owns one index. The pointer controller ignores interactive descendants, locks the axis, recognises flicks and intentional distance, handles cancellation and resistance and paints travel using animation frames. Wheel momentum locks after a single advance. Page and arrow keys also work. Swipe up or down, tap to pause, double-tap to replay just the visuals, or hold temporarily. Manual by default. Timed advance is available in Story menu.

The mobile manifest uses standalone display with regular and maskable icons, an Apple touch icon and home-screen guidance. No service worker intercepts public profiles, GitHub requests or deep links. Launch requires connectivity.

See [audio architecture](AUDIO_DIRECTION.md), [measured transport samples](docs/phase5/continuity.json), [motion design](MOTION_SYSTEM.md) and [the transition registry](lib/transitions.ts). The single phase-aligned source plays all seven arrangements on one clock. Gain changes are beat aware. Timers and stale effects are cleared without destroying the music. Export PCM uses the same absolute musical position.

## Transitions

The pair numbers below are the full demo order. Live playback reverses the same geometry on back navigation. Missing evidence uses an iris. These are graphic interpretations with Canvas, CSS, silhouettes and actual values. The drag preview is a title and statistic from the next available scene. It avoids a second running copy of the scene.

| Pair | Treatment |
| --- | --- |
| 01–02 | Portrait pixels to contribution grid |
| 02–03 | Number tunnel to mechanical counter |
| 03–04 | Stretched typography and liquid ribbons |
| 04–05 | Language strips and calendar page fold |
| 05–06 | Falling domino chain |
| 06–07 | Torn poster reveal |
| 07–08 | Daylight to moon and clock |
| 08–09 | Clock to record |
| 09–10 | Concert poster to city |
| 10–11 | Buildings to network branches |
| 11–12 | Network to constellation |
| 12–13 | Starfield to terminal characters |
| 13–14 | Gavel and split screen |
| 14–15 | Velvet curtains and award lighting |
| 15–16 | Gold confetti to stickers |
| 16–17 | Sticker spiral to vinyl |
| 17–18 | Waveform and mascot |
| 18–19 | Year montage and collectible assembly |

## QA

- The 102-test run passed, with production build, TypeScript and lint. Coverage instrumentation reported 82% lines, 86.81% branches and 82.55% functions.
- Desktop Edge, Firefox and WebKit automation traversed all 19 scenes including reduced motion and rotation. Landing checks included 320×568, 360×640, 360×800, 375×667, 375×812, 390×844, 393×852, 412×915, 430×932, 768×1024 and 1440×900. Story geometry checks used a subset including 320×568, 390×844 and 844×390. The Windows WebKit build exposed no Web Audio, so its disabled control was tested.
- Edge touch injection verified cancellation and vertical navigation. The safe-area override used 47 and 34 px with changing viewport heights. Checked the accessibility tree, keyboard, wheel lock, menu, quality, hold, tilt, card flip, envelope drag and autoplay. Comparison included live lookup. Award exports included 10 fixtures, 4 ratios, QR and privacy.
- Twenty [repeat runs](docs/phase5/profile.json) held at 870 nodes. Collected heap rose from 7.88 to 8.73 MB. This bounded test cannot exclude longer-term growth.
- Three review passes covered mobile controls and hint alignment, 3D resource reuse and final reveal layout, then recordings, playback and sample decoding. Full local browser recordings are silent in docs/phase5/journey.webm and desktop.webm, plus award.webm and finale.webm. The [continuous score](docs/phase5/continuous.wav) is a separately rendered 53.2 s demo mix.
- Physical iPhones, Android devices, native installation, real screen readers, lock screens, phone interruptions, speakers, frame pacing under sustained load and native share recipients require hardware verification. The browser background test dispatches simulated visibility events. Audio preparation and video encoding speed depend on the device. The offline mix is not a recording of live swipes.

## Release candidate

The final Edge check measured 55 monotonic samples, one context, one seven-channel long source and a music analyser peak of 0.222. The separately rendered WAV peaked at −5.2 dB. All 20 card QR payloads and private, front and back downloads passed. Edge decoded 11 distinct [video highlights](docs/phase5/reel-frames.webp) at 720 × 1280. The video ran 18.118 s and AAC ran 17.941 s. The silent export ran 18.122 s.
[Lab scores](docs/phase5/lighthouse.json) held at the [Phase 4 baseline](docs/phase4/lighthouse.json) of 98 mobile and 100 desktop, with LCP 2.412 s and 0.613 s respectively, 55 and 35 ms blocking time and 100 accessibility and SEO on both.
[Phone contact sheet](docs/phase5/mobile.webp) · [Desktop contact sheet](docs/phase5/desktop.webp) · [Card examples](docs/phase5/contact-sheet.webp) · [Award examples](docs/phase5/award-posters.webp). Large videos and full-size screenshots remain local.
