"use client";
import type { MetricEvent } from "./metrics";

// In-memory per-page-load deduplication (no cookies, no localStorage, no user IDs).
const recorded = new Set<string>();

/**
 * Sends a fire-and-forget anonymous product event to `/api/metrics`.
 * Never includes usernames or PII, never throws, and deduplicates within the session.
 */
export function recordEvent(event: MetricEvent, dedupeKey?: string) {
  if (typeof window === "undefined") return;
  const key = dedupeKey ? `${event}:${dedupeKey}` : "";
  if (key) {
    if (recorded.has(key)) return;
    recorded.add(key);
    if (recorded.size > 128) recorded.clear();
  }
  const payload = JSON.stringify({ event });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/metrics", blob)) return;
    }
    void fetch("/api/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* Analytics must never interrupt user experience */
  }
}
