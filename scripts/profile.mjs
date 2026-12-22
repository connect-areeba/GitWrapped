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
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: async (payload) => {
        window.shared = payload.files?.[0]?.type || payload.url;
      },
    });
    Object.defineProperty(navigator, "canShare", { value: () => true });
  });
  await p.goto("/?demo=1");
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const slide = (n) => p.locator('[data-slide="' + n + '"]');
  await btn("Story menu").click();
  await btn("Autoplay off").click();
  await btn("Back to story").click();
  await p.waitForTimeout(650);
  await btn("Export").click();
  await p.locator(".studio a[download]").waitFor();
  await p
    .locator(".studio")
    .getByRole("button", { name: /^Share/ })
    .click();
  assert.equal(await p.evaluate(() => window.shared), "image/png");
  await p.waitForTimeout(8100);
  await slide(1).waitFor();
  await btn("Back to story").click();
  await slide(2).waitFor({ timeout: 13500 });
  await btn("Pause").click();
  await p.waitForTimeout(8800);
  await slide(2).waitFor();
  await btn("Story menu").click();
  await btn("Autoplay on").click();
  await btn("Star power").click();
  await p.waitForTimeout(1800);
  const gpu = await p
    .locator(".stars canvas")
    .evaluate((e) => [e.width, e.height, !e.hidden]);
  if (gpu[2]) assert(gpu[0] > 0);
  await p.screenshot({
    path: (process.env.SCREENSHOT_DIR || "docs/qa") + "/star.png",
  });
  await p.emulateMedia({ reducedMotion: "reduce" });
  const samples = [];
  for (let j = 0; j < 20; j++) {
    await p.keyboard.press("Home");
    for (const i of [
      1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18,
    ]) {
      await slide(i).waitFor();
      if (i !== 18) await p.keyboard.press("ArrowRight");
    }
    await p.locator('.stage[data-motion="rest"]').waitFor();
    await p.waitForTimeout(550);
    await c.send("HeapProfiler.collectGarbage");
    const { usedSize } = await c.send("Runtime.getHeapUsage");
    const { nodes } = await c.send("Memory.getDOMCounters");
    samples.push({ bytes: usedSize, nodes });
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.addInitScript(() => {
    Object.defineProperty(window, "WebGL2RenderingContext", {
      value: undefined,
    });
  });
  await p.reload();
  await btn("Scene list").click();
  await btn("Star power").click();
  await p.locator(".stars span").waitFor();
  await p.route("**/api/recap*", (route) =>
    route.fulfill({
      json: {
        username: "a".repeat(39),
        year: 2026,
        commits: 12345678,
        contributions: 12345678,
        prs: 0,
        issues: 0,
        reviews: 0,
        streak: 12,
        activeDays: 12,
        months: [12345678, ...Array(11).fill(0)],
        language: null,
        repo: "x".repeat(39) + "/" + "y".repeat(100),
        hour: null,
      },
    }),
  );
  await p.goto("/?user=" + "a".repeat(39));
  await slide(1).waitFor();
  await p.setViewportSize({ width: 320, height: 568 });
  for (const title of ["The big number", "The favourite child"]) {
    await btn("Scene list").click();
    await btn(title).click();
    if (title === "The favourite child") {
      await p.locator(".skipAward").click();
      await p.locator(".awardInfo").waitFor();
    }
    await p.waitForTimeout(700);
    assert(
      await p
        .locator(".sceneText")
        .evaluate(
          (e) =>
            e.scrollWidth <= e.clientWidth + 1 &&
            e.getBoundingClientRect().top >= 44,
        ),
    );
  }
  console.log({ gpu, samples, failures });
  assert.deepEqual(failures, []);
  await writeFile(
    (process.env.SCREENSHOT_DIR || "docs/qa") + "/profile.json",
    JSON.stringify({ gpu, samples, failures }, null, 2),
  );
} finally {
  await browser.close();
}
