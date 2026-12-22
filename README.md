# GitWrapped

Enter a public GitHub username for a mobile-first, 19-scene recap of your year in code — complete with deterministic personalization, a staged **Favourite Child** project award ceremony, a generated scene-specific soundtrack, a collectible two-sided trading card reveal, friend comparisons, and local PNG/WAV/video exports. No sign-in is required.

- **Local preview:** [Demo (all 19 scenes)](http://127.0.0.1:3000/?demo=1) · [Compare](http://127.0.0.1:3000/compare) · [VS Demo](http://127.0.0.1:3000/compare?demo=1)
- **Public site:** [gitwrapped-ten.vercel.app](https://gitwrapped-ten.vercel.app/) *(currently serving Phase 5 from `main` @ `136510b`; Phase 6 Encore is in progress on `codex/phase-6-encore`)*

[Phase 6 status](PHASE_6.md) · [Phase 6 audit](PHASE_6_ACCEPTANCE_AUDIT.md) · [Project context](context.md) · [Data contract](DATA.md) · [Favourite Child scoring](REPOSITORY_SCORING.md)

## Using the story (Phase 6 · Encore)

- **Navigate horizontally:** Swipe left or tap the right side to advance; swipe right or tap the left side to go back. Use `ArrowLeft`, `ArrowRight`, `Home`, `End`, `Space` (play/pause), and `Escape` (close), or use the footer buttons. Vertical scrolling and mouse wheel events do not turn scenes.
- **Playback & menu:** Hold the stage to pause temporarily. Press Play (`▶`) for timed autoplay, which begins after each scene finishes preparing and entering (and after the Favourite Child result lands). Open the menu (`•••`) to jump across any available scene, adjust audio mixer levels, set visual quality (`Low`/`Medium`/`High`), replay/restart, toggle reduced motion, or choose a roast tone (`Wholesome`, `Sarcastic`, `Savage`, `Disabled`).
- **Evidence-driven scenes:** The fictional demo (`/?demo=1`, Nova Reyes & Kai Park) displays all **19 scenes** across six acts (`1–4, 6–15, 5, 16, 19, 17, 18`). Real GitHub accounts automatically skip scenes that lack supporting public evidence.
- **Soundtrack:** Audio starts muted and remains opt-in. Enable Sound from the landing poster or story header for a continuous beat-synced **44.1 kHz stereo 3-stem** soundtrack across 19 scene arrangements (+ 18 bespoke personality themes and extended-listening/revisit variations) plus sound effects, and download your personal stereo WAV track from *Your year in sound*.
- **Installable app:** Add GitWrapped to your home screen via the landing prompt (standalone manifest and icons; requires a network connection to fetch live profiles).

## Exporting & sharing

Open **Export** to launch the on-device studio:
- **Cards:** Five themes (*Electric Playground*, *Chrome Edition*, *Retro Terminal*, *Pixel Arcade*, *Holographic Edition*) with **Front**, **Back**, or **Both** (2304 × 1800) PNG downloads and scannable QR codes.
- **Images:** Seven PNG formats — Standalone card (`1152 × 1800` / `2304 × 1800`), Story (`1080 × 1920`), Portrait (`1080 × 1350`), Square (`1080 × 1080`), Landscape (`1200 × 630`), Phone wallpaper (`1440 × 3200`), and Desktop wallpaper (`1920 × 1080`) — covering Cards, Personal Auras, Individual Scenes, and Favourite Child Award Posters.
- **Privacy controls:** Optionally hide avatar, display name, roast, repository names, QR code, award statistics, or custom GitHub repository previews before downloading.
- **Video reels:** Local browser `MediaRecorder` export at `720 × 1280` (default) or `1080 × 1920` HD (when device memory permits), short ~18 s highlight cut or full-story edit, optional synth SFX and stitched soundtrack (`24 fps` capture; MP4 preferred, WebM fallback). Keep the tab visible while recording.
- **Sharing:** Native Web Share API where supported, plus copyable recap/comparison links, captions, README badge markdown, X, LinkedIn, and manual download fallbacks. Recap URLs reload live public data as caches expire; saved files preserve the rendered snapshot.

## Development

Use Node 22+ and `pnpm@11.25.0`. The repository root is the Next.js 16 App Router project.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

- Development-only mascot gallery (all 18 original vector mascots): `http://127.0.0.1:3000/mascots` (returns `404` in production).
- Production preview: `pnpm build` followed by `pnpm start --hostname 127.0.0.1 --port 3801`.
- Environment setup: Keep `.env.local` private and untracked. Configure the seven names in `.env.example` (`GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_SITE_URL`, `WRAPPED_YEAR`, `CACHE_TTL_SECONDS`, `MAX_GITHUB_REQUESTS_PER_RECAP`). Only `NEXT_PUBLIC_SITE_URL` is client-visible. Set `WRAPPED_YEAR` before building; note that `public/hero*.webp` includes a baked-in `2026` sticker for the current edition.

See [DATA.md](DATA.md) for public contribution definitions, sample labels, GraphQL budgets, `gw:v4` Redis caching, and rate limits. No scheduled jobs or paid integrations are required.

## Verification

Run quality gates before committing:

```powershell
pnpm lint
pnpm check
pnpm test
pnpm coverage
pnpm build
```

Browser scripts use Playwright (installed Edge by default; set `BROWSER=webkit` or `BROWSER=firefox` where supported). Point `BASE_URL` at a running local production build and set `SCREENSHOT_DIR` / `DIRECTOR_DIR` to a disposable directory to preserve published evidence:

- `node scripts/swipes.mjs` — 9 mobile viewports across Chromium, WebKit, and Firefox (swipes, taps, vertical/diagonal/wheel rejection, delayed preparation).
- `node scripts/continuity.mjs` — Single `AudioContext` transport continuity, crossfades, rapid navigation, hold/visibility pause across all 19 scenes.
- `node scripts/phones.mjs` — PWA manifest, install dialog, CDP touch cancel/swipe, safe-area insets, dynamic viewport height, visual quality toggle.
- `node scripts/director-qa.mjs` — Mobile/desktop 19-scene captures, long-name/missing-preview fixtures, award envelope/reasons checks.
- `node scripts/verify.mjs` — Responsive landing/story layout, controls, rotation, all 19 scenes, and live GitHub lookup (`SKIP_LIVE=1` for demo-only; `NO_SHOTS=1` to skip captures).
- `node scripts/verify-studio.mjs` — All PNG layouts, card themes, sharing fallbacks, cancellation, and video playback (`FULL_REEL=1` for HD/full/audio).
- `node scripts/verify-music.mjs` — Opt-in mixer, WAV decoding, and music-backed MP4 export (`firefox` argument for Firefox audio).
- `node scripts/compare.cjs`, `scripts/badges.mjs`, `scripts/intro.mjs`, `scripts/phase3-cards.mjs`, `scripts/phase4-print.mjs`, `scripts/profile.mjs`, `scripts/soak.mjs`, `node --import tsx scripts/score6.mjs`.

Current Phase 6 evidence, acceptance gaps, and physical-device limitations are recorded in [PHASE_6.md](PHASE_6.md) and [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md). Historical QA evidence remains preserved in [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md) (Phase 2), [docs/phase3/REPORT.md](docs/phase3/REPORT.md), [docs/phase4/REPORT.md](docs/phase4/REPORT.md), and [PHASE_5.md](PHASE_5.md).
