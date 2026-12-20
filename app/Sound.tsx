"use client";
import { useState, useEffect } from "react";
let ctx: AudioContext | undefined,
  enabled = false;
export function play(id = 0) {
  const engine = ctx;
  if (!enabled || !engine || document.hidden) return;
  const notes =
    id === 1
      ? [770, 750, 890, 1240]
      : id === 16
        ? [440, 554, 659, 880]
        : id === 17
          ? [130, 261, 392, 523, 784]
          : id === 18
            ? [523, 784, 1046]
            : id
              ? [220, 440]
              : [880];
  notes.forEach((freq, i) => {
    const oscillator = engine.createOscillator(),
      gain = engine.createGain(),
      t = engine.currentTime + i * 0.087;
    oscillator.type = id < 2 ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(freq, t);
    oscillator.frequency.exponentialRampToValueAtTime(
      freq * (id ? 1.1 : 0.3),
      t + 0.06,
    );
    gain.gain.setValueAtTime(0.045, t);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + (id > 15 ? 0.63 : id < 2 ? 0.05 : 0.24),
    );
    oscillator.connect(gain).connect(engine.destination);
    oscillator.start(t);
    oscillator.stop(t + 0.7);
  });
  if (id) {
    const hum = engine.createOscillator(),
      v = engine.createGain();
    hum.frequency.value = 82.41;
    v.gain.setValueAtTime(0.008, engine.currentTime);
    v.gain.linearRampToValueAtTime(0, engine.currentTime + 3);
    hum.connect(v).connect(engine.destination);
    hum.start();
    hum.stop(engine.currentTime + 3);
  }
}
export default function Sound() {
  const [on, set] = useState(enabled);
  const [available, support] = useState(true);
  useEffect(() => {
    support(typeof AudioContext === "function");
    function change() {
      if (ctx && enabled)
        void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
    }
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  return (
    <button
      className="sound"
      type="button"
      disabled={!available}
      aria-label={available ? "Sound" : "Sound unavailable"}
      title={available ? "Sound" : "Sound unavailable in this browser"}
      aria-pressed={on}
      onClick={() => {
        try {
          ctx ??= new AudioContext();
          enabled = !enabled;
          set(enabled);
          void (enabled ? ctx.resume() : ctx.suspend()).catch(() => {
            enabled = false;
            set(false);
            support(false);
          });
          play();
        } catch {
          enabled = false;
          set(false);
          support(false);
        }
      }}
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
