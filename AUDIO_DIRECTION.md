# Phase 5 audio direction

## Diagnosis

The original scene effect coupled visual replay to delayed teardown. The player additionally reset its offset on every arrangement boundary, including entry to and exit from the album, and on returning to the introduction. The short crossfade left that reset audible. Even same-chapter swipes triggered scene effects. The export mixer also indexed each chapter relative to its own beginning.

## Live transport

The shared browser mixer lives outside the keyed article. Sound is opt-in. Only the story lifecycle owns teardown. The first enabled recap prepares a single 24 kHz, 48-beat multichannel buffer with seven simultaneous arrangements using a common key, deterministic progression and tempo. A virtual clock runs during preparation or without audio. The source joins the elapsed position when preparation finishes. The bank uses about 24 MB for the demo and releases on story exit. Rendering yields between bars. Slow phones can have an initial preparation delay.

The channel splitter sends each synchronized mono arrangement through its own gain. A transition retargets the existing gains within 160 ms, favouring the next beat. A 320 ms time constant reaches 95% after roughly one second. Cancellation supersedes obsolete automation. The musical cursor continues through mute, ducking, chapter changes and visual replay. Each four-bar phrase changes the progression or rhythmic accents. After 42 idle seconds or 20 in the finale, a filtered, quieter arrangement takes over.

The opening hook returns over a fuller rhythm in the finale. Other arrangements cover productivity, breakbeat, reflection, orchestral awards and personalized identity. Scene-specific effects, trophy fanfare and the pack dip are separate from the transport. The album Replay action reprises the hook on the next beat. Only the full restart command restarts the transport inside a story.

Pause and hidden tabs cancel transient voices and suspend the shared audio context. Resume retains the buffer and sample position. Persisted page restores keep the context. If browser resumption fails, use Sound to opt in again. Physical-device lock, calls, background restrictions and speaker balance still require device testing.

## Export and validation

The WAV is the complete identity arrangement. Video renders sequentially to bound memory, taking the sample at the absolute timeline position in each arrangement and crossfading over up to 1.25 seconds. The offline test compares forward and reverse windows directly with their matching PCM positions.

For development or browser tests setting window.__GW_AUDIO_TEST__ before load, window.__gwClock() exposes musical time, beat, phase, bar, scene, section, active context state, cumulative starts, context count, queued cues and peak amplitude sampled at the music analyser before the master. It does not expose profile data. The analyser excludes sound effects. Master mute can keep the cursor moving silently. The exported movie uses a separate recording context.
