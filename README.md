# GitWrapped

Enter a GitHub username for a six-slide recap of public contributions. Try [the local demo](http://127.0.0.1:3000/?demo=1) without contacting GitHub or Upstash. Share links rebuild a recap by username, so numbers can change as new activity arrives. Save card creates a 1020 × 1608 PNG in the browser.

## Local development

Use Node 22.23 or newer with pnpm 11.25. Run pnpm install --frozen-lockfile and pnpm dev in this directory. For new environments, configure the variables listed in .env.example in a private .env.local file. Keep GitHub and Upstash credentials server-side. The existing workspace already has local configuration.

Run pnpm test, pnpm check and pnpm build. With a server on port 3000, run node scripts/verify.mjs for desktop and mobile browser checks. It defaults to Microsoft Edge and writes screenshots into docs. BROWSER_CHANNEL, BASE_URL and SCREENSHOT_DIR override those defaults. Set SKIP_LIVE=1 to skip the connect-areeba lookup. The test intercepts clipboard writes.

## How the numbers work

- The API requests GitHub GraphQL contribution groups for the configured year, up to 100 repositories per category, then keeps public repositories. Large profiles may be partial. Results represent GitHub contribution credit, which can differ from raw Git history.
- Months, active days and streaks use public commit contribution dates. The leading repository has the most counted commits. Its current primary language supplies the card label.
- The persona uses the most frequent UTC hour from up to 100 authored commits on that repository's default branch. Without a sample it uses activity or streaks.
- The illustrated sticker in the supplied hero artwork is specific to 2026. Replace the art when changing editions and rebuild to update the static page.

## Resource use

The landing page is static. The demo, story navigation, sharing and downloads require no recap calls. The live endpoint uses a bounded memory cache, per-process request coalescing, Redis with expiration and shared HTTP caching. One cold success uses four Redis commands. A Redis hit costs one and a warm process hit costs zero. Unknown users are cached for up to five minutes. The cold limit is eight lookups per minute per hashed Vercel client address, with one shared bucket outside Vercel when that header is absent.

A typical profile takes two GitHub requests and busy profiles can take six, subject to MAX_GITHUB_REQUESTS_PER_RECAP. The cache reduces usage but does not enforce a monthly command or bandwidth ceiling. Monitor the Upstash dashboard against the free allowance. No scheduled jobs or background refreshes are required.

## Browser captures

[Desktop](docs/desktop.png) · [Mobile](docs/mobile.png) · [Story](docs/desktop-story.png) · [Card](docs/mobile-card.png)
