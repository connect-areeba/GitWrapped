import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const c = await p.context().newCDPSession(p);
  const failures = [];
  p.on("pageerror", (e) => failures.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400)
      failures.push(new URL(r.url()).pathname + " " + r.status());
  });
  await p.goto("/?demo=1");
  const slide = (n) => p.locator('[data-slide="' + n + '"]');
  await slide(1).waitFor();
  const samples = [];
  for (let j = 0; j < 60; j++) {
    await p.keyboard.press("Home");
    for (let i = 1; i <= 18; i++) {
      await slide(i).waitFor();
      if (i < 18) await p.keyboard.press("ArrowRight");
    }
    await p.waitForTimeout(280);
    await c.send("HeapProfiler.collectGarbage");
    const { usedSize } = await c.send("Runtime.getHeapUsage");
    const { nodes } = await c.send("Memory.getDOMCounters");
    samples.push({ bytes: usedSize, nodes });
  }
  assert.deepEqual(failures, []);
  assert(
    Math.max(...samples.map((s) => s.nodes)) -
      Math.min(...samples.map((s) => s.nodes)) <
      12,
  );
  await writeFile("docs/qa/replay.json", JSON.stringify(samples, null, 2));
  console.log(samples.filter((x, i) => i % 10 === 9));
} finally {
  await browser.close();
}
