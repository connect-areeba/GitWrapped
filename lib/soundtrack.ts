export interface CuratedTrack {
  slug: string;
  file: string;
  title: string;
  artist: string;
  album: string;
  bpm: number;
  role: string;
  license: "CC0-1.0";
  sourceUrl: string;
}

const byScene: Record<number, CuratedTrack> = {
  1: {
    slug: "01-hello-world",
    file: "/audio/01-hello-world.mp3",
    title: "Venus",
    artist: "HoliznaCC0",
    album: "Interstellar Pop Songs",
    bpm: 120,
    role: "Bright electronic pop",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/interstellar-pop-songs/venus-2/",
  },
  2: {
    slug: "02-big-number",
    file: "/audio/02-big-number.mp3",
    title: "Happy Dance",
    artist: "HoliznaCC0",
    album: "Power Pop",
    bpm: 126,
    role: "Energetic dance",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/power-pop/happy-dance-2/",
  },
  3: {
    slug: "03-push-it",
    file: "/audio/03-push-it.mp3",
    title: "Make Funk",
    artist: "HoliznaCC0",
    album: "BASSIC",
    bpm: 118,
    role: "Future funk",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/bassic/make-funk/",
  },
  4: {
    slug: "04-coding-dna",
    file: "/audio/04-coding-dna.mp3",
    title: "Funky Pop",
    artist: "HoliznaCC0",
    album: "Power Pop",
    bpm: 122,
    role: "Nu-disco",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/power-pop/funky-pop/",
  },
  5: {
    slug: "15-favourite-child",
    file: "/audio/15-favourite-child.mp3",
    title: "Transformations 1",
    artist: "HoliznaCC0",
    album: "Transformations",
    bpm: 122,
    role: "Cinematic electronic",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/transformations/transformations-1/",
  },
  6: {
    slug: "05-main-character",
    file: "/audio/05-main-character.mp3",
    title: "Bouncing",
    artist: "HoliznaCC0",
    album: "Power Pop",
    bpm: 126,
    role: "Piano house",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/power-pop/bouncing/",
  },
  7: {
    slug: "06-the-grind",
    file: "/audio/06-the-grind.mp3",
    title: "50 Over the Speed Limit",
    artist: "HoliznaCC0",
    album: "Power Pop",
    bpm: 132,
    role: "Upbeat electronic dance",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/power-pop/50-over-the-speed-limit/",
  },
  8: {
    slug: "07-touch-grass",
    file: "/audio/07-touch-grass.mp3",
    title: "Roof Tops",
    artist: "HoliznaCC0",
    album: "Summer Air Lo-Fi",
    bpm: 98,
    role: "Tropical pop",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/summer-air-lo-fi/roof-tops/",
  },
  9: {
    slug: "08-after-hours",
    file: "/audio/08-after-hours.mp3",
    title: "City in the Rearview",
    artist: "HoliznaCC0",
    album: "We Drove All Night",
    bpm: 108,
    role: "Neon synthwave",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/we-drove-all-night/city-in-the-rearview/",
  },
  10: {
    slug: "09-weekday-warrior",
    file: "/audio/09-weekday-warrior.mp3",
    title: "Mars",
    artist: "HoliznaCC0",
    album: "Interstellar Pop Songs",
    bpm: 128,
    role: "Festival house",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/interstellar-pop-songs/mars-4/",
  },
  11: {
    slug: "10-the-architect",
    file: "/audio/10-the-architect.mp3",
    title: "Make Money",
    artist: "HoliznaCC0",
    album: "BASSIC",
    bpm: 120,
    role: "Future funk",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/bassic/make-money/",
  },
  12: {
    slug: "11-team-player",
    file: "/audio/11-team-player.mp3",
    title: "Earth",
    artist: "HoliznaCC0",
    album: "Interstellar Pop Songs",
    bpm: 118,
    role: "Feel-good pop",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/interstellar-pop-songs/earth/",
  },
  13: {
    slug: "12-star-power",
    file: "/audio/12-star-power.mp3",
    title: "Morning Light",
    artist: "HoliznaCC0",
    album: "We Drove All Night",
    bpm: 104,
    role: "Dreamy electronic",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/we-drove-all-night/morning-light/",
  },
  14: {
    slug: "13-famous-last-words",
    file: "/audio/13-famous-last-words.mp3",
    title: "1 Jazz",
    artist: "HoliznaCC0",
    album: "Busted Guitar Jazz",
    bpm: 112,
    role: "Funky jazz",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/busted-guitar-jazz/1-jazz/",
  },
  15: {
    slug: "14-character-dev",
    file: "/audio/14-character-dev.mp3",
    title: "Jupiter",
    artist: "HoliznaCC0",
    album: "Interstellar Pop Songs",
    bpm: 124,
    role: "Progressive house",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/interstellar-pop-songs/jupiter/",
  },
  16: {
    slug: "16-achievements",
    file: "/audio/16-achievements.mp3",
    title: "Transcendental Earth People",
    artist: "HoliznaCC0",
    album: "Power Pop",
    bpm: 128,
    role: "Victory dance",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/power-pop/transcendental-earth-people/",
  },
  18: {
    slug: "19-thats-a-wrap",
    file: "/audio/19-thats-a-wrap.mp3",
    title: "Retrospect",
    artist: "HoliznaCC0",
    album: "We Drove All Night",
    bpm: 122,
    role: "Euphoric electronic finale",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/we-drove-all-night/retrospect/",
  },
};

const verdictTracks: readonly CuratedTrack[] = [
  {
    slug: "18-verdict-synth",
    file: "/audio/18-verdict-synth.mp3",
    title: "Retro Synths",
    artist: "HoliznaCC0",
    album: "Power Pop",
    bpm: 116,
    role: "Synthwave / Night / Ghost personality verdict",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/power-pop/retro-synths/",
  },
  {
    slug: "18-verdict-funk",
    file: "/audio/18-verdict-funk.mp3",
    title: "Eat",
    artist: "HoliznaCC0",
    album: "BASSIC",
    bpm: 120,
    role: "Funk / Goblin / Hustler personality verdict",
    license: "CC0-1.0",
    sourceUrl: "https://freemusicarchive.org/music/holiznacc0/bassic/eatmp3/",
  },
  {
    slug: "18-verdict-epic",
    file: "/audio/18-verdict-epic.mp3",
    title: "Pantheon",
    artist: "HoliznaCC0",
    album: "Phonk Aura Farming",
    bpm: 124,
    role: "Architect / Leader / Marathon personality verdict",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/phonk-aura-farming/pantheon/",
  },
  {
    slug: "18-verdict-dream",
    file: "/audio/18-verdict-dream.mp3",
    title: "Saturn",
    artist: "HoliznaCC0",
    album: "Interstellar Pop Songs",
    bpm: 114,
    role: "Scientist / Explorer / Zen personality verdict",
    license: "CC0-1.0",
    sourceUrl:
      "https://freemusicarchive.org/music/holiznacc0/interstellar-pop-songs/saturn-1/",
  },
];

// Maps each of the 18 developer personality indices (0..17) to its matching verdict track.
const verdictMap = [0, 1, 3, 3, 0, 2, 1, 2, 1, 2, 0, 1, 2, 3, 1, 0, 2, 3];

/**
 * Returns the curated CC0 studio track for a scene ID and personality style,
 * or null for Scene 19 ("Your year in sound") which remains personalized.
 */
export function curatedTrackFor(
  sceneId: number,
  style = 0,
): CuratedTrack | null {
  if (sceneId === 19) return null;
  if (sceneId === 17) {
    const idx = verdictMap[((style % 18) + 18) % 18] ?? 0;
    return verdictTracks[idx];
  }
  return byScene[sceneId] ?? null;
}

export const allCuratedTracks: readonly CuratedTrack[] = [
  ...Object.values(byScene),
  ...verdictTracks,
];
