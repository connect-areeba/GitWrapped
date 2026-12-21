# GitWrapped phase 3 verification

Production domain [gitwrapped-ten.vercel.app](https://gitwrapped-ten.vercel.app/) · [Demo](https://gitwrapped-ten.vercel.app/?demo=1) · [Compare](https://gitwrapped-ten.vercel.app/compare?demo=1)

## Local production build

- pnpm lint, check, test, coverage and build passed. 84 tests passed. Coverage measured 77.86% of lines, 86.39% of branches and 80.11% of functions across the configured modules.
- Edge, Firefox and Windows WebKit traversed all 19 demo scenes. Tested taps, holds, keyboard navigation, replay and rotation. WebKit exposed no Web Audio and passed the disabled fallback. Edge and Firefox decoded a non-silent WAV. Edge decoded personalized MP4 music, a 720p short video and a 53.17-second 1080×1920 full reel with a sound track.
- Checked 28 synthetic intro layouts across widths of 320, 375, 390, 430, 768, 844 and 1440. See [before](before-390.png), [after](after-390.png), [39 characters](after-long-320.png), [desktop before](before-1440.png) and [desktop after](after-1440.png). The fixture has no avatar, so the mascot appears.
- [20 cards](contact-sheet.png) include an empty profile and repeated personalities. All 20 back QR codes decoded to the expected local profile links. Front, back, both and QR-hidden downloads passed. One accelerated canvas redraw differed at pixel level. The automated byte comparison uses software 2D canvas to control rasterization. Seeds and SVGs have separate deterministic tests.
- Verified five card themes, six additional output sizes, sharing fallbacks, badges, all 18 mascot illustrations, real GitHub profiles and comparison exports. The mascot gallery is development-only.
- [60 replays](replay.json) reached 562–563 DOM nodes after collection. Heap usage rose during warm-up and ended at 7.75 MB, up from 7.72 MB at pass 40. This bounded run cannot rule out longer-term leaks. [Additional checks](profile.json) cover 20 more traversals, autoplay, WebGL and fallback.
- [Lighthouse 13.9.1](lighthouse.json) measured the loopback production homepage. Mobile performance 97, LCP 2.43 s, CLS 0.013, TBT 134 ms. Desktop performance 100, LCP 0.62 s, CLS 0.015, TBT 53 ms. Accessibility and SEO scored 100 on both. These are lab samples. Physical iOS and Android devices, native share recipients and field performance remain unverified.

## Reproduction

Set BASE_URL to the test server and SCREENSHOT_DIR to a disposable output directory. Use node scripts/verify.mjs with BROWSER set to chromium, webkit or firefox. Use intro.mjs, phase3-cards.mjs, verify-studio.mjs, verify-music.mjs, compare.cjs, badges.mjs, profile.mjs and soak.mjs for the specialized checks. Use a development server for mascots.mjs. The card script writes directly to docs/phase3. The fixture QR codes use the test server origin. Never add environment files to a report.
