# Music direction · Encore

## Current implementation (`codex/phase-6-encore`)

One opt-in `AudioContext` (`lib/music-engine.ts`) carries a continuous beat clock across the entire story, kept mounted above the keyed scene `<article>`. User tempo is deterministic within **112–132 BPM** (`lib/score.ts`, based on personality style + seed); the demo plays at **116 BPM**. On scene changes, the next arrangement starts at the current transport offset (`lastOffset = (when - origin) % clip.duration`), including on reverse navigation and revisits, so playback never resets to bar 0. Changes within 90 ms of a beat wait for that beat; otherwise they start immediately without ever delaying visual transitions. Crossfades last `1.65` or `2.7` beats (capped at `1.45 s`, landing within `0.75–1.45 s`). At most two music sources (`source` + `retiring`) play concurrently, and up to four rendered `AudioBuffer` clips are retained in an LRU cache. Master, Music, and Effects gains have separate sliders plus mute toggles (`app/Sound.tsx`).

The 19 arrangements (`lib/arrangements.ts`, `lib/music.ts`) are rendered deterministically at **24 kHz mono PCM** as 12-bar (`48`-beat, ~`24.8 s` at 116 BPM) loops with generated voices (`glass`, `pluck`, `reed`, `keys`, `chip`, `marimba`, `brass`, `pad`, `bass`, `kick`, `snare`, `hat`, `lead`), 3/4-beat delay, 41 ms room reflection, beat-pumping envelope, `tanh` saturation, and a master `DynamicsCompressor` limiter (`-12 dB`, `8:1`). Forty-four synthesized SFX presets (`effects` in `lib/music-engine.ts`) plus dynamic `victory()` and `awardCue()` arpeggios trigger scene accents with automatic music ducking. Opening the Favourite Child envelope ducks the music to silence (`1.08 s`); the winner reveal triggers the trophy accent, brassy arpeggio, and trailing shimmer. After 42 s of inactivity (20 s on Scene 18), music attenuates to `0.32×` gain with a `1200 Hz` lowpass filter. Offline video exports (`lib/reel.ts`) use `cutMusic()` in `lib/music.ts` to stitch the same per-scene arrangements and phase offsets.

[114-second music-only render](docs/phase6/continuous.wav) · [Arrangement parameters and levels](docs/phase6/arrangements.json)

| Play # · Scene | Stable ID | Arrangement | Voice | Sample |
| --- | ---: | --- | --- | --- |
| 1 · Hello world | `1` | Daybreak · soft synth pop | `glass` | [WAV](docs/phase6/samples/01-hello-world.wav) |
| 2 · The big number | `2` | Lift · bright electro pop | `pluck` | [WAV](docs/phase6/samples/02-the-big-number.wav) |
| 3 · Push it | `3` | Keybed · pocket funk | `reed` | [WAV](docs/phase6/samples/03-push-it.wav) |
| 4 · Your coding DNA | `4` | Prism · disco keys | `keys` | [WAV](docs/phase6/samples/04-your-coding-dna.wav) |
| 5 · Main character month | `6` | High tide · piano house | `keys` | [WAV](docs/phase6/samples/05-main-character-month.wav) |
| 6 · The grind | `7` | Extra life · arcade breaks | `chip` | [WAV](docs/phase6/samples/06-the-grind.wav) |
| 7 · Touch grass | `8` | Out of office · island strings | `marimba` | [WAV](docs/phase6/samples/07-touch-grass.wav) |
| 8 · After hours | `9` | Neon mile · synthwave | `pad` | [WAV](docs/phase6/samples/08-after-hours.wav) |
| 9 · Weekday warrior | `10` | Headliner · festival house | `brass` | [WAV](docs/phase6/samples/09-weekday-warrior.wav) |
| 10 · The architect | `11` | Skyline · future funk | `reed` | [WAV](docs/phase6/samples/10-the-architect.wav) |
| 11 · Team player | `12` | Duet · interlocking mallets | `glass` | [WAV](docs/phase6/samples/11-team-player.wav) |
| 12 · Star power | `13` | Orbit · dream pop | `pad` | [WAV](docs/phase6/samples/12-star-power.wav) |
| 13 · Famous last words | `14` | Objection · broken swing | `keys` | [WAV](docs/phase6/samples/13-famous-last-words.wav) |
| 14 · Character development | `15` | Ascension · progressive house | `pluck` | [WAV](docs/phase6/samples/14-character-development.wav) |
| 15 · The favourite child | `5` | Gold room · orchestral dance | `brass` | [WAV](docs/phase6/samples/15-the-favourite-child.wav) |
| 16 · Achievement unlocked | `16` | Level clear · arcade funk | `chip` | [WAV](docs/phase6/samples/16-achievement-unlocked.wav) |
| 17 · Your year in sound | `19` | Personal record · month melody | `glass` / `lead` | [WAV](docs/phase6/samples/17-your-year-in-sound.wav) |
| 18 · The verdict | `17` | Alter ego · signature variation | dynamic* (`pad` in demo) | [WAV](docs/phase6/samples/18-the-verdict.wav) |
| 19 · That’s a wrap | `18` | Daybreak redux · closing anthem | `brass` | [WAV](docs/phase6/samples/19-that-s-a-wrap.wav) |

*\*In `lib/arrangements.ts`, `charts[17]` has a base voice of `reed`, and `arrangementFor(17, style)` dynamically assigns 18 personality-specific timbres and rotated chord/motif variants (producing `pad` for the demo's Night Owl personality).*

## Known limitations & unverified areas (audited)

- **24 kHz mono rendering & shared scale/tempo:** All 19 scenes for a given user render in 1-channel 24 kHz mono (12 kHz Nyquist ceiling) in the same key, natural minor scale, and fixed BPM; per-instrument stereo placement is absent (only a static `±0.042` pan on the whole mono track).
- **Fixed 12-bar loops without evolution or stem layers:** Long holds expose repeating 12-bar phrases (mitigated only by idle volume/lowpass attenuation). Revisits reuse the cached buffer with no alternate entry variation, and crossfades blend flattened buffers rather than independent instrument stems.
- **Scene-specific gaps & bugs:**
  - `lib/music-engine.ts` triggers `"scratch"` on Scene `8` (`Touch grass`) instead of Scene `14` (`Famous last words`).
  - `beatClock()` hardcodes Scene `17` energy to `0.66` instead of reflecting the active personality's `arrangementFor(17, style)` energy.
  - Scene `5` has no distinct orchestral string timbre or separate post-reveal celebration groove; Scene `10` has no musical buildup-to-drop; Scene `12` does not progressively layer instruments with branch merges; Scene `18` has no evolving outro.
- **Verification limits:** Windows WebKit lacks `AudioContext` (disabled fallback verified). Subjective musical quality and real smartphone speaker, headphone, and Bluetooth audio clarity/latency have not been verified by the owner on physical hardware.

## Proposed refinements — Phase 6B (pending owner approval)

*Not yet implemented.* Proposed Phase 6B work (see [PHASE_6_ACCEPTANCE_AUDIT.md](PHASE_6_ACCEPTANCE_AUDIT.md)) targets higher-fidelity stereo synthesis/processing, extended-hold and revisit phrase variation, fixing the Scene 14 `scratch` cue and Scene 17 `beatClock()` energy, enriching Scene 5/10/14/18 musical arcs, and owner listening review on real devices.
