# GitWrapped — Authoritative Project Context

**Edition:** 2026 · **Active phase:** Phase 6 · Encore (Phase 6A committed at `331cbb8`; Phase 6B soundtrack refinement complete, awaiting owner review)  
**Active development branch:** `codex/phase-6-encore` (unpushed local commits ahead of `origin/codex/phase-6-encore`)  
**Live production branch:** `main` @ `136510b` (**Phase 5**, deployed as `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me`)  
**Phase 6 plans & audits:** [PHASE_6.md](PHASE_6.md) · [PHASE_6B.md](PHASE_6B.md) · [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md)

GitWrapped turns a public GitHub username into a mobile-first, 19-scene interactive year in code with deterministic personalization, a staged Favourite Child project award ceremony, a generated multi-arrangement soundtrack, a sealed collectible trading card reveal, friend comparison (`/compare`), and local PNG/WAV/video exports — with no user sign-in and no paid third-party dependencies.

---

## 1. Repository, Deployment & Rollback State

| Item | Current Verified State |
| --- | --- |
| Project root | `c:\Projects\Git-Wrapped` |
| GitHub repository | [connect-areeba/GitWrapped](https://github.com/connect-areeba/GitWrapped) |
| Active development branch | `codex/phase-6-encore` (commit `e4fb1cb` pushed to `origin/codex/phase-6-encore`) |
| Production branch (`main`) | `136510b` (Phase 5 — `codex/phase-6-encore` is **not merged** to `main`) |
| Public website | [gitwrapped-ten.vercel.app](https://gitwrapped-ten.vercel.app/) *(currently serves Phase 5)* |
| Rollback deployment | Vercel Hobby project `gitwrapped` (`areeba15`), deployment `dpl_3ovpjCpFW4cgsVFPYHa9BzksQ7Me` (`136510b`) |
| Runtime & tooling | Next.js `^16.2.0` App Router, React `^19.2.0`, TypeScript `^5`, Node 22+, `pnpm@11.25.0`, ESLint 9, Playwright `^1.55`, `three` `^0.187.0`, `qrcode`, `sharp`, `jsqr` |
| Bundled fonts | `@fontsource/anton`, `@fontsource-variable/inter`, `@fontsource-variable/space-grotesk`, `@fontsource-variable/bricolage-grotesque`, `@fontsource/space-mono` |
| Hosting & free services | Server-side GitHub GraphQL API, Upstash Redis REST (`gw:v4`), Vercel Hobby (`gitwrapped`) |

> [!IMPORTANT]
> Always check `git status -sb`, `git branch -vv`, and Vercel deployment status before claiming a branch change is live in production. A push to `main` can publish automatically. Never reset shared Git history; roll back by reassigning the retained Vercel deployment and reverting via a reviewed commit on `main`.

---

## 2. Working Agreements & Visual Design Preservation

- **Workspace & secrets:** Work in this repository root using `pnpm`. Keep `.env.local` private, ignored, and intact. Never print, commit, overwrite, or leak tokens or raw upstream payloads.
- **Free infrastructure & public data:** Stay on the existing Vercel Hobby project and free Upstash/GitHub limits. No paid dependencies, cron jobs, user databases, or private/restricted GitHub data. Keep all media synthesis and export rendering on-device in the browser.
- **Visual design preservation (mandatory):** The existing visual design created by Codex is owner-approved and serves as the authoritative visual baseline.
  - Do **not** redesign existing scenes, layouts, typography, colour palettes, illustrations, mascots, textures, landing poster, trading cards, or Favourite Child ceremony.
  - Do **not** simplify cinematic animations into generic transitions or substitute generic UI kits, gradients, or glassmorphism.
  - Do **not** make unsolicited aesthetic changes. Capture baseline screenshots before any authorized visual change and request explicit owner approval if a technical fix causes a noticeable visual change.
- **Honest status reporting:** Keep implemented features, locally verified features, unverified/hardware-dependent items, and proposed roadmap items strictly separated. Never describe proposed work as already implemented.

---

## 3. Architecture & Source Map (Phase 6 Encore)

| Layer | Files | Responsibilities |
| --- | --- | --- |
| **Landing & PWA** | `app/layout.tsx`, `app/page.tsx`, `app/Home.tsx`, `app/Card.tsx`, `app/Install.tsx`, `app/manifest.ts`, `app/globals.css`, `public/` | Electric Playground landing poster, username lookup & validation, demo launch, standalone Canvas landing card, PWA manifest + install dialog (no service worker). |
| **API & Public Data** | `app/api/recap/route.ts`, `lib/server-github.ts`, `lib/types.ts`, `lib/demo.ts` | Input validation, `gw:v4` Upstash Redis caching (16 KiB max), hashed IP rate limits, bounded GitHub GraphQL + quarterly recovery, leap-day-safe YoY, isolated fictional demo (`demo` / Nova Reyes & `pixel` / Kai Park). |
| **Favourite Child** | `lib/award.ts`, `lib/server-award.ts`, `lib/preview.ts`, `lib/trophy.ts`, `app/Award.tsx`, `app/award.css` | 7-signal deterministic project scorer, bounded 12-repo GraphQL enrichment, strict GitHub OpenGraph preview allowlist, 5-phase ceremony (intro → nominees → golden envelope → opening → laureate + 3D/SVG trophy + `"Why this project?"`). |
| **Story & Playback** | `lib/chapters.ts`, `lib/scenes.ts`, `lib/direction.ts`, `lib/playback.ts`, `app/Story.tsx`, `app/usePlayback.ts`, `app/preparation.ts`, `app/playback.css`, `app/story.css`, `app/director.css` | Canonical 19-scene order & 6 acts, evidence-gated scene list, horizontal swipe/tap/hold/keyboard controller, `preparing → exit → cut → enter → rest` state machine, bounded neighbor preloading, single mounted `<article>`, autoplay gating. |
| **Transitions & 3D** | `lib/transitions.ts`, `app/Transition.tsx`, `app/transition.css`, `app/Star.tsx` | 18 pure reversible Canvas 2D transitions (`+ iris` fallback) shared with video exports; single shared lazy Three.js WebGL2 renderer reused across Scene 13 (star) and Scene 5 (trophy). |
| **Scene Views** | `app/Intro.tsx`, `app/Art.tsx`, `app/Music.tsx`, `app/Reveal.tsx`, `app/Collection.tsx` | Scene 1 boot/portrait iris; Scenes 2–4 & 6–17 directed visuals; Scene 19 vinyl sleeve/FFT/WAV; Scene 18 sealed pack/montage/3D-tilting two-sided card; Badges inspection + 1080×1080 badge PNG exporter. |
| **Personalization** | `lib/identity.ts`, `lib/lines.ts`, `lib/illustrations.ts`, `lib/design.ts`, `lib/aura.ts`, `app/mascots/page.tsx` | 18 personalities & vector mascots (dev-only `/mascots`, 404 in prod), 37 badges, 162 seeded roasts (4 tones), FNV-seeded palette/serial/title, 7 fingerprint styles, mascot accessories, generative SVG aura. |
| **Soundtrack & SFX** | `lib/score.ts`, `lib/arrangements.ts`, `lib/music.ts`, `lib/music-engine.ts`, `app/Sound.tsx`, `app/music.css` | Opt-in single-`AudioContext` persistent beat clock, 19 scene-specific 12-bar 24 kHz mono PCM arrangements (+ 18 Scene 17 personality variants), 44 SFX cues, beat-aligned crossfades, mixer UI, offline `cutMusic()` & WAV encoder. |
| **Export Studio & VS** | `app/Studio.tsx`, `lib/print.ts`, `lib/reel.ts`, `app/compare/Compare.tsx`, `lib/compare.ts` | 5 trading card themes (Front/Back/Both), 7 PNG formats, Award posters, 7 privacy filters, QR codes, local 24 fps MediaRecorder MP4/WebM reels (720p/1080p, short/full, optional SFX + music), sharing & `/compare` VS poster. |
| **Tests & QA** | `lib/*.test.ts` (10 files, 106 tests), `scripts/` (19 scripts), `docs/phase6/` | Unit tests, Playwright multi-engine verification, transition frame sheets, audio continuity traces, WAV samples, and Lighthouse profiles. |

> [!NOTE]
> `app/useVertical.ts` was deleted in Phase 6 (`5879be6`). Navigation is now owned exclusively by `lib/playback.ts`, `app/usePlayback.ts`, `app/preparation.ts`, and `app/Story.tsx`.

---

## 4. Canonical 19-Scene Story & Playback Order

Stable scene IDs come from `lib/chapters.ts` (`order`). Real accounts omit scenes that lack supporting public evidence (`lib/scenes.ts`); always iterate the active `slides` array and use its index for numbering and navigation.

| Play # | Act | Stable ID | Title | Visual Composition & Special Behavior | Viewing Time |
| ---: | --- | ---: | --- | --- | ---: |
| 1 | I · The awakening | `1` | Hello world | `Intro.tsx` — boot text, avatar/mascot iris, fingerprint, responsive handle | 8.1 s |
| 2 | II · The obsession | `2` | The big number | Daily commit mosaic into contribution count | 6.2 s |
| 3 | II · The obsession | `3` | Push it | Mechanical commit counter wheels + conveyor belt | 6.2 s |
| 4 | II · The obsession | `4` | Your coding DNA | Weighted interactive language ribbons | 8.1 s |
| 5 | II · The obsession | `6` | Main character month | Turning calendar + peak month highlight | 6.2 s |
| 6 | III · The chaos | `7` | The grind | Domino streak chain + UTC date range | 6.2 s |
| 7 | III · The chaos | `8` | Touch grass | Meadow, clouds, hills & flower (commit-free elapsed days) | 8.1 s |
| 8 | III · The chaos | `9` | After hours | 24-hour UTC radial clock (sampled top-repo commits) | 8.1 s |
| 9 | III · The chaos | `10` | Weekday warrior | Push Fest festival lineup weighted by weekday commits | 8.1 s |
| 10 | IV · The spotlight | `11` | The architect | Inspectable isometric public repository city | 8.1 s |
| 11 | IV · The spotlight | `12` | Team player | Labelled PR/review/issue/external lanes (or Solo track) | 8.1 s |
| 12 | IV · The spotlight | `13` | Star power | Repo constellation + shared Three.js 3D star (fallback ★) | 6.2 s |
| 13 | IV · The spotlight | `14` | Famous last words | Courtroom exhibit stamp & gavel (safe sampled theme) | 8.1 s |
| 14 | IV · The spotlight | `15` | Character development | Split-screen YoY same-period commit comparison | 8.1 s |
| 15 | IV · The spotlight | `5` | **The favourite child** | `Award.tsx` — 5-phase gala ceremony, nominees, envelope, trophy, reasons | 12.0 s* |
| 16 | V · The identity | `16` | Achievement unlocked | Playable sticker spread → `Collection.tsx` (37 badges) | 9.5 s |
| 17 | V · The identity | `19` | Your year in sound | `Music.tsx` — vinyl sleeve, FFT visualizer, Play/Replay, WAV download | 18.0 s |
| 18 | V · The identity | `17` | The verdict | Aura + dressed mascot + roast + Traits & Aura sheets | 12.0 s |
| 19 | VI · The legacy | `18` | That's a wrap | `Reveal.tsx` — sealed foil pack → montage → 3D-tilting 2-sided card + export/compare | Manual |

*\*Scene 5 autoplay waits until `phase === "rest"` AND the laureate card has landed and `"Why this project?"` is closed.*

---

## 5. Current Soundtrack & Transition Architectures (Implemented vs. Limitations)

### Soundtrack (`lib/arrangements.ts`, `lib/music.ts`, `lib/music-engine.ts`)
- **Implemented & locally verified (Phase 6B):** Opt-in single `AudioContext` carrying a continuous beat clock (`112–132 BPM`); **44.1 kHz stereo 3-stem architecture** (`rhythm`, `harmony`, `melody` — automatic `24 kHz` stereo fallback on `deviceMemory <= 3`); 19 distinct scene arrangements across `major`/`dorian`/`minor`/`lydian`/`mixolydian` modes and `half`/`standard`/`double` feels; **18 bespoke Scene 17 personality themes** (`personalitySpecs`) with dynamic `beatClock().energy`; 5 evolving deterministic phrase variants (`0..4`) with bar-boundary extended-listening scheduler; revisit entry variations (`0 → 1 → 2`) preserving transport offset; staggered layer crossfades (`0.75–1.45 s`, outgoing melody clears faster, `layers <= 2`, LRU cache `<= 3`); Scene 5 `suspense` → envelope pause → brass fanfare → `celebration` groove; Scene 10 filter buildup & drop; Scene 12 progressive branch-merge layering; Scene 14 comedic jazz stop-time & `scratch` cue (removed from Scene 8); Scene 18 `Daybreak redux` → evolving sunset `outro`; 44 SFX presets; 16-bit stereo 44.1 kHz WAV download (`Music.tsx`) and stereo MP4 `cutMusicStereo()` exports (`lib/reel.ts`).
- **Remaining limitations (see [AUDIO_DIRECTION.md](AUDIO_DIRECTION.md) & [docs/phase6b/REPORT.md](docs/phase6b/REPORT.md)):**
  - All instruments are synthesized in zero-dependency JavaScript/Web Audio (stylized synthesis rather than sample libraries).
  - Subjective creative approval by the owner and physical iOS/Android speaker, headphone, and Bluetooth testing remain required.

### Navigation & Transitions (`lib/playback.ts`, `app/usePlayback.ts`, `app/preparation.ts`, `lib/transitions.ts`)
- **Implemented & locally verified:** Horizontal swipe/tap/hold/keyboard navigation; wheel & vertical swipe lockout; bounded neighbor preloading; `preparing → exit → cut → enter → rest` state machine; single mounted foreground (`inert` during exit/cut, `visibility: hidden` during cut); single `pending` slot + `3×` settle acceleration; 18 reversible Canvas 2D transitions (`+ iris` fallback); zero foreground overlaps across 180 recorded frames.
- **Current limitations (see [MOTION_SYSTEM.md](MOTION_SYSTEM.md) & [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md)):**
  - `exit`, `cut`, and `enter` run sequentially without controlled overlap, so **30 of 36** measured transitions exceed the 1.1–1.7 s target (median **2.14 s**, max **3.91 s**).
  - `paintTravel()` geometry inside `lib/transitions.ts` was not reworked for horizontal motion (only cut durations and a `10%` horizontal CSS translate on `.travelFx` changed; `tear` and `page` still animate vertically).
  - `usePlayback.ts` uses hardcoded rAF durations rather than DOM animation completion events; `preparation.ts` lacks `AbortSignal` cancellation for obsolete loads and preloads unused `/owl.webp` on Scene 9.
  - Full-motion swipes were only tested on Edge `390×844` (`scripts/swipes.mjs` ran the 9-viewport × 3-engine matrix with `reducedMotion: "reduce"`).

---

## 6. Infrastructure, Data Contract & Environment

See [DATA.md](DATA.md) and [REPOSITORY_SCORING.md](REPOSITORY_SCORING.md) for complete metric, pagination, scoring, and preview-safety rules. Key invariants:
- **Seven environment names** (defined in `.env.example`, values strictly private): `GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_SITE_URL`, `WRAPPED_YEAR`, `CACHE_TTL_SECONDS`, `MAX_GITHUB_REQUESTS_PER_RECAP`.
- **GitHub caps:** `min(MAX_GITHUB_REQUESTS_PER_RECAP, 15)` calls, 23 s deadline, 1.5 MB JSON cap, public repos only, quarterly partition recovery (4 quarters, 2 at a time), max 4 owned-repo pages, max 1 optional `nodes` batch for top 12 Favourite Child leaders, 100-commit default-branch sample (safe category labels only; never store/return raw messages).
- **Redis `gw:v4` cache & limits:** Key `gw:v4:<year>:<lowercase-login>`, max 16 KiB payload (trims `projects` if needed), 256-entry process LRU, max 6 concurrent cold lookups, 6 h default TTL (max 24 h; 5 m 404; 10 m partial; 1 h stale-on-error grace), hashed client IP rate limits (8/min Redis, 3/min local fallback on Redis cooldown).
- **Edition rollover note:** `public/hero*.webp` contains a baked-in `2026` sticker; rolling over `WRAPPED_YEAR` requires updated hero assets.

---

## 7. Known Bugs, Verification Gaps & Remaining Phase 6 Work

### Known Bugs & Technical Debt (Remaining for Phase 6C–6D)
1. `app/Studio.tsx` labels video export `"target 30 fps"`, while `lib/reel.ts` records at **24 fps** (and includes video state in the PNG `useEffect` deps).
2. `lib/print.ts` hardcodes `"gitwrapped-ten.vercel.app"` in the Award poster footer instead of using `recapURL()`.
3. `app/preparation.ts` preloads unused `/owl.webp` on Scene 9.
4. Unused Phase 5 remnants remain in `app/Transition.tsx` (`--travel` read, unused `reverse` prop), `lib/chapters.ts` (`arrangement`), and `lib/direction.ts` (`arrangement`).
5. Bounded replay soak tests show stable DOM node counts (827 / 763) with gradual JS heap growth (`7.94 → 8.70 MB` over 20 passes; `5.87 → 6.75 MB` over 60 passes).

### Unverified / Remaining Release Gates
- **Owner review of Phase 6B** (`docs/phase6b/REPORT.md`, stereo WAV samples, and local `docs/phase6b/walkthrough.mp4`).
- **Full-motion cross-engine QA** (Edge, Firefox, WebKit without `reducedMotion: "reduce"`), **Scene 5 autoplay gating test**, and **production bundle audit**.
- **Physical mobile QA** on real iPhone Safari and Android Chrome (audio, gestures, safe areas, standalone PWA, native share).
- **Vercel preview validation**, merge of `codex/phase-6-encore` → `main`, and live production verification on `https://gitwrapped-ten.vercel.app/`.

---

## 8. Approved Phase 6 Continuation Roadmap

1. **Phase 6A — Context Consolidation** *(Completed, checkpoint `331cbb8`)*
2. **Phase 6B — Soundtrack Refinement** *(Completed on `codex/phase-6-encore`; awaiting owner creative review)*
3. **Phase 6C — Motion Refinement** *(Next — pending Phase 6B approval)*: Controlled transition overlap/pacing toward 1.1–1.7 s without foreground collision, horizontal choreography refinement in `lib/transitions.ts` preserving approved aesthetics, abortable preparation.
4. **Phase 6D — Technical Cleanup** *(Planned)*: Fix `Studio.tsx` 24/30 fps label & deps, dynamic Award poster host in `print.ts`, remove unused `/owl.webp` preload and Phase 5 dead code.
5. **Phase 6E — Comprehensive QA** *(Planned)*: Full-motion 3-engine swipes, Scene 5 autoplay test, production bundle audit, refreshed recordings, before/after screenshot diffs.
6. **Phase 6F — Preview Deployment & Owner Review** *(Planned)*: Vercel branch preview verification, owner creative sign-off, physical iOS/Android testing.
7. **Phase 6G — Production Release** *(Planned)*: Merge to `main`, verify live promotion on `https://gitwrapped-ten.vercel.app/`, retain Phase 5 rollback deployment.

---

## 9. Run & Verify Commands (Loopback Production Build)

```powershell
pnpm lint
pnpm check
pnpm test
pnpm coverage
pnpm build
pnpm start --hostname 127.0.0.1 --port 3801
```

In a second terminal (use disposable output dirs to avoid overwriting published evidence):

```powershell
$env:BASE_URL = 'http://127.0.0.1:3801'
$env:SCREENSHOT_DIR = '.cache/qa-current'
$env:DIRECTOR_DIR = '.cache/qa-director'
node scripts/swipes.mjs
node scripts/continuity.mjs
node scripts/phones.mjs
node scripts/director-qa.mjs
node scripts/verify.mjs
node scripts/verify-studio.mjs
node scripts/verify-music.mjs
node scripts/verify-music.mjs firefox
node scripts/profile.mjs
node scripts/soak.mjs
node --import tsx scripts/score6.mjs
```

---

## 10. Historical Release Timeline (Archived Context)

| Phase / Commit | Summary | Archived Evidence |
| --- | --- | --- |
| Phase 1 (`1102c54`–`a93a694`) | Root Next.js app, public GraphQL lookup, caching, 6-slide story, landing poster & card. | `docs/*.png` |
| Phase 2 (`d2b7676`, `e400397`, `1ee48a4`) | 18-scene mobile redesign, 18 personalities & mascots, 37 badges, roasts, `/compare`, Export Studio. | `PHASE_2.md`, `FINAL_QA_REPORT.md`, `docs/qa/` |
| Phase 3 (`db920e8`) | Personalized intro, daily commit history, Web Audio SFX & music, sealed pack reveal, 2-sided cards, `gw:v3`, first verified Vercel prod release. | `docs/phase3/REPORT.md` |
| Phase 4 (`b577f86`, `e59912c`) | Director's Cut: 6 acts, 19-scene order (`lib/chapters.ts`), Favourite Child scoring & ceremony, 6 audio chapters, 5 physical card editions, `gw:v4`. | `PHASE_4.md`, `docs/phase4/REPORT.md` |
| Phase 5 (`7c21c47`, `136510b`) | PWA installability, vertical Reels playback, 18 Canvas transitions, persistent 7-channel audio clock. **Currently live on `main` / production.** | `PHASE_5.md`, `docs/phase5/` |
| Phase 6 (`5879be6`, `e4fb1cb`) | Encore (in progress on `codex/phase-6-encore`): restored horizontal playback, staged transition state machine, neighbor prep, 19 scene arrangements. | `PHASE_6.md`, `PHASE_6_ACCEPTANCE_AUDIT.md`, `docs/phase6/` |
