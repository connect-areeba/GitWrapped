import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, webkit, firefox } from "playwright";
const type = process.env.BROWSER || "chromium";
const browser = await { chromium, webkit, firefox }[type].launch(
  type === "chromium" ? { channel: "msedge" } : {},
);
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const dir = process.env.SCREENSHOT_DIR || "docs/qa";
await mkdir(dir, { recursive: true });
const errors = [];
const sizes = [
  [390, 844],
  [320, 568],
  [360, 640],
  [360, 800],
  [375, 667],
  [375, 812],
  [393, 852],
  [412, 915],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1440, 900],
  [2560, 1080],
];
try {
  const p = await browser.newPage({
    baseURL,
    hasTouch: true,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => errors.push(e.message));
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const capture = async (name, fullPage = false) => {
    if (!process.env.NO_SHOTS)
      await p.screenshot({ path: dir + "/" + name + ".png", fullPage });
  };
  await p.goto("/");
  await p.locator(".gw-trading-card").scrollIntoViewIfNeeded();
  await p.waitForSelector(".gw-trading-card a[href]");
  await p.evaluate(() => window.scrollTo(0, 0));
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => document.fonts.ready);
    const result = await p.evaluate(() => {
      const box = document
        .querySelector(".lookup form")
        .getBoundingClientRect();
      const field = document.querySelector(".lookup form input");
      return [
        document.documentElement.scrollWidth <= innerWidth,
        box.bottom <= innerHeight + 1,
        parseFloat(getComputedStyle(field).fontSize) >= 16,
      ];
    });
    if (!result.every(Boolean))
      errors.push("form " + width + "x" + height + " " + result);
    if (width === 390 || width === 1440 || width === 320)
      await capture("home-" + width);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  const field = p.locator(".lookup form input");
  await field.fill("a--b");
  await field.press("Enter");
  await p.locator(".lookup [role=alert]").waitFor();
  await capture("error");
  await field.fill("test");
  await p.setViewportSize({ width: 390, height: 415 });
  await field.scrollIntoViewIfNeeded();
  assert(
    (await field.isInViewport?.()) ??
      (await field.evaluate(
        (e) => e.getBoundingClientRect().bottom <= innerHeight,
      )),
  );
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => {
    document.activeElement.blur();
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(100);
  if (await p.evaluate(() => typeof AudioContext === "function")) {
    await btn("Sound").click();
    await p.waitForTimeout(300);
    if ((await btn("Sound").getAttribute("aria-pressed")) !== "true")
      errors.push("sound failed");
    await btn("Sound").tap();
    assert.equal(await btn("Sound").getAttribute("aria-pressed"), "false");
  } else {
    assert(await btn("Sound unavailable").isDisabled());
    console.log("No Web Audio API, verified disabled control");
  }
  await p.locator(".hint button").click();
  const slide = (i) => p.locator('[data-slide="' + i + '"]');
  await slide(1).waitFor();
  await p.locator(".stage").tap({ position: { x: 300, y: 200 } });
  await btn("Play").waitFor();
  await btn("Play").click();
  await p.mouse.move(145, 500);
  await p.mouse.down();
  await p.mouse.move(145, 240, { steps: 6 });
  await p.mouse.up();
  await slide(2).waitFor();
  await p.mouse.move(40, 250);
  await p.mouse.down();
  await p.mouse.move(295, 255);
  await p.mouse.up();
  await slide(2).waitFor();
  await p.mouse.move(160, 220);
  await p.mouse.down();
  await p.mouse.move(160, 490, { steps: 6 });
  await p.mouse.up();
  await slide(1).waitFor();
  await btn("Story menu").click();
  await btn("Autoplay off").click();
  await btn("Back to story").click();
  await p.mouse.move(150, 240);
  await p.mouse.down();
  await p.waitForTimeout(460);
  assert.equal(await p.locator(".stage").getAttribute("data-frozen"), "true");
  await p.mouse.up();
  await btn("Pause").click();
  await btn("Story menu").click();
  await btn("Autoplay on").click();
  await btn("Restart").click();
  for (const i of [
    1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18,
  ]) {
    await slide(i).waitFor();
    await p.evaluate(() => document.fonts.ready);
    if (i === 18) await p.locator('.gw-pack[data-ready="true"]').waitFor();
    if (i === 19) await p.locator(".musicScene a[download]").waitFor();
    await capture("scene-" + String(i).padStart(2, "0"));
    if (i === 4) {
      await p.locator(".silks button").nth(1).tap();
      assert.equal(await p.locator(".ribbons h1").textContent(), "Python");
    }
    if (i === 11) {
      await p.locator(".district output button").click();
      assert.equal(await slide(11).count(), 1);
    }
    if (i === 16) {
      await btn("View badges ↗").click();
      await p.waitForSelector(".sheet article a[href]");
      await capture("badges");
      await btn("Back to story").click();
    }
    if (i === 17) {
      await btn("My traits").click();
      await capture("traits");
      await btn("Back to story").click();
    }
    for (const [width, height] of [
      [320, 568],
      [844, 390],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      const overflow = await p.evaluate(() => {
        const stage = document.querySelector(".stage").getBoundingClientRect();
        return Array.from(
          document.querySelectorAll(
            ".sceneText,.sceneActions,.trading,.story>footer button",
          ),
        )
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return (
              r.width &&
              (r.left < -1 ||
                r.right > innerWidth + 1 ||
                r.bottom > innerHeight + 1 ||
                (!e.closest("footer") &&
                  (r.top < stage.top - 1 || r.bottom > stage.bottom + 1)))
            );
          })
          .map((e) => e.className || e.innerText);
      });
      if (overflow.length) errors.push([i, width, overflow]);
    }
    if (i !== 18) await btn("Next scene").click();
  }
  await btn("Replay").click();
  await slide(1).waitFor();
  await p.keyboard.press("ArrowRight");
  await slide(2).waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".lookup").waitFor();
  console.log(
    type,
    "mobile, rotation, all 19 scenes, sound, tap, drag, hold, pause, replay, keyboard",
    errors,
  );
  if (!process.env.SKIP_LIVE) {
    await field.fill("connect-areeba");
    const result = p.waitForResponse((r) => r.url().includes("/api/recap?"), {
      timeout: 65000,
    });
    await field.press("Enter");
    await capture("loading");
    const response = await result;
    assert.equal(response.status(), 200);
    const data = await response.json();
    assert.equal(
      data.months.reduce((a, b) => a + b, 0),
      data.commits,
    );
    await slide(1).waitFor();
    assert.match(p.url(), /user=connect-areeba/i);
    await p.reload();
    await slide(1).waitFor();
    console.log("live user and deep link passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
