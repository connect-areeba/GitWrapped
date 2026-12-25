import { createHash } from "node:crypto";
import { incrementMetric, isMetricEvent } from "../../../lib/metrics";

const burst = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 256) {
      return new Response(null, { status: 400 });
    }
    const raw = await request.text();
    if (!raw || raw.length > 256) {
      return new Response(null, { status: 400 });
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return new Response(null, { status: 400 });
    }
    const event =
      parsed && typeof parsed === "object" && "event" in parsed
        ? (parsed as { event: unknown }).event
        : undefined;
    if (!isMetricEvent(event)) {
      return new Response(null, { status: 400 });
    }

    // In-memory per-minute burst guard using a truncated hash (raw IPs are never stored).
    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      "local";
    const minute = Math.floor(Date.now() / 60000);
    const key =
      minute + ":" + createHash("sha256").update(ip).digest("hex").slice(0, 16);
    if (burst.size >= 512) {
      for (const k of burst.keys()) {
        if (!k.startsWith(minute + ":")) burst.delete(k);
      }
    }
    const count = (burst.get(key) ?? 0) + 1;
    if (count > 30) {
      return new Response(null, {
        status: 204,
        headers: { "Cache-Control": "no-store" },
      });
    }
    burst.set(key, count);

    await incrementMetric(event);
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
