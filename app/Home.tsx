"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Recap } from "../lib/types";
import Install from "./Install";
import Card from "./Card";
import dynamic from "next/dynamic";
import Sound, { play, cue, autoActivate } from "./Sound";
import { demoData } from "../lib/demo";
import { recordEvent } from "../lib/metrics-client";
const Story = dynamic(() => import("./Story"), {
  loading: () => (
    <div className="boot" role="status">
      Booting GitWrapped…
    </div>
  ),
});
export default function Home({ year }: { year: number }) {
  const [username, setUsername] = useState("");
  const [story, setStory] = useState<{ data: Recap; demo: boolean } | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const demo = useMemo(() => demoData(year), [year]);

  async function open(user: string | null, push = true) {
    request.current?.abort();
    const controller = (request.current = new AbortController());
    setError("");
    setLoading(false);
    setStory(null);
    if (user === null) return;
    const preview = user === "";
    if (push) autoActivate();
    if (!preview) {
      setUsername(user);
      if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(user)) {
        setError(
          "Enter a GitHub username using letters, numbers or single hyphens.",
        );
        input.current?.focus();
        return;
      }
      cue("submit");
      cue("processing");
      setLoading(true);
    }
    try {
      let data = demo;
      if (!preview) {
        const response = await fetch(
          "/api/recap?username=" + encodeURIComponent(user),
          { signal: controller.signal },
        );
        const result = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) {
          setError(result.error || "Could not load this account.");
          return;
        }
        data = result;
      }
      if (controller.signal.aborted) return;
      if (push)
        history.pushState(
          { wrapped: true },
          "",
          preview ? "?demo=1" : "?user=" + encodeURIComponent(data.username),
        );
      cue("ready");
      setStory({ data, demo: preview });
      recordEvent(
        preview ? "demo_started" : "recap_started",
        preview ? "demo:" + year : "personal:" + data.year,
      );
      window.scrollTo(0, 0);
    } catch {
      if (!controller.signal.aborted)
        setError("Connection interrupted. Please try again.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      void open(
        params.get("demo") === "1" ? "" : params.get("user") || null,
        false,
      );
    }
    restore();
    addEventListener("popstate", restore);
    return () => {
      request.current?.abort();
      removeEventListener("popstate", restore);
    };
  }, []);
  if (story)
    return (
      <Story
        {...story}
        onClose={() => {
          if (history.state?.wrapped) history.back();
          else {
            history.replaceState(null, "", location.pathname);
            setStory(null);
          }
        }}
      />
    );
  return (
    <main className="poster">
      <section className="hero">
        <header>
          <strong>
            <i aria-hidden="true" />
            GitWrapped
          </strong>
          <b>{year} EDITION</b>
          <Sound />
        </header>
        <div
          className="art"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.transform =
              "perspective(800px) rotateY(" +
              ((e.clientX - box.left) / box.width - 0.5) * 24 +
              "deg) rotateX(" +
              (0.5 - (e.clientY - box.top) / box.height) * 20 +
              "deg)";
          }}
          onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
        >
          <picture>
            <source
              media="(max-width:700px)"
              srcSet="/hero-small.webp 1x, /hero-medium.webp 2x"
            />
            <img fetchPriority="high" src="/hero.webp" alt="" />
          </picture>
          <span aria-hidden="true">✦</span>
        </div>
        <h1>
          <span>YOUR YEAR</span> <span>IN CODE.</span>
        </h1>
        <div className="lookup" aria-busy={loading}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = username.trim().replace(/^@/, "");
              if (value) {
                input.current?.blur();
                void open(value);
              } else {
                setError("Enter a GitHub username.");
                input.current?.focus();
              }
            }}
          >
            <input
              ref={input}
              name="username"
              aria-invalid={!!error}
              aria-label="GitHub username"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="none"
              value={username}
              onChange={(e) => {
                play();
                setUsername(e.target.value);
                setError("");
              }}
              placeholder="Enter GitHub username"
              readOnly={loading}
            />
            <button disabled={loading}>
              {loading ? "Wrapping…" : "Wrap me ↗"}
            </button>
          </form>
          <div className="hint">
            {error ? (
              <p role="alert">{error}</p>
            ) : (
              <span role="status">
                {loading
                  ? "Fetching public GitHub activity…"
                  : "Public activity only. No sign-in."}
              </span>
            )}
            <button onClick={() => open("")}>Play demo ▶</button>
          </div>
        </div>
      </section>
      <aside className="cutStrip">
        <b>THE DIRECTOR’S CUT</b>
        <span>Every commit has a story.</span>
        <strong>Your code. Your chaos. Your year.</strong>
      </aside>
      <section className="samples" aria-label="Demo highlights">
        <button
          className="lime panel"
          onClick={() => open("")}
          title="Play demo"
        >
          <Bars count={1} />
          <div className="count">
            1<span>,</span>284
          </div>
          <div className="commits">COMMITS</div>
          <p>
            Your keyboard
            <br />
            wants a union.
          </p>
          <img loading="lazy" fetchPriority="low" src="/grid.webp" alt="" />
        </button>
        <button
          className="pink panel"
          onClick={() => open("")}
          title="Play demo"
        >
          <Bars count={2} />
          <div className="owlTitle">
            THE
            <br />
            NIGHT
            <br />
            OWL
          </div>
          <img loading="lazy" fetchPriority="low" src="/owl.webp" alt="" />
          <p>
            2 AM was
            <br />
            your prime time.
          </p>
        </button>
        <div className="paper panel">
          <Bars count={4} />
          <Card data={demo} demo />
        </div>
      </section>
      <Install />
      <footer>
        <a href="/compare">Compare ↗</a>
        <button onClick={() => open("")}>Try demo ↗</button>
        <a href="https://github.com/connect-areeba/GitWrapped">GitHub ↗</a>
      </footer>
    </main>
  );
}

function Bars({ count }: { count: number }) {
  return (
    <div className="bars" aria-hidden="true">
      {[1, 2, 3, 4].map((i) => (
        <i key={i} style={{ background: i <= count ? "#090909" : "#fff6e1" }} />
      ))}
    </div>
  );
}
