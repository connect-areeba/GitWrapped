"use client";
import { useEffect, useRef, useState } from "react";
import type { Recap } from "../lib/types";
import { score, trackTitle, signature } from "../lib/score";
import { fingerprint } from "../lib/design";
import { musicStereo, wav } from "../lib/music";
import { listen, levels } from "../lib/music-engine";
import { useAudio } from "./Sound";

export default function Music({
  data,
  paused,
  onShare,
  reduced,
}: {
  data: Recap;
  paused: boolean;
  onShare?: () => void;
  reduced?: boolean;
}) {
  const { available, playing } = useAudio();
  const bars = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState(""),
    [failed, fail] = useState(false);
  const summary = score(data);
  useEffect(() => {
    let file = "",
      cancelled = false;
    musicStereo(data)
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
      reduced ||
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
  }, [playing, paused, reduced]);
  return (
    <div className="musicScene">
      <div className="pressing" aria-hidden>
        <div className="disc" data-spin={playing && !paused && !reduced}>
          <b>GW</b>
        </div>
        <div className="album">
          <div dangerouslySetInnerHTML={{ __html: fingerprint(data) }} />
          <span>STEREO ✦ GW / {data.year}</span>
          <strong>{signature(data)}</strong>
          <i />{" "}
        </div>
      </div>
      <div className="musicCopy">
        <small>V / Your year in sound</small>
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
            ? "Monthly commits trace the melody. Active days set the beat."
            : "A quiet public year leaves a sparse, spacious melody."}{" "}
          {data.language && "Repo languages colour the synth."}
        </p>
        <div className="musicBtns">
          {available && (
            <>
              <button aria-pressed={playing} onClick={() => listen(!playing)}>
                {playing ? "Pause track" : "Play track"}
              </button>
              <button
                title="Replay your hook on the next beat"
                onClick={() => listen(true, true)}
              >
                Replay
              </button>
            </>
          )}
          {onShare && (
            <button onClick={onShare} aria-label="Share album artwork">
              Artwork
            </button>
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
