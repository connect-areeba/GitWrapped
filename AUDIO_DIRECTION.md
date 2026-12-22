# Music direction · Encore (Phase 6B)

## Current implementation (`codex/phase-6-encore`, Phase 6B)

One opt-in `AudioContext` (`lib/music-engine.ts`) carries a continuous beat clock across the entire story, kept mounted above the keyed scene `<article>`. User tempo is deterministic within **112–132 BPM** (`lib/score.ts`, based on personality style + seed); the demo plays at **116 BPM**. On scene changes, the next arrangement starts at the current transport offset (`lastOffset`), including on reverse navigation and revisits, so playback never resets to bar 0. Changes within 90 ms of a beat wait for that beat; otherwise they start immediately without ever delaying visual transitions. Crossfades last `1.65`, `2.0`, or `2.7` beats (capped at `1.45 s`, landing within `0.75–1.45 s`). Master, Music, and Effects gains have separate sliders plus mute toggles (`app/Sound.tsx`).

### Stereo 44.1 kHz 3-stem architecture (`lib/arrangements.ts`, `lib/music.ts`)
- **Output format:** **44.1 kHz stereo (`2` channels)** using a fast precomputed sine-wavetable + multiplicative-envelope synthesizer (automatic `24 kHz` stereo fallback only on low-memory devices with `deviceMemory <= 3`).
- **Three independent stereo stems per scene phrase:**
  - `rhythm`: Layered genre-tuned drums (`pop`, `funk`, `house`, `arcade`, `tropical`, `synthwave`, `jazz`, `orchestral` — punchy kick, shell+bandpass snare, stereo multi-tap handclaps, high-passed metallic hats/shakers, rimshot) + layered bass (`sub`, `funk`, `synth`, `upright`).
  - `harmony`: Wide stereo pads, orchestral strings, warm Rhodes electric piano, house keys, and plucked tropical ukulele chords.
  - `melody`: Expressive lead (`glass`, `pluck`, `reed`, `keys`, `chip`, `marimba`, `brass`, `pad`, `lead`) + stereo supporting counter-melody + turnaround signature quotes.
- **Per-instrument stereo & bus FX:** Constant-power stereo panning across instruments, stereo ping-pong delay (`0.75` beat L / `0.5` beat R), diffused early-reflection room reverb, smooth sidechain-style pumping on harmony/melody, soft-knee bus saturation, and a master `DynamicsCompressor` limiter (`-10 dB`, `8:1`).
- **Independent layer transitions:** On scene changes, outgoing `melody` clears faster (`0.55×` crossfade) to prevent melodic clash while compatible `rhythm` and `harmony` stems crossfade over the full duration. At most `2` decks (`activeDeck` + `retiringDeck`) and `3` cached stem phrases exist in memory at once.
- **Modes & feels:** Arrangements span `major`, `dorian`, `minor`, `lydian`, and `mixolydian` modes (harmonically anchored to `root` / relative major `root + 3`) plus `half`, `standard`, and `double` rhythmic feels.

### Extended-listening evolution & revisit variations
- **5 evolving deterministic phrase variants (`0..4`)** per scene: `0` Main Groove → `1` Lift & Counter-Melody → `2` Breakdown & Reharmonization (`altChords`) → `3` Peak & Turnaround Fills → `4` Extended Chill Variation. A bar-boundary scheduler transitions seamlessly across variants during extended stays (`8`-bar live phrases).
- **Revisit variations:** Revisiting a scene enters on the next revisit variation (`0 → 1 → 2`, cycling) at the live transport offset without resetting the soundtrack.

### Special musical moments
- **Scene 5 (`The favourite child`):** Enters on `awardSuspense` (half-time orchestral `strings`, deep timpani pulse, accelerating drumroll) → envelope tear suspends music (`1.08 s`) → `awardCue("win")` fires the stereo brass fanfare + trophy chime + shimmer and crossfades into the post-reveal `celebration` orchestral dance groove.
- **Scene 10 (`Weekday warrior`):** Enters with a rising lowpass filter sweep (`1400 → 3200 Hz`) and held-back melody, briefly dips at `790 ms`, then opens full spectrum (`11 kHz`) + full melody + `impact` drop at `1150 ms`.
- **Scene 12 (`Team player`):** Progressively layers `rhythm` → `harmony` (`250 ms`) → stereo interlocking `glass` (L) / `marimba` (R) duet (`650–1150 ms`) synced with the Git branch merge animation and `merge` SFX.
- **Scene 14 (`Famous last words`):** Heavy jazz swing (`0.10`), walking `upright` bass, Rhodes stabs, comedic stop-time beat pauses on bars 3 and 7, plus `scratch`, `stamp`, `glitch`, and `gavel` cues (`scratch` removed from Scene 8, which now uses `birds`).
- **Scene 19 (`Your year in sound`):** Plays the user's personalized stereo 44.1 kHz composition solo on the persistent transport and downloads as a 16-bit stereo 44.1 kHz WAV (`musicStereo`).
- **Scene 17 (`The verdict`):** 18 bespoke personality arrangements (`personalitySpecs[0..17]`, no recycled rotations from earlier scenes), with `beatClock().energy` dynamically reading `sceneEnergy(17, style)`.
- **Scene 18 (`That’s a wrap`):** `Daybreak redux` quotes Scene 1's opening melody in full stereo brass + strings + piano, then automatically transitions into `finaleOutro` (shedding heavy percussion into floating strings, pad, and soft glass echoes) for users who linger on the closing card.
- **Offline export parity:** `lib/reel.ts` uses `cutMusicStereo()` so MP4/WebM exports carry the 44.1 kHz stereo multi-arrangement soundtrack.

### Phase 6B stereo review artifacts (`docs/phase6b/`)
[Phase 6B review report](docs/phase6b/REPORT.md) · [Arrangement parameters](docs/phase6b/arrangements.json) · [Performance comparison](docs/phase6b/performance.json) · [Continuity trace](docs/phase6b/continuity.json)  
*(Full-resolution stereo WAVs and `walkthrough.mp4` are generated locally in `docs/phase6b/` via `node --import tsx scripts/score6b.mjs` and `scripts/encore-film.mjs` + `scripts/encore-review.mjs`; large binaries are gitignored.)*

| Play # · Scene | Stable ID | Arrangement | Mode / Feel | Voices (Lead / Harmony / Bass) |
| --- | ---: | --- | --- | --- |
| 1 · Hello world | `1` | Daybreak · bright synth-pop | major / std | `glass` + `pluck` / `pad` / `sub` |
| 2 · The big number | `2` | Lift · punchy electro-pop | minor / std | `pluck` + `glass` / `pad` / `synth` |
| 3 · Push it | `3` | Keybed · syncopated pocket funk | dorian / std | `reed` + `keys` / `rhodes` / `funk` |
| 4 · Your coding DNA | `4` | Prism · colourful disco groove | dorian / std | `keys` + `brass` / `rhodes` / `funk` |
| 5 · Main character month | `6` | High tide · upbeat piano house | dorian / std | `keys` + `pluck` / `keys` / `synth` |
| 6 · The grind | `7` | Extra life · energetic arcade breaks | minor / double | `chip` + `pluck` / `pad` / `synth` |
| 7 · Touch grass | `8` | Out of office · tropical island contrast | major / std | `marimba` + `glass` / `ukulele` / `upright` |
| 8 · After hours | `9` | Neon mile · modern synthwave | minor / half | `pad` + `pluck` / `pad` / `synth` |
| 9 · Weekday warrior | `10` | Headliner · festival dance drop | minor / std | `brass` + `pluck` / `pad` / `synth` |
| 10 · The architect | `11` | Skyline · glossy future funk | dorian / std | `reed` + `keys` / `rhodes` / `funk` |
| 11 · Team player | `12` | Duet · interlocking branch layers | mixolydian / std | `glass` + `marimba` / `rhodes` / `sub` |
| 12 · Star power | `13` | Orbit · shimmering dream pop | lydian / half | `pad` + `glass` / `strings` / `sub` |
| 13 · Famous last words | `14` | Objection · comedic jazz & glitch | dorian / std | `keys` + `reed` / `rhodes` / `upright` |
| 14 · Character development | `15` | Ascension · progressive electronic build | minor / std | `pluck` + `brass` / `strings` / `synth` |
| 15 · The favourite child | `5` | Gold room · suspense → orchestral celebration | minor → major | `glass`→`brass` / `strings` / `sub` |
| 16 · Achievement unlocked | `16` | Level clear · arcade victory funk | major / double | `chip` + `marimba` / `keys` / `funk` |
| 17 · Your year in sound | `19` | Personal record · your year in sound | mixolydian / std | `lead` + `glass` / `rhodes` / `sub` |
| 18 · The verdict | `17` | 18 bespoke personality themes (`personalitySpecs`) | per-persona | per-persona (demo: *Midnight Signal*) |
| 19 · That’s a wrap | `18` | Daybreak redux · finale → evolving sunset outro | major / std→half | `brass`→`glass` / `strings` / `sub` |

## Remaining limitations (honest disclosure)
- Synthesized completely in JavaScript/Web Audio without external audio sample libraries (keeps bundle lightweight and zero-dependency, though acoustic/orchestral realism remains stylized synthesis).
- Automated checks confirm technical health (44.1 kHz stereo separation, zero clipping, monotonic transport, `layers <= 2`, non-silent WAV/MP4 decoding), **not** subjective musical taste — owner listening review of `docs/phase6b/` and physical iOS/Android speaker/headphone/Bluetooth tests remain required.
