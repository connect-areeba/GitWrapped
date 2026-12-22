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
    reducedMotion: "reduce",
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
    for (const i of [
      1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18,
    ]) {
      await slide(i)
        .waitFor({ timeout: 6000 })
        .catch(async (e) => {
          console.log(
            j,
            i,
            failures,
            await p.evaluate(() => [
              document.activeElement.tagName,
              document.querySelector("article")?.dataset.slide,
              document.body.innerText.slice(-180),
            ]),
          );
          throw e;
        });
      if (i !== 18) await p.keyboard.press("ArrowRight");
    }
    // Compare the same fully loaded pack on every pass, including the lazy first load.
    await p.locator('.gw-pack[data-ready="true"]').waitFor();
    await p.locator('.stage[data-motion="rest"]').waitFor();
    await p.waitForTimeout(280);
    await c.send("HeapProfiler.collectGarbage");
    const { usedSize } = await c.send("Runtime.getHeapUsage");
    const { nodes } = await c.send("Memory.getDOMCounters");
    samples.push({ bytes: usedSize, nodes });
  }
  console.log(samples.filter((x, i) => i === 0 || i % 10 === 9));
  assert.deepEqual(failures, []);
  assert(
    Math.max(...samples.map((s) => s.nodes)) -
      Math.min(...samples.map((s) => s.nodes)) <
      12,
  );
  await writeFile(
    (process.env.SCREENSHOT_DIR || "docs/qa") + "/replay.json",
    JSON.stringify(samples, null, 2),
  );
} finally {
  await browser.close();
}
