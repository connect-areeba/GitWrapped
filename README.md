# GitWrapped

Enter a GitHub username for a mobile-first recap of public activity. No sign-in is required. A fictional [demo](http://127.0.0.1:3000/?demo=1) shows all 18 scenes. Real accounts skip unsupported insights. [Compare](http://127.0.0.1:3000/compare) two public accounts, or open [the VS demo](http://127.0.0.1:3000/compare?demo=1).

[Mobile poster](docs/qa/home-390.png) · [Desktop](docs/qa/home-1440.png) · [Personality](docs/qa/scene-17.png) · [Card studio](docs/qa/card-theme-1.png) · [Comparison](docs/qa/compare.png)

## Using the story

Tap the sides, swipe, use the arrow keys or press Next. Home and End jump to the first and last scene. The play button enables timed playback. Hold to pause. Use the scene number or menu to jump, replay, restart, change the roast setting or reduce motion. Sound starts off and remains opt-in for the page session.

Export opens the local image and video studio. Choose a scene, card or personal aura, then select the format and save. Native file sharing requires browser support and a secure origin. Link, copy and manual save options remain available. Recap links identify public accounts and load current results as cached data expires. A saved image preserves a snapshot.

The short reel runs for about 18 seconds. Keep the tab visible. MediaRecorder chooses MP4 when available, otherwise WebM. Encoding speed and compatibility depend on the browser. The phone-friendly default is 720 × 1280. Video, audio, card and poster rendering all run in the browser.

## Development

Use Node 22.23 or a compatible newer release and pnpm 11.25. The repository root is the Next.js project. Run pnpm install --frozen-lockfile and pnpm dev. The development-only mascot gallery is at /mascots. Use pnpm build followed by pnpm start for a production preview.

The existing local environment is private. For a new environment, configure the seven names in .env.example. Only NEXT_PUBLIC_SITE_URL is intended for client visibility. Share links use the current page origin. Set WRAPPED_YEAR before building. The hero artwork includes a printed 2026 sticker and needs a new edition asset when rolling over the year.

See [DATA.md](DATA.md) for contribution definitions, sample limitations, public visibility, timeouts, API ceilings, Redis command counts and retention. No scheduled jobs or paid integrations are needed.

## Verification

Run pnpm lint, pnpm test, pnpm coverage, pnpm check and pnpm build. Browser scripts use Playwright with installed Edge by default and a server at http://127.0.0.1:3000. Override BASE_URL for a different origin. The browser suite writes screenshots to docs/qa. Use an isolated checkout when regenerating evidence.

- node scripts/verify.mjs checks phone widths, input, controls, rotation, all 18 scenes and a live lookup. Set BROWSER to webkit or firefox for those installed engines. Set SKIP_LIVE=1 for demo-only runs and NO_SHOTS=1 to leave captures alone.
- node scripts/compare.cjs checks the VS demo, PNG, clipboard fallback, validation and a live comparison.
- node scripts/badges.mjs verifies badge downloads. Run node scripts/mascots.mjs against the development server.
- node scripts/verify-studio.mjs checks the seven PNG layouts, themes, unsupported sharing, cancellation and video playback. Set FULL_REEL=1 to also require HD, the long edit and audio on compatible hardware.
- node scripts/profile.mjs checks timed playback, Web Share with a test double, WebGL, keyboard replay, memory, missing GPU support and long names. Use node scripts/soak.mjs for the extended 60-replay check.

Current evidence, deployment status and limitations are in [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md).
