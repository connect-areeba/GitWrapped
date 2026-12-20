"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Recap } from "../lib/types";
import Card from "./Card";
import Story from "./Story";

function demoData(year: number): Recap {
  return {
    username: "demo",
    year,
    commits: 1284,
    prs: 93,
    issues: 31,
    reviews: 114,
    streak: 42,
    activeDays: 231,
    months: [72, 84, 95, 80, 112, 122, 78, 138, 150, 148, 109, 96],
    language: "TypeScript",
    repo: "demo/orbit",
    hour: 2,
  };
}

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
    if (!preview) {
      setUsername(user);
      if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(user)) {
        setError(
          "Enter a GitHub username using letters, numbers or single hyphens.",
        );
        input.current?.focus();
        return;
      }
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
      setStory({ data, demo: preview });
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
        </header>
        <img className="art" src="/hero.webp" alt="" />
        <h1>
          <span>YOUR YEAR</span> <span>IN CODE.</span>
        </h1>
        <div className="lookup">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = username.trim().replace(/^@/, "");
              if (value) void open(value);
              else {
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
              <span>Public activity only. No sign-in.</span>
            )}
            <button onClick={() => open("")}>Play demo ▶</button>
          </div>
        </div>
      </section>
      <section className="samples" aria-label="Demo highlights">
        <button
          className="lime panel"
          onClick={() => open("")}
          aria-label="Play demo recap"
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
          <img src="/grid.webp" alt="" />
        </button>
        <button
          className="pink panel"
          onClick={() => open("")}
          aria-label="Play demo story"
        >
          <Bars count={2} />
          <div className="owlTitle">
            THE
            <br />
            NIGHT
            <br />
            OWL
          </div>
          <img src="/owl.webp" alt="" />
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
      <footer>
        <button onClick={() => open("")}>Play demo ↗</button>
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
