# Phase 6D — Technical Cleanup Review Report

**Branch:** `codex/phase-6-encore`  
**Rollback checkpoint (Phase 6C baseline):** `70d5050`  
**Live local review URL:** `http://127.0.0.1:3000/?demo=1` *(HTTP 200 verified)*

---

## 1. Technical Debt Inventory & Resolution Status

### Resolved in Phase 6D
1. **Studio frame-rate copy mismatch (`app/Studio.tsx`):** Updated `"Vertical reel · target 30 fps"` to `"Vertical reel · target 24 fps"` to match `lib/reel.ts` (`captureStream(24)` and `1000 / 24 - 2`). Verified in browser ([studio-checks.json](studio-checks.json)).
2. **Studio PNG/video effect separation (`app/Studio.tsx`):** Removed video-only state dependencies (`music`, `hd`, `audio`, `long`) from the PNG generation `useEffect` and added a dedicated video-mode reset effect. Verified that toggling all 4 video checkboxes triggers **`0`** PNG `toBlob` calls while legitimate card-theme changes still regenerate PNG previews cleanly ([studio-checks.json](studio-checks.json)).
3. **Hardcoded Award poster hostname (`lib/print.ts`):** Added `siteOrigin()` and `siteHost()` helpers enforcing `http:`/`https:` scheme validation (reading `location.origin` in the browser or `NEXT_PUBLIC_SITE_URL` in SSR/Node, falling back to `"gitwrapped"`). Replaced `"gitwrapped-ten.vercel.app   /   @" + d.username` with `siteHost() + "   /   @" + d.username`. Verified locally (`127.0.0.1:3000 / @demo`, zero `gitwrapped-ten.vercel.app`) and in unit tests (`lib/exports.test.ts`).
4. **Obsolete Phase 5 code removed:** Removed unused `reverse` prop from `app/Transition.tsx` (and unused `const reverse` in `app/Story.tsx`), plus dead `arrangement` property from `lib/direction.ts` (`0` active consumers).
5. **Low-risk resource hygiene:** Released offscreen `<canvas>` backing stores on Studio unmount (`app/Studio.tsx`) and after offscreen `toDataURL()`/`toBlob()` in `app/Collection.tsx` and `app/compare/Compare.tsx`; tracked and cleared `startTimer` (`60 ms`) and `stopTimer` (`120 ms`) inside `lib/reel.ts` `finally`/`begin()`.

### Already Resolved Before Phase 6D
- Unused `/owl.webp` preload on Scene 9 (`app/preparation.ts`) — removed in Phase 6C (`4d69a36`).
- Unused `--travel` CSS property read (`app/Transition.tsx`) — removed in Phase 6C (`4d69a36`).
- `Story.tsx` `keydown` listener churn — stabilized in Phase 6C (`4d69a36`).
- Misplaced `scratch` SFX cue on Scene 8 & hardcoded Scene 17 `beatClock().energy` (`lib/music-engine.ts`) — fixed in Phase 6B (`6748a95`).

### Intentionally Preserved / Deferred
- **`arrangement()` export in `lib/chapters.ts` & `lib/score.ts`:** Retained intentionally because `lib/music.test.ts` actively imports and tests it as a backwards-compatibility export.
- **Edition rollover asset (`public/hero*.webp`):** Contains a baked-in `2026` sticker; deferred until the next annual edition rollover.
- **Physical mobile device QA & Vercel preview/production promotion:** Scoped to Phases 6E–6G.

---

## 2. Controlled Resource & Memory Study ([resources.json](resources.json))

Methodology: 3 identical 10-transition full-motion cycles (`Scene 1 → 7 → 1`, `30` transitions total) on `390 × 844` mobile Edge with explicit CDP `HeapProfiler.collectGarbage` before each sample:

| Sample Stage | DOM Nodes | JS Event Listeners | Post-GC JS Heap (MB) |
| --- | ---: | ---: | ---: |
| `initial` | `336` | `336` | `3.97` |
| `after_warmup_10` | `334` | `336` | `4.60` |
| `after_cycle2_20` | `334` | `336` | `4.66` |
| `after_cycle3_30` | `334` | `336` | `4.69` |
| **Steady-state delta (`cycle 1 → cycle 3`)** | **`0`** | **`0`** | **`+0.09 MB`** |

**Conclusion:** The Phase 6C un-GC'd soak delta (`543 → 726` nodes, `4.73 → 6.32 MB`) reflected normal initial cache warmup and pre-GC allocation rather than an unbounded DOM, listener, or heap leak.

---

## 3. Bundle & Dependency Audit ([bundle.json](bundle.json))

| Metric | Phase 6C Baseline (`70d5050`) | Phase 6D | Delta |
| --- | ---: | ---: | ---: |
| Client JS chunks (`.next/static/chunks`) | `22` | `22` | `0` |
| Raw JS size | `1,607,470 B` | `1,607,804 B` | `+334 B` (`+0.02%`) |
| Gzipped JS size | `487,406 B` | `487,522 B` | `+116 B` (`+0.02%`) |
| Server secret / server-module client leaks | `0` | `0` | Clean |

All 9 runtime dependencies in `package.json` (`next`, `react`, `react-dom`, `three`, `qrcode`, and 5 `@fontsource/*` font packages) and all devDependencies (`playwright`, `sharp`, `jsqr`, `tsx`, `eslint`, `typescript`, `@types/*`) are actively imported by the app or verification scripts; zero unused packages found and zero dependencies added or upgraded.

---

## 4. Security & Configuration Review (No Credentials Logged)

- **Server-only secrets:** `GITHUB_TOKEN`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` are referenced strictly inside `app/api/recap/route.ts`, `lib/server-github.ts`, and `lib/server-award.ts`. Static scan of all `22` client chunks confirmed `0` occurrences of server env names or server modules.
- **Input validation & error handling:** `GET /api/recap` enforces strict GitHub login regex (`^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$`), returns sanitized JSON errors with `Cache-Control: no-store`, never echoes raw upstream bodies, and disables `X-Powered-By` (`poweredByHeader: false` in `next.config.mjs`).
- **Preview allowlist & URL safety:** `lib/preview.ts` restricts images strictly to HTTPS `opengraph.githubassets.com` and `repository-images.githubusercontent.com` with `redirect: "error"`, `2 MiB` byte cap, MIME allowlist (`png`/`jpeg`/`webp`), and dimension bounds. `lib/print.ts` (`siteOrigin`/`siteHost`) rejects non-HTTP(S) schemes (e.g. `javascript:`).
- **Cache boundaries & rate limits:** `gw:v4:<year>:<lowercase-login>` capped at `16 KiB` with bounded `256`-entry process LRU, `6` max concurrent cold fetches, SHA-256 hashed IP rate-limit keys (raw IPs never stored), `8/min` Redis + `3/min` fallback limit, and `15s`/`60s` Redis circuit-breaker cooldown.
- **Ignore rules:** `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), keys/certs, `.vercel/`, `.next/`, `.cache/`, and large binary QA media.

---

## 5. Verification, Exports & Visual Regression Summary

| Check | Result | Evidence |
| --- | --- | --- |
| `pnpm lint` & `pnpm check` | **Pass** | `0` ESLint errors/warnings, `tsc --noEmit` clean |
| `pnpm test` & `pnpm coverage` | **115 / 115 pass** | `80.92%` lines (now including `lib/print.ts` via new test), `88.16%` branches, `83.03%` funcs |
| `pnpm build` | **Pass** | Clean Next.js 16.5.3 Turbopack production build |
| Visual regression ([visual-regression.json](visual-regression.json)) | **20 / 20 bit-identical** | `0` changed pixels, `0.0000%` max diff, `0` max channel delta vs `.cache/phase6d-baseline/mobile/` |
| Studio & Compare ([studio-checks.json](studio-checks.json)) | **Pass** | `target 24 fps`, dynamic host `127.0.0.1:3000`, `0` spurious PNG renders on video toggles, `/compare?demo=1` VS poster |
| Exports (`verify-studio.mjs`, `verify-music.mjs`) | **Pass** | 5 card themes, PNGs, `720×1280` `18.15 s` studio MP4, 44.1 kHz stereo WAV (`24.83 s`), stereo MP4 (`17.94 s`) |
| Full app & audio continuity (`verify.mjs`, `continuity.mjs`) | **Pass** | All 19 scenes, `0` errors, `93` stem starts, `54` monotonic clock samples, `contexts=1`, `starts=1`, `layers<=2` |
