export const METRIC_EVENTS = [
  "demo_started",
  "recap_started",
  "recap_completed",
  "card_downloaded",
  "video_exported",
  "share_initiated",
  "comparison_started",
] as const;

export type MetricEvent = (typeof METRIC_EVENTS)[number];

export const STATS_KEY = "gw:stats";

const EVENT_FIELDS: Record<MetricEvent, readonly string[]> = {
  demo_started: ["demo_sessions"],
  recap_started: ["recaps_personal"],
  recap_completed: ["recaps_completed"],
  card_downloaded: ["exports_card", "exports_total"],
  video_exported: ["exports_video", "exports_total"],
  share_initiated: ["shares_initiated"],
  comparison_started: ["comparisons_started"],
};

export function isMetricEvent(value: unknown): value is MetricEvent {
  return (
    typeof value === "string" &&
    (METRIC_EVENTS as readonly string[]).includes(value)
  );
}

export function fieldsForEvent(event: MetricEvent): readonly string[] {
  return EVENT_FIELDS[event];
}

let metricsCooldown = 0;

export function resetMetricsCooldown() {
  metricsCooldown = 0;
}

/**
 * Increments anonymous lifetime product counters in the Upstash Redis hash `gw:stats`.
 * Never stores usernames, IPs, cookies, or any personally identifying information.
 * Fails closed and silently on timeout/outage so analytics never interrupts the app.
 */
export async function incrementMetric(event: MetricEvent): Promise<boolean> {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } =
    process.env;
  if (!url?.startsWith("https://") || !token || Date.now() < metricsCooldown) {
    return false;
  }
  const commands = EVENT_FIELDS[event].map((field) => [
    "HINCRBY",
    STATS_KEY,
    field,
    1,
  ]);
  try {
    const response = await fetch(url + "/pipeline", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(2500),
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
    });
    if (!response.ok) {
      if (response.status === 429) metricsCooldown = Date.now() + 60000;
      else metricsCooldown = Date.now() + 15000;
      return false;
    }
    return true;
  } catch {
    metricsCooldown = Math.max(metricsCooldown, Date.now() + 15000);
    return false;
  }
}
