"use client";

import { useEffect, useRef, useState } from "react";
import type { Recap } from "../lib/types";
import Card from "./Card";
import "./story.css";

const titles = [
  "Commits",
  "Rhythm",
  "Collaboration",
  "Top repository",
  "Persona",
  "Your card",
];
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
const fmt = (n: number) => n.toLocaleString("en-US");

function persona({ hour, streak, commits, prs, issues, reviews }: Recap) {
  if (hour === null) {
    if (streak >= 7)
      return ["THE", "REGULAR", "A week or more of commits without a break."];
    if (commits) return ["THE", "BUILDER", "You turned ideas into code."];
    if (prs + issues + reviews)
      return ["TEAM", "PLAYER", "You kept the conversation going."];
    return [
      "UNDER",
      "COVER",
      "Your public GitHub activity is quiet this year.",
    ];
  }
  const name =
    hour < 5 || hour >= 21
      ? "THE\nNIGHT OWL"
      : hour < 12
        ? "EARLY BIRD"
        : hour < 17
          ? "DAY SHIFT"
          : "LATE SHIFT";
  return [
    ...name.split(" "),
    `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"} UTC was your prime time.`,
  ];
}

function StoryContent({
  data,
  demo,
  index,
}: {
  data: Recap;
  demo: boolean;
  index: number;
}) {
  const { commits, streak, activeDays, prs, issues, reviews, repo, language } =
    data;
  const peak = Math.max(...data.months);
  const [first, second, line] = persona(data);
  switch (index) {
    case 0:
      return (
        <>
          <div className="gw-copy">
            <h2>
              <span
                style={{
                  fontSize: `${Math.min(26, 83 / fmt(commits).length)}em`,
                }}
              >
                {fmt(commits)}
              </span>
              <span style={{ fontSize: "13em" }}>
                {commits === 1 ? "Commit" : "Commits"}
              </span>
            </h2>
            <p>
              {commits >= 1000
                ? "Your keyboard wants a union."
                : commits
                  ? "One commit at a time."
                  : "No public commits found this year."}
            </p>
          </div>
          <img alt="" src="/grid.webp" className="gw-art gw-grid" />
        </>
      );
    case 1:
      return (
        <>
          <div className="gw-copy">
            <h2>
              <span>
                {streak} {streak === 1 ? "day" : "days"}
              </span>
              in a row
            </h2>
            <p>
              Your longest streak across {fmt(activeDays)} active{" "}
              {activeDays === 1 ? "day" : "days"}.
            </p>
            <small>Based on public commit days</small>
          </div>
          <figure className="gw-art gw-graph">
            <figcaption>
              {peak
                ? `${months[data.months.indexOf(peak)]} led with ${fmt(peak)} ${peak === 1 ? "commit" : "commits"}.`
                : "Public commits by month"}
            </figcaption>
            <div>
              {data.months.map((n, i) => (
                <div
                  key={i}
                  title={`${months[i]} · ${fmt(n)}`}
                  aria-label={`${months[i]} · ${fmt(n)} commits`}
                  role="img"
                >
                  <i
                    style={{
                      height: `${Math.max(1, (90 * n) / (peak || 1))}%`,
                      background: peak && n === peak ? "#edff00" : undefined,
                    }}
                  />
                  {months[i][0]}
                </div>
              ))}
            </div>
          </figure>
        </>
      );
    case 2:
      return (
        <>
          <div className="gw-copy">
            <h2>
              Beyond
              <br />
              the
              <br />
              code.
            </h2>
            <p>How you showed up on GitHub.</p>
          </div>
          <dl className="gw-art gw-counts">
            {[
              [prs, "Pull requests"],
              [issues, "Issues opened"],
              [reviews, "PR reviews"],
            ].map(([n, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{fmt(Number(n))}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    case 3:
      return (
        <>
          <div className="gw-copy">
            <h2>
              {repo ? (
                <>
                  Top
                  <br />
                  repo.
                </>
              ) : (
                <>
                  Off the
                  <br />
                  radar.
                </>
              )}
            </h2>
            <p className="gw-repo">
              {repo || "No public repository to highlight yet."}
            </p>
            {repo && (
              <small>
                Most public commits
                {language && (
                  <>
                    {" "}
                    · Primary language <strong>{language}</strong>
                  </>
                )}
              </small>
            )}
          </div>
          <img alt="" src="/hero.webp" className="gw-art gw-braces" />
        </>
      );
    case 4:
      return (
        <>
          <div className="gw-copy">
            <h2>
              {first}
              <br />
              {second}
            </h2>
            <p>{line}</p>
            {data.hour !== null && (
              <small>Based on a sample of commits in your top repository</small>
            )}
          </div>
          {second === "OWL" && data.hour !== null ? (
            <img alt="" src="/owl.webp" className="gw-art gw-owl" />
          ) : (
            <img alt="" src="/hero.webp" className="gw-art gw-braces" />
          )}
        </>
      );
    default:
      return (
        <>
          <div className="gw-copy">
            <h2>
              That’s
              <br />a wrap.
            </h2>
            <p>
              @{data.username} · {data.year}
            </p>
          </div>
          <div className="gw-art gw-card">
            <Card data={data} demo={demo} />
          </div>
        </>
      );
  }
}

export default function Story({
  data,
  demo,
  onClose,
}: {
  data: Recap;
  demo: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [share, setShare] = useState("");
  const last = titles.length - 1;
  const move = (by: number) =>
    setIndex((i) => Math.max(0, Math.min(last, i + by)));

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    if (share !== "Copied!") return;
    const id = setTimeout(() => setShare(""), 2200);
    return () => clearTimeout(id);
  }, [share]);

  async function copy() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set(demo ? "demo" : "user", demo ? "1" : data.username);
    try {
      await navigator.clipboard.writeText(url.href);
      setShare("Copied!");
    } catch {
      setShare(url.href);
    }
  }

  return (
    <dialog
      className="gw-story"
      ref={dialog}
      onCancel={onClose}
      aria-label={`${demo ? "Demo " : ""}GitWrapped for ${data.username}`}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <header>
        <b>◀◀ GitWrapped</b>
        {demo && <strong>DEMO</strong>}
        <span>@{data.username}</span>
        <b>{data.year}</b>
        <button aria-label="Close story" onClick={onClose}>
          ×
        </button>
      </header>
      <nav aria-label="Story slides">
        {titles.map((title, i) => (
          <button
            key={title}
            aria-label={title}
            title={title}
            onClick={() => setIndex(i)}
            aria-current={i === index ? "step" : undefined}
            data-seen={i < index}
          />
        ))}
      </nav>
      <section
        className="gw-stage"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const delta = touch.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 50) move(Math.sign(delta));
          touch.current = null;
        }}
      >
        <div className="gw-poster" data-slide={index} key={index}>
          <StoryContent index={index} data={data} demo={demo} />
        </div>
      </section>
      <footer>
        <button
          disabled={!index}
          onClick={() => move(-1)}
          aria-label="Previous slide"
        >
          ←
        </button>
        <span aria-live="polite" aria-atomic>
          {index + 1} / {titles.length}
          <span className="gw-sr">{titles[index]}</span>
        </span>
        {share && share !== "Copied!" ? (
          <input
            readOnly
            aria-label="Copy this link"
            autoFocus
            onFocus={(e) => e.target.select()}
            value={share}
          />
        ) : (
          <button className="gw-share" aria-live="polite" onClick={copy}>
            {share || "Copy link"}
          </button>
        )}
        <button
          className="gw-next"
          onClick={() => (index === last ? onClose() : move(1))}
        >
          {index === last ? "Done ✓" : "Next →"}
        </button>
      </footer>
    </dialog>
  );
}
