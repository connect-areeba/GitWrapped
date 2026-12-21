"use client";
import { useEffect, useRef, useState } from "react";
import type { Recap } from "../lib/types";
import { score, trackTitle, signature } from "../lib/score";
import { fingerprint } from "../lib/design";
import { music, wav } from "../lib/music";
import { listen, levels } from "../lib/music-engine";
import { useAudio } from "./Sound";

export default function Music({
  data,
  paused,
}: {
  data: Recap;
  paused: boolean;
}) {
  const { available, playing } = useAudio();
  const bars = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState(""),
    [failed, fail] = useState(false);
  const summary = score(data);
  useEffect(() => {
    let file = "",
      cancelled = false;
    music(data)
      .then((pcm) => {
        if (!cancelled) {
          file = URL.createObjectURL(wav(pcm));
          setUrl(file);
        }
      })
      .catch(() => fail(true));
    return () => {
      cancelled = true;
      if (file) URL.revokeObjectURL(file);
    };
  }, [data]);
  useEffect(() => {
    if (
      !playing ||
      paused ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const a = new Uint8Array(64),
      children = Array.from(bars.current!.children) as HTMLElement[];
    let frame = 0,
      previous = 0;
    function draw(now: number) {
      if (now - previous >= 45) {
        previous = now;
        levels(a);
        children.forEach(
          (el, i) =>
            (el.style.transform =
              "scaleY(" + (0.08 + (0.92 * a[i]) / 255) + ")"),
        );
      }
      frame = requestAnimationFrame(draw);
    }
    draw(0);
    return () => {
      cancelAnimationFrame(frame);
      children.forEach((el) => el.style.removeProperty("transform"));
    };
  }, [playing, paused]);
  return (
    <div className="musicScene">
      <div className="album">
        <div dangerouslySetInnerHTML={{ __html: fingerprint(data, 2) }} />
        <span>GW / {data.year}</span>
        <strong>{signature(data)}</strong>
      </div>
      <div className="musicCopy">
        <small>Your year in sound</small>
        <h1>{trackTitle(data)}</h1>
        <b>
          {summary.genre} · {summary.tempo} BPM · {summary.voice}
        </b>
        <div ref={bars} className="musicBars" aria-hidden>
          {summary.energy.flatMap((n, i) =>
            [0, 1].map((j) => (
              <i
                key={2 * i + j}
                style={{ transform: "scaleY(" + (0.12 + 0.84 * n) + ")" }}
              />
            )),
          )}
        </div>
        <p>
          {data.commits
            ? "Monthly commits shape the melody, active days set the rhythm and streaks stretch the chords."
            : "A quiet public year leaves a sparse, spacious melody."}{" "}
          Repo languages colour the synth.
        </p>
        <div className="musicBtns">
          {available && (
            <>
              <button aria-pressed={playing} onClick={() => listen(!playing)}>
                {playing ? "Pause track" : "Play track"}
              </button>
              <button onClick={() => listen(true, true)}>Replay</button>
            </>
          )}
          {url ? (
            <a
              download={
                "GitWrapped-" + data.username + "-" + data.year + ".wav"
              }
              href={url}
            >
              WAV ↓
            </a>
          ) : (
            <span>{failed ? "Audio unavailable" : "Rendering…"}</span>
          )}
        </div>
      </div>
    </div>
  );
}
