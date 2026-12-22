# GitWrapped project context

## Phase 6 · Encore

[Release checks](PHASE_6.md) · [Motion and timings](MOTION_SYSTEM.md) · [Music and 19 samples](AUDIO_DIRECTION.md)

Horizontal navigation supersedes Phase 5 vertical input. Preserve the persistent music clock, preparation gate and single foreground. The GitHub and Redis contracts and Hobby project remain unchanged. Physical iOS and Android playback still need testing.


## Phase 4 update

The Director’s Cut supersedes the historical Phase 3 snapshot below. Read [PHASE_4.md](PHASE_4.md) for release status, tests and rollback. See [creative direction](CREATIVE_DIRECTION.md), [motion](MOTION_SYSTEM.md), [audio](AUDIO_DIRECTION.md) and [repository scoring](REPOSITORY_SCORING.md). Playback now follows 1–4, 6–15, 5, 16, 19, 17, 18, skipping missing insights. Favourite Child is a staged project award. The cache is gw:v4. Current QA outputs are in docs/phase4.

## Historical baseline

**Handoff for the 2026 edition · Phase 3 shipped · Last verified release 21 December 2026**

GitWrapped turns a public GitHub username into a mobile-first year in code. Visitors can play a story, hear a generated soundtrack, compare two accounts and download personalized artwork without signing in. The existing application is built, tested, pushed to GitHub and publicly deployed. Continue in this repository.

## Start here

| Item | Recorded state |
| --- | --- |
| Project root | `C:\Projects\Git-Wrapped` |
| Repository | [connect-areeba/GitWrapped](https://github.com/connect-areeba/GitWrapped) |
| Branch and last shipped commit | `main` · [db920e8](https://github.com/connect-areeba/GitWrapped/commit/db920e89c7e5a3bf6c7c5f15cdf1c8a82a300499) |
| Public website | [gitwrapped-ten.vercel.app](https://gitwrapped-ten.vercel.app/) |
| Try it | [Fictional demo](https://gitwrapped-ten.vercel.app/?demo=1) · [Real recap](https://gitwrapped-ten.vercel.app/?user=connect-areeba) · [Demo comparison](https://gitwrapped-ten.vercel.app/compare?demo=1) · [Real comparison](https://gitwrapped-ten.vercel.app/compare?a=connect-areeba&b=octocat) |
| Hosting | Existing Vercel Hobby project `gitwrapped` under `areeba15`, GitHub production branch `main` |
| Last verified deployment | `dpl_3DzueBhrfAFtsukwUNpigxQdP1K7` reached READY and PROMOTED with the public alias assigned |
| Runtime and tooling | Next.js 16 App Router, React 19, TypeScript, CSS, Node 22.23, pnpm 11.25.0, Playwright, ESLint |
| Services | GitHub GraphQL for live recaps, Upstash Redis REST for bounded caching and rate limits, Vercel for hosting |

This is a release snapshot. Check `git status -sb`, `git log -1` and the actual deployment before claiming a later release is live. The initial handoff and Phase 2 documents contain older scene counts and deployment blockers. Vercel authentication was restored, and the GitHub integration published Phase 3 successfully.

## Working agreements

- Work directly in the existing root. Preserve the Git repository, remotes, branch configuration, user changes and pnpm lockfile. Do not initialize another repository or create a nested application.
- Keep `.env.local` private, ignored and intact. Never print, overwrite, delete, upload or commit it. Avoid commands that pull or rewrite local environment files. Keep credentials and raw upstream responses out of logs, test artifacts and documentation.
- Use the existing Hobby project and free services. No paid dependencies on hosted services, cron jobs or unrelated Vercel project changes. Keep expensive rendering and synthesis in the browser.
- Preserve public-only data, bounded requests, clear sample labels, accessible controls, reduced motion, silent defaults and a clearly labelled fictional demo. Never invent missing real statistics.
- Prioritize mobile usability and the supplied visual direction. Inspect rendered screenshots, compare against the reference, refine and check again. Test real public accounts as well as deterministic fixtures.
- Read [AGENTS.md](AGENTS.md) first, including the installed Next.js documentation guidance. Maintain [PLAN.md](PLAN.md), [PROGRESS.md](PROGRESS.md), [DATA.md](DATA.md) and this handoff as the project evolves. Use independent parallel work where authorized and useful. Keep one shared data contract.
- For authorized release milestones, run validation before pushing. **A push to main can deploy immediately.** Check the remote SHA and Vercel promotion separately. Never report a release as live based only on a local build.

## How the project evolved

| Git commit | Work delivered |
| --- | --- |
| `1102c54` | Environment template, secret protection and generated-file ignores. |
| `85e5f97` | Root Next.js app, initial release plan and recap contract. |
| `f8ab649` | Public GitHub lookup, cache, fictional demo, six-slide story, sharing and downloadable cards. |
| `a93a694` | Responsive poster refinements, browser evidence, cache behavior and busy-account pagination fixes. |
| `d2b7676` | Phase 2 public data expansion, identity scoring, 18 original mascots, achievements and roast selection. |
| `e400397` | 18-scene mobile playback, comparison, generative artwork, themed export studio and browser tests. |
| `1ee48a4` | Mobile motion, audio fallback, browser export QA and Phase 2 release. |
| `db920e8` | Phase 3 intro, daily activity, sound design, music, collectible reveal, personalized comparison and two-sided exports. |

The original four tasks in PLAN.md were the initial delivery sequence. Later work was called Phase 2 and Phase 3. No subsequent product phase has been specified.

## Design and user journeys

The supplied reference was `GitWrapped_ Your Year in Code.png`. Its Electric Playground direction combines violet, acid lime, hot pink, orange, cream and black, condensed Anton headlines, Inter body text, grain, chrome braces, an orange asterisk, orbital lines, bold statistics and retro illustrations. The desktop poster uses three preview columns. Mobile stacks the headline, artwork, sound invitation and lookup, with the sample card in its own section. Keep the landing card independently downloadable.

### Story and introduction

- Enter a GitHub username, open `/?user=<login>`, or select the labelled demo at `/?demo=1`. The fictional pair uses Nova Reyes and Kai Park. Demo playback needs no GitHub or Redis lookup.
- The intro fades in a personalized background, blinks a terminal cursor, scales in a circular avatar with a holographic rim, types a greeting, slides in the canonical handle, then reveals floating symbols and contribution particles. Music starts only after opt-in. A missing or failed avatar falls back to the personalized mascot.
- Use the public display name when suitable. If it is missing or repeats the login, greet the user by their login once. Preserve GitHub capitalization. Reserve large display type for major statistics. The handle scales with available space, wraps when needed and supports 39 characters. Target maximums are 32, 40, 48, 56 and 72 px from small phones through desktop.
- Tap the sides, swipe, use arrows or Next, or use Home and End. Timed playback advances every 8.5 seconds. Hold to pause. The menu offers replay, restart, scene selection, reduced motion, sound mixing, comparison and roast controls. Pause playback while a panel is open or the page is hidden.
- The demo has **19 scenes**. Real recaps omit unsupported insights. The IDs are stable and differ from the display order. Iterate the actual slide array and use its index for numbering and navigation.

| Playback order | Stable scene IDs | Content |
| --- | --- | --- |
| 1–5 | 1–5 | Hello world, combined contributions, public commits, language distribution, leading repository |
| 6–10 | 6–10 | Peak month, longest streak, days without visible commits, sampled UTC hour, busiest weekday |
| 11–15 | 11–15 | Created repositories, PRs/reviews/issues, current stars, sampled headline theme, previous-year comparison |
| 16 | 16 | Earned achievements and badge gallery |
| 17 | **19** | Your year in sound |
| 18 | **17** | Personality verdict, traits, personal aura and roast |
| 19 | **18** | Sealed pack, flip, replay, save, share and compare |

### Personalization, audio and sharing

- The identity system scores public activity against 18 personalities. Each includes a mascot, phrase, ability, weakness and explanation. Roast choices are Wholesome, Sarcastic, Savage and Disabled. Treat personality and titles as playful interpretations.
- Deterministic design uses the login, year, public activity, languages, personality and achievements. The seed drives palettes, collectible serials, titles, decorative details and activity art. Mascot accessories respond to behavior. Blink and idle motion should respect reduced motion.
- Seven calendar styles are skyline, orbit, waveform, contours, constellation, pixels and rings. The same underlying activity drives cards, auras, wallpapers and album art.
- Audio starts disabled. The landing invitation and story controls offer effects, background music and master volume. The Web Audio engine supplies 30 synthesized cues, cancels obsolete sounds and handles visibility changes. Music uses monthly commits, frequency, language mix, streaks, personality and activity variation. The album scene includes a generated title, visualizer, explanation, play/pause, replay and WAV download.
- The final pack opens on tap or swipe. Users can skip, replay and flip the predetermined card. The front highlights identity, mascot, avatar and statistics. The back includes more metrics, achievements, roast, languages, fingerprint, musical identity and optional QR. There are no purchases or randomized rewards.
- Export privacy can hide the avatar, display name, roast, repository names and QR. Public handles can still identify a profile. Shared links reload data as the cache expires. Saved files preserve the rendered snapshot.
- Studio offers Electric Playground, Chrome Edition, Retro Terminal, Pixel Arcade and Holographic Edition. PNG options include a 1152×1800 card, 2304×1800 two-sided sheet, 1080×1920 story, 1080×1350 portrait, 1080×1080 square, 1200×630 landscape and 1440×3200 or 1920×1080 wallpapers.
- Video exports run locally with MediaRecorder. The short edit lasts about 18 seconds. Full mode includes every applicable scene. Use 720p by default or 1080p on capable devices. Synth effects and generated music are optional. Browser support determines MP4 or WebM. Keep the tab visible during recording.
- Comparison accepts two public accounts or the demo pair. It supports personalized graphics, downloadable PNG and a copyable URL. Other sharing routes include native sharing where supported, clipboard and manual fallbacks, X, LinkedIn and a README badge. A share link uses the current browser origin, so test the permanent domain directly.

## Source map

| Files | Responsibilities |
| --- | --- |
| [app/page.tsx](app/page.tsx), [Home](app/Home.tsx), [Card](app/Card.tsx), [globals.css](app/globals.css), `public/` | Landing poster, form validation, demo routing, deep links, assets and sample download |
| [Recap route](app/api/recap/route.ts), [server-github](lib/server-github.ts), [types](lib/types.ts), [demo](lib/demo.ts) | Input, limits, caching, GraphQL, aggregation, shared Recap contract and fixtures |
| [Scenes](lib/scenes.ts), [Story](app/Story.tsx), [Intro](app/Intro.tsx), [Art](app/Art.tsx), [Star](app/Star.tsx) | Conditional scene list, navigation, timing, captions, SVG and Three.js effects |
| [Identity](lib/identity.ts), [illustrations](lib/illustrations.ts), [Collection](app/Collection.tsx), [design](lib/design.ts), [aura](lib/aura.ts) | Personalities, achievements, mascots, accessories, titles, fingerprints and artwork |
| [Sound](app/Sound.tsx), [Music](app/Music.tsx), [music-engine](lib/music-engine.ts), [score](lib/score.ts), [music](lib/music.ts) | Mixer, audio lifecycle, effects, deterministic composition, synthesis and WAV |
| [Reveal](app/Reveal.tsx), [Studio](app/Studio.tsx), [print](lib/print.ts), [reel](lib/reel.ts), [lines](lib/lines.ts) | Pack interaction, privacy, canvas, QR, image layouts, text fitting and video |
| [Compare](app/compare/Compare.tsx), [comparison logic](lib/compare.ts) | Comparison form, metrics, graphics, public links and export |
| `lib/*.test.ts`, `scripts/`, `docs/phase3/` | Unit tests, browser scenarios, screenshots, memory samples and performance results |

## Infrastructure and public data rules

The original setup verified GitHub repository authentication, REST and GraphQL access, public contribution retrieval and Upstash read/write/expiration/deletion. The app uses server-side GraphQL for live statistics. Vercel CLI was reauthenticated. The existing project is linked to the correct repository. Keep the seven settings below. Their values are intentionally excluded.

| Environment name | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Sensitive server-only API credential |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Sensitive server-only Redis connection settings |
| `NEXT_PUBLIC_SITE_URL` | Public production origin, https://gitwrapped-ten.vercel.app |
| `WRAPPED_YEAR` | Reporting edition configured before building |
| `CACHE_TTL_SECONDS` | Fresh cache duration |
| `MAX_GITHUB_REQUESTS_PER_RECAP` | Shared upstream request budget |

### Metric definitions

- `GET /api/recap?username=<login>` validates a GitHub handle. Normalize cache keys to lowercase and display the canonical login returned by GitHub. Profile strings are untrusted input. Only use approved GitHub avatar URLs.
- Report from January 1 UTC through the current instant or the end of the selected year. Compare equivalent elapsed periods, mapping February 29 to February 28 when necessary.
- Public contributions equal public commit credits plus PR, issue and review contributions. Exclude private and restricted activity. GitHub's general profile calendar can include additional activity.
- Daily, monthly and weekday counts, active days, breaks and streaks all use the same UTC public commit credits. Include zero days in the daily array. Avoid assuming an inactive account has a preferred language, repository or hour.
- Language weights reflect each repository's current primary language weighted by public commits. Stars are current totals on public owned repositories across all years. Created repositories are counted within the reporting period.
- A peak hour uses up to 100 author-filtered default-branch commits from the leading repository. Headline themes use safe categories. Never return or cache raw messages. Preserve partial, stale and sample indicators. Missing values must remain distinguishable from zero.
- See [DATA.md](DATA.md) for exact semantics, pagination, failures and exposure limits.

### Resource budget and caching

- Upstash free tier recorded for this project is 500,000 commands/month, 250 MB storage and 10 GB monthly bandwidth, with eviction enabled in Virginia. Monitor actual usage. Application rate limits cannot guarantee a monthly ceiling.
- Typical profiles take one or two GitHub requests. The total limit is the lower of the configured budget and 15, including retries and pagination. The GitHub time budget is 23 seconds. Allow a bounded retry on transient failures. Cap GraphQL payloads at 1.5 MB.
- Annual activity requests cover up to 100 repository groups per category. When needed, recover data with up to four quarterly queries, two at a time. Scan at most four owned-repository pages of 100. Omit unsupported totals or mark incomplete results partial.
- Versioned cache keys use `gw:v3:<year>:<lowercase-login>`. Keep entries within 16 KiB. A process retains up to 256 entries, coalesces duplicate work and limits new concurrent lookups to six.
- A warm process hit uses zero Redis commands, a Redis hit uses one and a cold success normally uses four. The default fresh TTL is six hours, capped at 24 hours. Missing users expire within five minutes and partial results within ten. A matching positive result can be served stale for up to one additional hour on upstream failure.
- Cold requests are limited to eight per minute per hashed client identifier, with a local fallback and tighter controls during Redis failures. Never send raw client IPs to Redis. Refresh is demand-driven.

## Run and verify

Use PowerShell from the existing project root. Install only when needed. Run the development and production servers in separate terminal sessions when testing both.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

```powershell
pnpm lint
pnpm check
pnpm test
pnpm coverage
pnpm build
pnpm start --hostname 127.0.0.1 --port 3501
```

Set the target explicitly for browser checks. The default is loopback port 3000. Use disposable output directories to avoid replacing historical evidence.

```powershell
$env:BASE_URL = 'http://127.0.0.1:3501'
$env:SCREENSHOT_DIR = '.cache/qa-current'
node scripts/verify.mjs
node scripts/intro.mjs
node scripts/badges.mjs
node scripts/verify-studio.mjs
node scripts/verify-music.mjs
node scripts/profile.mjs
node scripts/soak.mjs
```

- Playwright uses installed Edge by default. For the general suite set `BROWSER` to `webkit` or `firefox`. Set `SKIP_LIVE=1` for demo-only verification or `NO_SHOTS=1` to suppress general captures. Clear overrides before final live checks.
- Use `node scripts/verify-music.mjs firefox` for Firefox audio. Set `FULL_REEL=1` for the studio's HD test. Use `node scripts/mascots.mjs` against the development server only. The production gallery deliberately returns 404.
- `node scripts/compare.cjs` checks comparison and writes directly to `docs/phase3/`. Run it separately when ready to refresh those images.
- `node scripts/phase3-cards.mjs` tests 20 fixtures, two-sided downloads, QR decoding and privacy. It writes directly to `docs/phase3/`. Review changes to tracked screenshots after any test that writes files.
- On deployment, inspect the existing Vercel project and production branch. Confirm the expected Git SHA, READY state, promotion and alias. Open a fresh signed-out session on the permanent URL. Test real and demo profiles, comparison, exports and QR destinations. Check the share targets without publishing external posts.

## Verification record

These results describe the shipped Phase 3 build. Statistics and deployment state can change after the recorded checks.

| Area | Observed result |
| --- | --- |
| Quality gates | Lint, TypeScript, production build and all 84 tests passed. Coverage was 77.86% lines, 86.39% branches and 80.11% functions for configured modules. |
| Browser behavior | Edge, Firefox and Windows WebKit traversed all 19 demo scenes. Checked touch, hold, rotation, keyboard, replay, reduced motion and missing GPU support. |
| Intro sizing | Four username fixtures across 320, 375, 390, 430, 768, 844 and 1440 px passed 28 checks. Fixtures covered short, mixed-case, medium and maximum-length handles. |
| Cards | All 20 synthetic QR payloads decoded. Checked repeated personalities, an empty account, replay, swipe, flip, privacy and front/back/both downloads. Five themes and six additional image formats passed. |
| Audio and video | Edge and Firefox decoded non-silent WAV audio. Edge played a 720p short export and a 53.17-second full 1080×1920 reel. Production audio checks decoded a 34.29-second WAV and 17.92 seconds of MP4 audio. |
| Replay | 60 traversals held at 562–563 DOM nodes after collection. Heap ended near 7.75 MB versus 7.72 MB at pass 40. A separate 20-traversal profile covered playback and fallback behavior. |
| Production access | Signed-out browser received HTTP 200. The public avatar and display name loaded. Demo, real comparison, PNG downloads, clipboard, README, X, LinkedIn and QR targets used the production domain. No social posts were sent. |
| Real data sample | At verification, connect-areeba had 267 public commits, 268 combined contributions, 49 active days and a five-day streak. Daily and monthly totals agreed. No partial or stale flag was present. |

### Lighthouse 13.9.1 on the local production homepage

| Profile | Performance | Accessibility | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 97 | 100 | 100 | 2.43 s | 0.013 | 134 ms |
| Desktop | 100 | 100 | 100 | 0.62 s | 0.015 | 53 ms |

These are laboratory samples. They do not establish field performance, accessibility compliance or behavior on physical devices.

### Evidence and historical references

- [Phase 3 report](docs/phase3/REPORT.md) · [Lighthouse data](docs/phase3/lighthouse.json) · [60 replays](docs/phase3/replay.json) · [Additional profiling](docs/phase3/profile.json)
- [Mobile before](docs/phase3/before-390.png) · [Mobile after](docs/phase3/after-390.png) · [39-character handle](docs/phase3/after-long-320.png) · [Desktop before](docs/phase3/before-1440.png) · [Desktop after](docs/phase3/after-1440.png)
- [Music](docs/phase3/scene-19.png) · [Pack](docs/phase3/pack.png) · [Front](docs/phase3/front.png) · [Back](docs/phase3/back.png) · [20-card contact sheet](docs/phase3/contact-sheet.png) · [Comparison](docs/phase3/comparison-poster.png)
- The initial screenshots are directly under `docs/`. Phase 2 evidence lives in `docs/qa/`, [PHASE_2.md](PHASE_2.md) and [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md). [README.md](README.md) still contains older scene counts.
- Local-only deployment records on the original workstation are `.cache/live/PRODUCTION_VERIFICATION.md`, `.cache/live/PHASE3.md` and `.cache/live/real-intro.png`. The ignored cache does not travel with a clone.

## Lessons and remaining checks

- The old intro uppercased and oversized handles. Keep the new responsive name treatment across scenes, comparison, cards and exports. Mocked before/after captures use the mascot fallback. The live account loaded its GitHub avatar.
- Past regressions included modal stacking, tap interception, keyboard focus loss during lazy scene loads, clipping on short landscape screens and zero-size WebGL. Preserve keyboard handling outside lazy scene boundaries and wait for ready states before measuring a scene.
- One accelerated canvas redraw differed at pixel level. Software 2D canvas passed byte comparison. Deterministic inputs and SVGs have separate tests. Different browser rasterizers can still produce different pixels.
- Windows WebKit exposed no Web Audio and passed the disabled state. Test real iPhone Safari and Android Chrome, including audio interruptions, silent mode, device rotation, safe areas, small keyboards, in-app browsers and native file sharing. Browser emulation cannot settle those questions.
- Monitor real-user Web Vitals, GitHub quota and Upstash usage. The replay sample is bounded and cannot rule out long-term leaks.
- For the next edition, change the year before building and replace the baked-in 2026 hero sticker. Recheck fixtures, date boundaries, exported artwork, links and production configuration.
- No active deployment blocker remained at the last check. Confirm the next requested feature before starting a new product phase.

## Phase 5 handoff
Read PHASE_5.md for vertical playback, home-screen installation, QA measurements and rollback. See app/useVertical.ts for input, app/Story.tsx for navigation ownership, lib/music-engine.ts for persistent audio and lib/transitions.ts for the shared live and video painter. Production follows main in the existing Vercel project.
