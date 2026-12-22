# Every commit has a story.

Your code. Your chaos. Your year.

## Visual design preservation baseline (mandatory)

The existing visual design is **owner-approved** and serves as the authoritative creative baseline for all ongoing Phase 6 refinements and future work:
- **Preserve Electric Playground & Director's Cut identity:** Violet, acid lime, hot pink, orange, blue, gold on burgundy (Favourite Child), cream, and ink; heavy condensed Anton paired with bundled Inter, Space Grotesk, Bricolage Grotesque, and Space Mono; print grain, optical lines, angular silhouettes, chrome braces, and high-contrast poster typography.
- **Do not redesign** existing scenes, layouts, landing poster, trading card editions, Favourite Child ceremony, illustrations, mascots, badges, or custom Canvas transition motifs.
- **Do not replace** bespoke visual treatments with generic component libraries, generic gradients, glassmorphism, or simplified fades.
- **Before any authorized visual tweak:** Capture baseline screenshots first, compare before/after output, and ask for explicit owner approval whenever a technical change would cause a noticeable visual difference.

## Directed 19-scene arc (canonical order in `lib/chapters.ts`)

An opening ident leads into a kinetic printing press, a chaotic sequence of personal habits, a burgundy awards ceremony, a record and mascot reveal, then a collectible finale. Use the full frame for visual storytelling. Keep handles in their original case. Names and captions must survive the narrowest screen (`320 px`). The poster and scenes must work without audio or animation.

| Play # | Stable ID | Prior baseline treatment | Approved directed composition |
| ---: | ---: | --- | --- |
| 1 | `1` | portrait halo | boot text, iris and square handoff (`Intro.tsx`) |
| 2 | `2` | duplicate pixel number | daily commit mosaic into contribution type |
| 3 | `3` | towers | mechanical wheels and conveyor |
| 4 | `4` | three labels | weighted interactive ribbons |
| 5 | `6` | monthly bars | turning calendar and typographic month |
| 6 | `7` | square grid | linked domino path and UTC dates |
| 7 | `8` | flower on lime | open sky, hills, grass and flower |
| 8 | `9` | owl and tiny dial | sampled radial UTC clock and changing light |
| 9 | `10` | weekday bars | Push Fest festival lineup with activity-weighted names |
| 10 | `11` | synthetic towers | inspectable isometric public projects |
| 11 | `12` | single branch | labelled lanes and alternate solo path |
| 12 | `13` | floating star | repository constellation and shared 3D focal star (`Star.tsx`) |
| 13 | `14` | terminal | courtroom stamp and gavel |
| 14 | `15` | two years | matched split-screen |
| 15 | `5` | folder | burgundy & gold gala: nomination, envelope and trophy (`Award.tsx`) |
| 16 | `16` | medal grid | playable sticker spread → badge collection (`Collection.tsx`) |
| 17 | `19` | waveform | vinyl sleeve, FFT bars and personal music (`Music.tsx`) |
| 18 | `17` | mascot | lit silhouette, aura, clues, traits and roast |
| 19 | `18` | pack | sealed foil pack, converging motifs, 3D card flip and closing credits (`Reveal.tsx`) |
