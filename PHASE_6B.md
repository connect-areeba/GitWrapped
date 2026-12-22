# Phase 6B — Adaptive Soundtrack Refinement

**Branch:** `codex/phase-6-encore`  
**Rollback checkpoint:** `331cbb8` (`docs: consolidate Phase 6 project context and acceptance criteria`)  
**Scope:** Audio engine, arrangement composition, independent musical layer transitions, extended-listening & revisit evolution, special scene musical moments, WAV/video export parity, and audio regression tests. **Zero visual, layout, CSS, navigation, transition-choreography, or GitHub/Redis changes.**

---

## 1. Baseline Measurements (`331cbb8`)

Measured on loopback production build (`127.0.0.1:3811`) and Node `v22.23.2` before any Phase 6B changes:

| Metric | Baseline Value (`331cbb8`) |
| --- | --- |
| Sample rate & channels | `24,000 Hz`, mono (`1` channel) |
| Samples / bytes per 12-bar scene (`116 BPM`) | `595,862` samples (`2.38 MB` Float32 mono) |
| First scene render latency | `288.2 ms` |
| All 19 scenes sequential render (`avg`) | `4,972.7 ms` (`261.7 ms` avg / scene) |
| Heap delta across 19 renders | `+1.73 MB` |
| Production JS chunks (`.next/static/chunks`) | `21` files, `1,574,342` bytes |
| Unit tests passing | `106` / `106` |
| Deterministic visual baseline | 19 mobile demo scenes captured in `.cache/phase6b-baseline/mobile/` |

---

## 2. Audio Architecture Evaluation & Decision

### Evaluated Approaches
1. **Naive 44.1 kHz stereo upgrade of existing `Math.sin`/`Math.exp` loop (rejected):** ~3.7× sample/channel work would push render time to `~950 ms` per scene and still leave flattened mono-style crossfades and identical 12-bar loops.
2. **Pure real-time Web Audio node-per-note scheduler (rejected):** Breaks offline WAV/`cutMusic()` sample parity, risks GC churn on mobile Safari/Chrome under rapid swiping, and conflicts with `AudioBufferSourceNode`-based continuity assertions in `scripts/continuity.mjs`.
3. **Selected Architecture — Fast Wavetable 44.1 kHz Stereo 3-Stem Engine + Phrase Evolution Scheduler:**
   - **DSP optimization:** Precomputed 2048-sample sine wavetable + multiplicative exponential envelopes (`env *= decayMul`) + constant-power stereo panning + stereo ping-pong delay & early-reflection room bus + soft saturation. Targets **44.1 kHz stereo** (`2` channels) faster than the legacy 24 kHz mono renderer (with automatic `24 kHz` stereo fallback only on low-memory devices `deviceMemory <= 3`).
   - **Independent musical layers (3 stereo stems per scene phrase):**
     - `rhythm`: Drums (layered kick, shell+bandpass snare, multi-tap clap, crisp HPF hats, rimshot/shaker) + layered bass (`subBass`, `funkBass`, `synthBass`, `uprightBass`).
     - `harmony`: Warm stereo-spread pads, orchestral strings, electric piano (`rhodes`), acoustic/tropical strums (`ukulele`), atmospheric textures.
     - `melody`: Expressive lead (`glass`, `pluck`, `reed`, `brass`, `chip`, `marimba`, `lead`) + stereo supporting counter-melody + hooks.
   - **Adaptive layer transitions (`lib/music-engine.ts`):** Single persistent `AudioContext` and monotonic beat clock; independent `rhythmBus`, `harmonyBus`, and `melodyBus` gains allow outgoing melody to clear faster (`0.55×` crossfade) while compatible rhythm/harmony stems crossfade smoothly (`0.75–1.45 s`), and Scene 10 (drop) / Scene 12 (branch merge layering) / Scene 5 (suspense → silence → celebration groove) / Scene 18 (evolving outro) modulate stems dynamically.
   - **Deterministic musical evolution & revisit variations:** Every scene defines 5 evolving 8-bar phrase variants (`0` Main → `1` Lift/Counter-Melody → `2` Breakdown/Reharmonization → `3` Peak/Fills → `4` Extended Chill), plus special `"suspense"`, `"celebration"` (Scene 5), and `"outro"` (Scene 18) variants. Staying on a scene schedules the next variation seamlessly on the bar boundary; revisiting a scene enters on the next revisit variation (`0 → 1 → 2`) at the live transport offset without resetting the clock.
   - **Bounded resources:** LRU phrase cache capped at `3` entries (aborting evicted renders), at most `2` active decks (`active` + `retiring`), zero external dependencies or network fetches.
   - **Export parity:** `lib/music.ts` keeps backwards-compatible `renderSong()` + mono `wav(Float32Array)` for existing tests while providing stereo `renderStereo()`, `wav([L, R])` (16-bit 44.1 kHz stereo WAV download on Scene 19), and stereo-aware `cutMusic()` / `cutMusicStereo()` for `lib/reel.ts` MP4/WebM exports.

---

## 3. Implementation Tasks

1. **Upgrade `lib/arrangements.ts`:**
   - Enrich all 19 scene definitions with mode (`major`, `dorian`, `minor`, `lydian`, `mixolydian`), rhythmic feel (`half`, `standard`, `double`), bass timbre, harmony timbre, drum kit style, swing, and multi-phrase variation rules.
   - Author **18 bespoke personality arrangements** for Scene 17 (`The Verdict`) rather than rotating earlier scene charts, preserving `arrangementFor(id, style)` contract compatibility.
   - Add dedicated Scene 5 (`suspense` + `celebration`) and Scene 18 (`finale` + `outro`) arrangement profiles.
2. **Upgrade `lib/music.ts`:**
   - Upgrade `rate` to `44100`, implement wavetable + multiplicative-envelope stereo DSP voices (`kick`, `snare`, `clap`, `rim`, `shaker`, `hat`, `openHat`, `subBass`, `funkBass`, `synthBass`, `uprightBass`, `rhodes`, `pad`, `strings`, `ukulele`, `marimba`, `pluck`, `glass`, `reed`, `brass`, `chip`, `lead`).
   - Implement `renderStems(d, id, options)` returning `{ rhythm, harmony, melody }` stereo pairs and `renderStereo(d, id, options)` + stereo `wav([L, R])` + `cutMusicStereo()` alongside backwards-compatible `renderSong()` and `cutMusic()`.
   - Implement deterministic 5-variant phrase evolution (`0..4`) + `suspense`/`celebration`/`outro` variants, stereo panning, stereo ping-pong delay, warm room reverb, sidechain pumping, and clipping protection (`peak < 0.96`).
3. **Upgrade `lib/music-engine.ts`:**
   - Add independent layer GainNodes (`rhythm`, `harmony`, `melody`) per deck with staggered layer crossfades.
   - Add bar-boundary variation scheduler for extended listening (advancing `0 → 1 → 2 → 3 → 4`, and `finale → outro` on Scene 18) and revisit variation tracking (`visits` map) preserving monotonic transport offset.
   - Fix Scene 5 musical ceremony stages (`suspense` on entry → drumroll → silence on `awardCue("open")` → fanfare + `celebration` groove on `awardCue("win")`).
   - Implement Scene 10 synchronized buildup-to-drop filter/layer automation and Scene 12 progressive branch-merge layer entrance.
   - Move misplaced `"scratch"` cue from Scene 8 (`Touch grass`) to Scene 14 (`Famous last words`) alongside comedic glitch accents.
   - Fix `beatClock()` energy for Scene 17 to dynamically read the active personality's arrangement energy instead of hardcoded `0.66`.
   - Keep `contexts === 1`, `starts === 1`, `layers <= 2` (active + retiring decks), `offset > 0` across all switches, and bounded LRU cache (`<= 3`).
4. **Update `app/Music.tsx` & `lib/reel.ts` (audio-only wiring, zero visual change):**
   - Wire Scene 19 WAV download to 16-bit stereo 44.1 kHz WAV (`renderStereo` + stereo `wav`).
   - Wire `lib/reel.ts` music track to `cutMusicStereo()` (`musicSourceStereo`) so exported MP4/WebM reels share the stereo Phase 6B soundtrack.
5. **Expand regression tests (`lib/music.test.ts`):**
   - Cover all 19 scenes, all 18 bespoke personality arrangements, stereo 44.1 kHz WAV headers & L/R separation, determinism, extended-listening variation distinctness (`0..4`), revisit variation, Scene 5 suspense vs. celebration distinctness, Scene 18 finale vs. outro distinctness, `scratch` cue on Scene 14 (not Scene 8), Scene 17 personality-specific `beatClock()` energy, layer transitions, clipping prevention, and abort handling.
6. **Generate `docs/phase6b/` creative review deliverables & verify visual invariance:**
   - Before/after comparison, 19 scene stereo WAVs, 114 s continuous stereo WAV, extended-listening 60 s evolution WAV, revisit variation WAV, complete Favourite Child ceremony WAV, personality samples, finale-to-outro WAV, mobile walkthrough MP4 with synchronized audio, performance benchmark JSON, and 19-scene pixel/structural visual regression report against `.cache/phase6b-baseline/`.

---

## 4. Measurable Acceptance Criteria

- [x] All 106 existing unit tests pass unmodified + 5 new Phase 6B audio regression tests pass (`111 / 111`).
- [x] `pnpm lint`, `pnpm check`, `pnpm coverage` (`84.28%` lines / `87.79%` branches / `82.04%` funcs), and `pnpm build` pass cleanly with zero regressions.
- [x] Stereo 44.1 kHz PCM rendering produces distinct non-identical L/R channels (`stereoDiff 0.08–0.18`), bounded peaks (`0.31–0.52`, strictly `< 0.96`), and bounded render latency (`296.5 ms` avg under `tsx` / `210.6 ms` warmed-up per 8-bar stereo 3-stem phrase vs `261.7 ms` baseline 24 kHz mono).
- [x] Extended listening (`variant 0 → 1 → 2 → 3 → 4`), revisit variation, Scene 5 (`suspense` → `celebration`), and Scene 18 (`finale` → `outro`) produce measurably distinct deterministic audio without resetting the transport clock.
- [x] `scripts/continuity.mjs`, `scripts/verify-music.mjs` (Edge + Firefox), `scripts/verify-studio.mjs`, `scripts/verify.mjs` (`SKIP_LIVE=1`), and `scripts/swipes.mjs` pass against the updated production build.
- [x] 19-scene visual regression check against `.cache/phase6b-baseline/mobile/` confirms **zero visual changes** (`20 / 20` identical images, `0` changed pixels).
- [x] Complete review package published in `docs/phase6b/` ([REPORT.md](docs/phase6b/REPORT.md)) and docs updated (`AUDIO_DIRECTION.md`, `PHASE_6.md`, `PROGRESS.md`, `context.md`), awaiting owner creative approval before Phase 6C.
