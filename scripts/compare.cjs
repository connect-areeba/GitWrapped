const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  sharp = require("sharp"),
  fs = require("node:fs");
async function test() {
  const b = await chromium.launch({ channel: "msedge" });
  try {
    fs.mkdirSync(process.env.SCREENSHOT_DIR || "docs/phase3", {
      recursive: true,
    });
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    p.on("pageerror", (e) => console.log("Page error", e.name));
    await p.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", { value: undefined }),
    );
    await p.goto(
      (process.env.BASE_URL || "http://127.0.0.1:3000") + "/compare?demo=1",
    );
    const save = p.locator("a[download]");
    await save.waitFor({ timeout: 15000 });
    await p.screenshot({
      path: (process.env.SCREENSHOT_DIR || "docs/phase3") + "/compare.png",
      fullPage: true,
    });
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      save.click(),
    ]);
    const img = sharp(await file.path());
    const meta = await img.metadata();
    assert.deepEqual([meta.width, meta.height], [1080, 1350]);

    await img
      .png()
      .toFile(
        (process.env.SCREENSHOT_DIR || "docs/phase3") +
          "/comparison-poster.png",
      );
    await p.getByText("Copy link").click();
    assert.match(await p.getByLabel("Comparison link").inputValue(), /demo=1/);
    for (const [width, height] of [
      [320, 568],
      [360, 800],
      [375, 812],
      [430, 932],
      [844, 390],
      [1024, 768],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + width,
      );
    }
    await p.getByLabel("GitHub username 1").fill("same");
    await p.getByLabel("GitHub username 2").fill("@same");
    await p.locator("form button").click();
    await p.getByRole("alert").filter({ hasText: "different" }).waitFor();
    await p.getByLabel("GitHub username 1").fill("connect-areeba");
    await p.getByLabel("GitHub username 2").fill("octocat");
    await p.locator("form button").click();
    await save.waitFor({ timeout: 40000 });
    assert.match(p.url(), /a=connect-areeba&b=octocat/);
    await p.route("**/api/recap?*", (route) => {
      const username = new URL(route.request().url()).searchParams.get(
        "username",
      );
      return route.fulfill({
        json: {
          username,
          year: 2026,
          commits: 0,
          prs: 0,
          issues: 0,
          reviews: 0,
          streak: 0,
          activeDays: 0,
          months: Array(12).fill(0),
          language: null,
          repo: null,
          hour: null,
        },
      });
    });
    const mixed = "WideW".repeat(7) + "WWWW";
    await p.getByLabel("GitHub username 1").fill(mixed);
    await p.getByLabel("GitHub username 2").fill("A");
    await p.locator("form button").click();
    await p.locator(".vs-pair b").filter({ hasText: mixed }).waitFor();
    await save.waitFor();
    assert.deepEqual(await p.locator(".vs-pair b").allTextContents(), [
      "@" + mixed,
      "@A",
    ]);
    for (const width of [320, 390, 1440]) {
      await p.setViewportSize({ width, height: 850 });
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            Array.from(
              document.querySelectorAll(".vs-pair b,.vs-lists b"),
            ).every(
              (el) =>
                el.scrollWidth <= el.clientWidth &&
                getComputedStyle(el).textTransform === "none",
            ),
        ),
      );
    }
    console.log(
      "Demo poster PNG, clipboard fallback, widths, validation and live lookup passed",
    );
  } finally {
    await b.close();
  }
}
test().catch((e) => {
  console.log(e.message.slice(0, 400));
  process.exitCode = 1;
});
