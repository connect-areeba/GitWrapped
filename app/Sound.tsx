"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  snapshot,
  server,
  subscribe,
  cue,
  configure,
  checkAudio,
  visibility,
  releaseAudio,
  setMutedPref,
} from "../lib/music-engine";
export {
  restartAudio,
  prepareMusic,
  beatClock,
  play,
  cue,
  awardCue,
  pauseScene,
  stopScene,
  victory,
  autoActivate,
} from "../lib/music-engine";
import "./music.css";

export const useAudio = () => useSyncExternalStore(subscribe, snapshot, server);
function toggle() {
  const { on, fx, music } = snapshot();
  const next = !on;
  setMutedPref(!next);
  configure({ on: next, ...(!fx && !music ? { fx: true, music: true } : {}) });
  if (next) cue("up");
}
export function Mix() {
  const { on, music, fx, volume, available, fxLevel, musicLevel } = useAudio();
  return (
    <fieldset className="trackMix" disabled={!available}>
      <legend>Audio mixer</legend>
      <label>
        <input type="checkbox" checked={on} onChange={toggle} />
        Sound
      </label>
      <label>
        <input
          type="checkbox"
          checked={fx}
          onChange={(e) => {
            configure({ fx: e.target.checked });
            cue("ready");
          }}
        />
        Sound effects
      </label>
      <label>
        <input
          type="checkbox"
          checked={music}
          onChange={(e) => configure({ music: e.target.checked })}
        />
        Background music
      </label>
      <label>
        Master volume {Math.round(volume * 100)}%
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(volume * 100)}
          onChange={(e) => configure({ volume: +e.target.value / 100 })}
        />
      </label>
      <label>
        Music level {Math.round(musicLevel * 100)}%{" "}
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(musicLevel * 100)}
          onChange={(e) => configure({ musicLevel: +e.target.value / 100 })}
        />
      </label>
      <label>
        Effects level {Math.round(fxLevel * 100)}%{" "}
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(fxLevel * 100)}
          onChange={(e) => configure({ fxLevel: +e.target.value / 100 })}
        />
      </label>
    </fieldset>
  );
}
export function SoundInvite() {
  const { on, available } = useAudio(),
    ref = useRef<HTMLDialogElement>(null);
  if (!available)
    return (
      <small className="sound-invite">Audio unavailable in this browser</small>
    );
  return (
    <div className="sound-invite">
      <button type="button" onClick={toggle} aria-pressed={on}>
        {on ? "Sound on · Mute" : "Turn sound on for the full experience"}
      </button>
      <button type="button" onClick={() => ref.current?.showModal()}>
        Mix
      </button>
      <dialog ref={ref} aria-label="Audio settings">
        <Mix />
        <button type="button" onClick={() => ref.current?.close()}>
          Done
        </button>
      </dialog>
    </div>
  );
}
export default function Sound() {
  const { on, available } = useAudio();
  useEffect(() => {
    checkAudio();
    const hide = (e: PageTransitionEvent) =>
      e.persisted ? visibility(true) : releaseAudio();
    const refresh = () => visibility();
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", refresh);
    const button = (e: Event) =>
      e.target instanceof Element ? e.target.closest("button,a") : null;
    function press(e: Event) {
      if (button(e)) cue("down");
    }
    function up(e: Event) {
      const el = button(e);
      if (!el) return;
      if (el.matches("a[download]")) {
        cue("shutter");
        cue("download");
      } else if (el.closest(".medals")) cue("collect");
      else cue("up");
    }
    document.addEventListener("visibilitychange", refresh);
    document.addEventListener("pointerdown", press, true);
    document.addEventListener("click", up, true);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
      document.removeEventListener("pointerdown", press, true);
      document.removeEventListener("click", up, true);
    };
  }, []);
  return (
    <button
      className="sound"
      type="button"
      disabled={!available}
      aria-label={available ? "Sound" : "Sound unavailable"}
      title={available ? "Sound" : "Sound unavailable in this browser"}
      aria-pressed={on}
      onClick={toggle}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
        <path fill="currentColor" d="M2 9h4l6-5v16l-6-5H2z" />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          d={on ? "M15 8q4 4 0 8M18 5q7 7 0 14" : "M15 9l7 7m0-7-7 7"}
        />
      </svg>
    </button>
  );
}
