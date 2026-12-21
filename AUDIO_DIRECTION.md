# Sound direction

The soundtrack starts muted. A user gesture in Sound enables Web Audio. The shared live mixer in lib/music-engine.ts routes synthesized score, effects, transitions and ambient sounds through controlled gain and compression. The listener controls master, music and effects. Hidden tabs suspend audio. Scene changes cancel scheduled cues and fade obsolete playback.

## Score

lib/chapters.ts maps stable IDs to chapters. lib/score.ts derives the key, personality tempo, voice and melody from public statistics. lib/music.ts builds original PCM in bars. The album scene, WAV and identity chapter share a composition.

1. The Awakening introduces the main motif with sparse sustained tones and terminal cues.
2. The Obsession adds a syncopated groove with number impacts, page turns and mechanical movement.
3. The Chaos breaks up the groove. Touch Grass has its own quiet arrangement and bird sounds. A clock and weekday lineup bring the pulse back.
4. The Spotlight uses sustained cinematic harmony. A shortened drum roll, ducked music and ascending fanfare punctuate the envelope.
5. The Identity gives the generated composition room to play. The vinyl, clues and silhouette share a musical identity.
6. The Legacy recalls the opening motif with fuller voices and a personalized victory cue.

The score changes on navigation without waiting for a bar. The online arrangement can fade to a quieter bed during long holds. The video uses a separately rendered mix. cutMusic groups the actual included scene IDs, crossfades at chapter changes, and schedules the award dip and brass cadence within its allocated segment. The video clock follows audio time when recording with sound. Silent exports need no AudioContext.

Audit with scripts/verify-music.mjs for opt-in, control states, WAV decoding, audio presence and duration. Use SAMPLE_DIR for evidence. Physical speaker balance, system interruptions and browser-specific restrictions still require real hardware.
