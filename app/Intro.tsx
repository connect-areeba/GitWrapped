import { useState, type CSSProperties } from "react";
import type { Recap } from "../lib/types";
import { design, dressed, fingerprint } from "../lib/design";
import "./intro.css";

export default function Intro({ data: d }: { data: Recap }) {
  const [failed, fail] = useState(false);
  const { primary, accent, seed } = design(d);
  const name = d.displayName?.trim().split(/\s+/)[0];
  const distinct =
    name &&
    name.toLowerCase() !== d.username.toLowerCase() &&
    name.length <= 22;
  const greeting = "Hey, " + (distinct ? name : d.username) + ".";
  const activity = d.daily?.length ? d.daily : d.months;
  return (
    <div
      className="intro"
      style={
        {
          "--primary": primary,
          "--accent": accent,
          "--chars": d.username.length + (distinct ? 1 : 6),
          "--letters": greeting.length,
        } as CSSProperties
      }
    >
      <div className="boot" aria-hidden>
        <span>› locating developer…</span>
        <span>› loading memories…</span>
        <span>› compiling {d.year}… ▋</span>
      </div>
      <div className="intro-field" aria-hidden>
        {Array.from({ length: 18 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((seed + i * 37) % 100) + "%",
              top: ((seed + i * 13) % 100) + "%",
              animationDelay: (i % 6) * 0.23 + "s",
              width:
                3 +
                Math.min(
                  9,
                  activity[Math.floor((i * activity.length) / 18)] || 0,
                ) +
                "px",
            }}
          />
        ))}
      </div>
      <div className="intro-disc" aria-hidden>
        <div
          className="intro-trace"
          dangerouslySetInnerHTML={{ __html: fingerprint(d) }}
        />
        <div className="intro-ring">
          {!failed &&
          d.avatar?.startsWith("https://avatars.githubusercontent.com/") ? (
            <img
              src={d.avatar}
              referrerPolicy="no-referrer"
              alt=""
              onError={() => fail(true)}
            />
          ) : (
            <div dangerouslySetInnerHTML={{ __html: dressed(d) }} />
          )}
        </div>
        <b>{d.year}</b>
        {["{ }", "</>", "✦", "*"].map((code) => (
          <em key={code}>{code}</em>
        ))}
      </div>
      <div className="intro-copy">
        <code>HELLO, WORLD!</code>
        <h1 className={distinct ? "" : "intro-name"} dir="auto">
          {greeting}
        </h1>
        {distinct && <div className="intro-name">@{d.username}</div>}
        <p>
          {d.activeDays ? (
            <>
              You wrote code on{" "}
              <strong>
                {d.activeDays} {d.activeDays === 1 ? "day" : "days"}
              </strong>{" "}
              in {d.year}.<br />
              Remember what you built?
            </>
          ) : (
            <>
              Your {d.year} story starts here.
              <br />
              Let’s explore your public activity.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
