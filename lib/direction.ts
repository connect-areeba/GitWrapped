import type { Recap } from "./types";
import { order, chapter } from "./chapters";
export { order };
export type Shot = (typeof order)[number];
export const chapters = [
  "",
  "I / The awakening",
  "II / The obsession",
  "III / The chaos",
  "IV / The spotlight",
  "V / The identity",
  "VI / The legacy",
];
export const colors = {
  violet: "#7047ff",
  lime: "#ceff00",
  orange: "#ff541c",
  pink: "#ff48b0",
  blue: "#155bff",
  gold: "#ffd447",
  cyan: "#00e5ff",
  wine: "#30091d",
  ink: "#0b0b0f",
  paper: "#f7f5ed",
};
type Hue = keyof typeof colors;
type Cut =
  | "iris"
  | "pixels"
  | "type"
  | "page"
  | "vinyl"
  | "flip"
  | "liquid"
  | "push"
  | "spot"
  | "branch"
  | "peel"
  | "pack";
type Treatment = [Hue, Hue, Hue, Cut, string, string, string, string];
const shots: Record<Shot, Treatment> = {
  1: [
    "ink",
    "paper",
    "lime",
    "iris",
    "login",
    "portrait",
    "Every commit has a story.",
    "Your code. Your chaos. Your year.",
  ],
  2: [
    "ink",
    "lime",
    "cyan",
    "pixels",
    "contributions",
    "matrix",
    "A year, one square at a time.",
    "Little squares add up.",
  ],
  3: [
    "orange",
    "ink",
    "paper",
    "type",
    "commits",
    "press",
    "The push count is in.",
    "Cue the mechanical keyboard.",
  ],
  4: [
    "pink",
    "ink",
    "lime",
    "liquid",
    "languages",
    "ribbons",
    "Your tools, in full colour.",
    "One language took the lead.",
  ],
  6: [
    "paper",
    "ink",
    "orange",
    "flip",
    "months",
    "calendar",
    "One month stole the show.",
    "The calendar has a favourite.",
  ],
  7: [
    "violet",
    "paper",
    "lime",
    "branch",
    "streak",
    "chain",
    "The longest run.",
    "One day led to another.",
  ],
  8: [
    "cyan",
    "ink",
    "lime",
    "page",
    "elapsed",
    "meadow",
    "A brief intermission.",
    "A moment for the quiet days.",
  ],
  9: [
    "ink",
    "paper",
    "gold",
    "iris",
    "hour",
    "clock",
    "The hour that kept coming back.",
    "When the clock lined up.",
  ],
  10: [
    "blue",
    "paper",
    "lime",
    "peel",
    "weekdays",
    "festival",
    "Headlining your year…",
    "Make some noise for…",
  ],
  11: [
    "gold",
    "ink",
    "blue",
    "push",
    "created",
    "city",
    "A skyline of your own.",
    "Welcome to your build district.",
  ],
  12: [
    "ink",
    "cyan",
    "pink",
    "branch",
    "prs",
    "network",
    "Follow the branches.",
    "Where the paths crossed.",
  ],
  13: [
    "ink",
    "paper",
    "gold",
    "spot",
    "stars",
    "stars",
    "Look up for a second.",
    "Your corner of the sky.",
  ],
  14: [
    "wine",
    "paper",
    "orange",
    "page",
    "pattern",
    "court",
    "The court calls Git to the stand.",
    "Your commit log takes the stand.",
  ],
  15: [
    "blue",
    "paper",
    "pink",
    "type",
    "previous",
    "split",
    "Two years, same stretch.",
    "Roll back the tape.",
  ],
  5: [
    "wine",
    "paper",
    "gold",
    "spot",
    "award",
    "award",
    "One project steps into the light.",
    "Time to open the envelope.",
  ],
  16: [
    "lime",
    "ink",
    "pink",
    "peel",
    "commits",
    "scrapbook",
    "Your sticker collection.",
    "There’s proof. And it sticks.",
  ],
  19: [
    "ink",
    "paper",
    "pink",
    "vinyl",
    "months",
    "record",
    "The credits need a soundtrack.",
    "Put your year on the turntable.",
  ],
  17: [
    "pink",
    "ink",
    "paper",
    "spot",
    "username",
    "verdict",
    "The clues point to…",
    "Your alter ego is…",
  ],
  18: [
    "ink",
    "paper",
    "lime",
    "pack",
    "username",
    "card",
    "That was your year.",
    "Now go build the next one.",
  ],
};
export function direct(
  id: Shot,
  d: Recap,
  value: string,
  caption: string,
  previous?: number,
) {
  const [base, fg, accent, entry, evidence, poster, a, b] = shots[id];
  const seed = Array.from(d.username).reduce(
    (h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0,
    d.year + d.commits,
  );
  const setup =
    id === 7 && d.streak === 1
      ? "It starts with one day."
      : id === 12 && !d.prs && !d.issues && !d.reviews
        ? "A quiet collaboration log."
        : (seed >>> ((id * 7) % 24)) & 1
          ? a
          : b;
  const index = order.indexOf(id);
  const cut = previous && order[index - 1] !== previous ? "iris" : entry;
  return {
    chapter: chapter(id),
    evidence: evidence as keyof Recap,
    setup,
    value,
    caption,
    poster,
    base: colors[base],
    ink: colors[fg],
    accent: colors[accent],
    entry: cut,
    exit: shots[order[index + 1]]?.[3],
    duration:
      id === 5 || id === 17
        ? 12000
        : id === 19
          ? 18000
          : id === 16
            ? 9500
            : [2, 3, 6, 7, 13].includes(id)
              ? 6200
              : 8100,
    reveal: id === 2 ? 1120 : id === 10 ? 970 : id === 17 ? 1920 : 160,
    description: [setup, value, caption].join(" "),
    reduce: "still",
    arrangement: chapter(id),
  };
}
export type Direction = ReturnType<typeof direct>;
