# GitWrapped · Phase 2 release evidence

The production build was exercised on loopback in Windows. No public deployment was verified. Status reflects the evidence below. Browser emulation cannot establish physical phone performance or compatibility with every in-app browser.

## Acceptance checklist

| Item | Status | Evidence and scope |
|---|---|---|
| Mobile-first landing | IMPLEMENTED AND VERIFIED | [320 px](docs/qa/home-320.png), [390 px](docs/qa/home-390.png), [WebKit](docs/qa/webkit-home-320.png). Form visibility, 16 px input, rotation and overflow checks. |
| Desktop landing | IMPLEMENTED AND VERIFIED | [1440 px](docs/qa/home-1440.png), tablet and ultrawide layout checks. The 2026 artwork uses original mockup crops. |
| Real GitHub statistics | IMPLEMENTED AND VERIFIED | Public GraphQL checks against connect-areeba, octocat, torvalds and a missing login. [Source definitions and caps](DATA.md). |
| Redis caching and rate limits | IMPLEMENTED AND VERIFIED | Live independent-process Redis reuse and negative lookup. Automated coalescing, expiry, rate limits, stale entries, failure and eviction checks. Monthly cost remains usage-dependent. |
| 18 animated scenes | IMPLEMENTED AND VERIFIED | [First](docs/qa/scene-01.png) through [last](docs/qa/scene-18.png) with numbered captures in docs/qa. All appear in demo. Empty and partial inputs skip unsupported metrics. |
| 18 personalities | IMPLEMENTED AND VERIFIED | Deterministic weighted rules, minimums, tie order and sparse-data fallback. [Rule display](docs/qa/traits.png), lib/identity.test.ts. |
| 18 illustrated mascots | IMPLEMENTED AND VERIFIED | [Development gallery](docs/qa/mascots.png). Custom vector silhouettes in lib/illustrations.ts. |
| 30+ achievements | IMPLEMENTED AND VERIFIED | 37 rules, tested thresholds, [collection](docs/qa/badge-gallery.png), two decoded 1080 × 1080 badge downloads. Rarity is entertainment only. |
| Interactive 3D | IMPLEMENTED AND VERIFIED | [Star](docs/qa/star.png). Three.js canvas rendered at 277 × 277 in the mobile profile. Pointer rotation, fallback with WebGL disabled, disposal and reduced motion. Landing chrome is a layered, tilting illustration. |
| Local roast engine | IMPLEMENTED AND VERIFIED | 162 distinct lines, seeded selection, three tones and disabled mode. |
| Friend comparison | IMPLEMENTED AND VERIFIED | [Comparison](docs/qa/compare.png). Demo, two live accounts, duplicate rejection, shared languages, copy fallback and 1080 × 1350 VS poster. |
| Developer aura | IMPLEMENTED AND VERIFIED | [Studio](docs/qa/studio-aura.png). Seed stability and sensitivity tests plus wallpaper and social downloads. |
| Five trading card themes | IMPLEMENTED AND VERIFIED | [Electric](docs/qa/card-theme-1.png), [Chrome](docs/qa/card-theme-2.png), [Terminal](docs/qa/card-theme-3.png), [Arcade](docs/qa/card-theme-4.png), [Holographic](docs/qa/card-theme-5.png). Distinct 1152 × 1800 PNGs. |
| Sound | IMPLEMENTED AND VERIFIED | Opt-in Web Audio controls in Chromium and Firefox. Windows WebKit lacks AudioContext and showed a disabled button. No physical speaker or subjective mix test. |
| Video export | IMPLEMENTED AND VERIFIED | [Playback](docs/qa/studio-playback.png). Cancelled one render, recorded and decoded an 18.01 s 720 × 1280 MP4 in Edge, 6,828,010 bytes. The [full reel](docs/qa/hd-playback.png) decoded at 1080 × 1920 for 50.37 seconds, 37,170,440 bytes with an audio track marker. Alternate codecs and real-device playback remain unverified. |
| Social PNG formats | IMPLEMENTED AND VERIFIED | Measured 1080 × 1920, 1080 × 1350, 1080 × 1080, 1200 × 630, 1440 × 3200 and 1920 × 1080 plus standalone card. [Scene preview](docs/qa/studio-scene.png). |
| Native mobile sharing | PARTIALLY IMPLEMENTED | File payload tested with a Web Share test double. Missing clipboard and native sharing fall back to selectable text and downloads. OS share sheets, external social composers and real posting were not exercised. |
| Automated tests | IMPLEMENTED AND VERIFIED | 78 Node tests passed. Browser scripts cover live data, cache-independent demo, sharing, exports, navigation, autoplay, dialog pauses, gestures and fallback paths. |
| Mobile visual QA | IMPLEMENTED AND VERIFIED | Three browser engines, all nine target phone dimensions, additional landscape, tablet and desktop sizes. [Loading](docs/qa/loading.png), [validation](docs/qa/error.png). Emulation only. |
| Performance audit | IMPLEMENTED AND VERIFIED | Lighthouse and CDP laboratory results below. No field traffic. |
| Accessibility audit | IMPLEMENTED AND VERIFIED | Lighthouse homepage score, keyboard, focus recovery, modal controls, labels, viewport resize and reduced-motion tests. No screen-reader certification. |
| Security review | IMPLEMENTED AND VERIFIED | Inspected public filtering, request bounds, cache policy, input validation, browser bundles, SVG inputs, exports and external links. Details below. |
| Production build | IMPLEMENTED AND VERIFIED | pnpm lint, pnpm check, pnpm test, pnpm coverage and pnpm build succeeded. Production server exercised on loopback. |
| GitHub push | IMPLEMENTED AND VERIFIED | Main milestones d2b7676 and e400397 pushed to connect-areeba/GitWrapped. QA evidence follows in the release commit. |
| Production deployment | BLOCKED | The Vercel CLI rejected its saved login. No installed Vercel connector was available. No credentials were printed or changed. |
| Live website verification | BLOCKED | No authenticated deployment or confirmed public production URL. Local builds and actual upstream integrations were verified separately. |

## Laboratory measurements

Lighthouse 13.9.1, headless Edge, simulated throttling on a local production build of the homepage. These are single-run measurements, subject to variation. The landing card waits until near the viewport. Phone artwork uses a smaller responsive source. Initial mobile performance was 85. The next pass scored 94 but flagged the pending download link. It is now a disabled button until a file exists.

| Profile | Performance | Accessibility | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|
| [Mobile](docs/qa/lighthouse-mobile.json) | 94 | 100 | 100 | 2.27 s | 0.013 | 245 ms |
| [Desktop](docs/qa/lighthouse-desktop.json) | 100 | 100 | 100 | 0.62 s | 0.015 | 21 ms |

No field INP, real-world LCP or CLS measurements exist for this release. Total blocking time is a lab metric. The 60 fps goal remains device-dependent.

The [20-cycle trace](docs/qa/profile.json) used forced garbage collection after every complete traversal. DOM nodes remained at 319. JS heap grew from 6.81 MB to 7.70 MB, with most of the rise during warm-up. In a [separate 60-cycle run](docs/qa/replay.json), node count moved from 315 to 316 after the first pass and then stayed at 316. Heap use rose by about 36 KB between cycles 40 and 60. Growth slowed but had not fully stopped. These finite tests cannot establish a leak-free guarantee.

## Testing and review notes

- Node coverage across lib/*.ts and the API route, excluding tests, reached 84.52% lines, 88.15% branches and 87.25% functions. This excludes React UI. Canvas drawing and recording also have separate browser tests.
- Edge Chromium, Firefox and Playwright WebKit on Windows exercised 320 × 568, 360 × 640, 360 × 800, 375 × 667, 375 × 812, 390 × 844, 393 × 852, 412 × 915 and 430 × 932. Additional checks used 844 × 390, 768 × 1024, 1440 × 900 and 2560 × 1080. Rotation was simulated by resizing during playback. The soft keyboard was approximated by reducing viewport height. Real keyboards, notches, device audio, iOS Safari and embedded social browsers still need physical testing.
- The mockup guided the two-line headline, purple poster, chrome braces, acid and pink panels and printed card. Iterations fixed small-screen title order, headline hit testing, overflow on wide screens, modal stacking, paused blank transitions, unavailable audio and keyboard focus after closing the menu.
- Usernames are validated at the API boundary. Public repository visibility is checked before aggregation. Raw messages, private repository names and client IPs are excluded from recap payloads. Rate keys hash the address. No browser bundle contained the three private environment variable names. Git ignores .env.local and the file is untracked.
- SVG markup is generated from local illustration tables or numeric seeds. GitHub avatar loads are limited to the GitHub avatar host, with anonymous CORS for canvas. Public share links contain usernames. Current visibility can change during a cache lifetime. No paid services, cron jobs or external AI were added.
- The browser makes share URLs from its current origin. There are no hard-coded localhost origins in app sharing code. Use a deployed HTTPS origin for public sharing.

## Deployment handoff

1. Sign into the intended Vercel account. Import connect-areeba/GitWrapped from GitHub or select its existing project. Use the repository root, Next.js preset, pnpm lockfile, Node 22 and production branch main.
2. Set GITHUB_TOKEN, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, NEXT_PUBLIC_SITE_URL, WRAPPED_YEAR, CACHE_TTL_SECONDS and MAX_GITHUB_REQUESTS_PER_RECAP in the project’s Production environment. Use the existing private values directly in Vercel and set NEXT_PUBLIC_SITE_URL to the assigned HTTPS origin. Never paste secrets into chat or commit an environment file.
3. Deploy main. Alternatively, after completing vercel login in a trusted terminal, run vercel link for that configured project and vercel --prod at the repository root.
4. With BASE_URL set to the public HTTPS origin, run node scripts/verify.mjs, node scripts/compare.cjs and node scripts/verify-studio.mjs. Verify the landing page, /?demo=1, /?user=connect-areeba, /compare?demo=1, live comparison and downloads. Confirm that shared links reopen on HTTPS and /mascots returns a missing page. Test real iOS and Android share sheets and monitor Upstash usage.
