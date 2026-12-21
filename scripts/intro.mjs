import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000",
  before = process.env.BEFORE === "1";
const dir = process.env.SCREENSHOT_DIR || "docs/phase3";
await mkdir(dir, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
try {
  const page = await b.newPage({
    baseURL,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let user;
  await page.route("**/api/recap?*", (route) =>
    route.fulfill({
      json: {
        username: user,
        displayName:
          user === "Ali-HF" ? "Ali" : user === "x" ? null : "Alexandria García",
        avatar: null,
        year: 2026,
        commits: 825,
        contributions: 852,
        prs: 19,
        issues: 6,
        reviews: 2,
        streak: 18,
        activeDays: 155,
        months: [53, 41, 17, 91, 83, 66, 90, 33, 86, 92, 71, 102],
        language: "TypeScript",
        languages: { TypeScript: 650, Python: 175 },
        repo: user + "/Orbit",
        hour: 2,
        sampleSize: 50,
      },
    }),
  );
  for (user of ["Ali-HF", "x", "MediumCase-User", "W".repeat(39)]) {
    await page.goto("/?user=" + user);
    await page.locator('[data-slide="1"]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [375, 667],
      [430, 932],
      [768, 1024],
      [1440, 900],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(140);
      if (!before) {
        const info = await page.locator(".intro").evaluate((el) => {
          const box = el.getBoundingClientRect();
          const nodes = [...el.querySelectorAll("h1,p,.intro-name")];
          return {
            fits: nodes.every((n) => {
              const r = n.getBoundingClientRect();
              return (
                n.scrollWidth <= n.clientWidth + 1 &&
                r.left >= 0 &&
                r.right <= innerWidth + 1 &&
                r.top >= box.top - 1 &&
                r.bottom <= box.bottom + 1
              );
            }),
            name: el.querySelector(".intro-name").textContent,
            size: parseFloat(
              getComputedStyle(el.querySelector(".intro-name")).fontSize,
            ),
          };
        });
        assert(info.fits, JSON.stringify({ width, user, info }));
        assert(info.name.includes(user));
        assert(
          info.size <=
            (width < 360
              ? 32
              : width < 412
                ? 40
                : width < 600
                  ? 48
                  : width < 1024
                    ? 56
                    : 72) +
              0.01,
        );
      }
      if (
        (user === "Ali-HF" && [390, 1440].includes(width)) ||
        (!before && user.length === 39 && [320, 1440].includes(width))
      )
        await page.screenshot({
          path:
            dir +
            "/" +
            (before ? "before" : "after") +
            (user.length === 39 ? "-long" : "") +
            "-" +
            width +
            ".png",
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log("Intro tested across 28 combinations");
} finally {
  await b.close();
}
