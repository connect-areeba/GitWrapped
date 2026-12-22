import type { Recap } from "../lib/types";
import type { RoastMode } from "../lib/identity";
import { prepareMusic } from "./Sound";
import { prepareTravel } from "./Transition";

export let Award: typeof import("./Award").default;
export let Reveal: typeof import("./Reveal").default;
export let Music: typeof import("./Music").default;
const images = new Map<string, Promise<void>>();
function image(src: string) {
  if (!images.has(src)) {
    if (images.size >= 5) images.delete(images.keys().next().value!);
    const el = new Image();
    el.referrerPolicy = "no-referrer";
    el.src = src;
    images.set(
      src,
      el.decode().catch(() => {
        images.delete(src);
      }),
    );
  }
  return images.get(src)!;
}
async function bounded(p: Promise<unknown>, ms: number) {
  let timer = 0;
  try {
    await Promise.race([
      p,
      new Promise((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error("Preparation deadline")),
          ms,
        );
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
export async function prepare(
  d: Recap,
  from: number,
  to: number,
  demo: boolean,
  mode: RoastMode,
  light: boolean,
) {
  const work: Promise<unknown>[] = [];
  const fonts = document.fonts;
  if (fonts)
    work.push(
      fonts.load("32px Anton"),
      fonts.load('700 18px "Space Grotesk Variable"'),
      fonts.load('700 18px "Bricolage Grotesque Variable"'),
    );
  if (!light) work.push(prepareTravel(d, from, to));
  if (
    to === 1 &&
    d.avatar?.startsWith("https://avatars.githubusercontent.com/")
  )
    work.push(image(d.avatar));
  if (to === 9) work.push(image("/owl.webp"));
  if (!light && (to === 5 || to === 13)) work.push(import("three"));
  void prepareMusic(to, d).catch(() => {});
  if (to === 5)
    await bounded(
      import("./Award").then((m) => {
        Award = m.default;
        work.push(m.prepareAward(d, demo));
      }),
      6500,
    );
  if (to === 18)
    await bounded(
      import("./Reveal").then((m) => {
        Reveal = m.default;
        work.push(m.prepareReveal(d, demo, mode));
      }),
      6500,
    );
  if (to === 19)
    await bounded(
      import("./Music").then((m) => {
        Music = m.default;
        work.push(import("../lib/music").then((mod) => mod.musicStereo(d)));
      }),
      6500,
    );
  // Optional graphics have local fallbacks. A missing required chunk leaves the active scene in place.
  await bounded(
    Promise.allSettled(work),
    to === 18 ? 4400 : to === 5 ? 3000 : 1100,
  ).catch(() => {});
}
