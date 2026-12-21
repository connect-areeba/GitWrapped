import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";

const base = process.env.BASE_URL || "http://127.0.0.1:3000/";
const out = process.env.SCREENSHOT_DIR || "docs/qa";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.goto(new URL("/?demo=1", base).toString());
  await page
    .getByRole("button", { name: "Export", exact: true })
    .first()
    .click();
  const studio = page.locator(".studio");
  const btn = (name) => studio.getByRole("button", { name, exact: true });
  const snap = async (id) => {
    await page.screenshot({ path: out + "/" + id + ".png" });
  };
  const ready = async () => studio.getByText("Save PNG").waitFor();
  const png = async (w, h) => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      studio.getByText("Save PNG").click(),
    ]);
    const blob = await readFile(await download.path());
    assert.equal(blob.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.deepEqual([blob.readUInt32BE(16), blob.readUInt32BE(20)], [w, h]);
    return blob;
  };
  await ready();
  await page.waitForTimeout(1200);
  await snap("studio-scene");
  console.log(
    await studio.evaluate((e) => [
      e.clientWidth,
      e.clientHeight,
      e.closest("dialog").open,
      e.getBoundingClientRect().y,
      document.elementsFromPoint(180, 390).map((t) => t.className),
      getComputedStyle(e.closest("dialog")).opacity,
      e.closest("dialog").matches(":modal"),
    ]),
    errors,
  );
  await png(1080, 1920);
  await btn("Card").click();
  const list = [];
  for (let i = 0; i < 5; i++) {
    await studio.getByLabel("Card theme").selectOption(String(i));
    await ready();
    await snap("card-theme-" + (i + 1));
    list.push((await png(1152, 1800)).length);
  }
  assert.equal(new Set(list).size, 5);
  await btn("Aura").click();
  await ready();
  await snap("studio-aura");
  for (const [key, w, h] of [
    ["Phone wallpaper", 1440, 3200],
    ["Story", 1080, 1920],
    ["Portrait", 1080, 1350],
    ["Square", 1080, 1080],
    ["Landscape", 1200, 630],
    ["Desktop wallpaper", 1920, 1080],
  ]) {
    await studio.getByLabel("PNG format").selectOption(key);
    await ready();
    await png(w, h);
  }
  await btn("Share ↗").click();
  assert.equal(
    await studio.locator("textarea").inputValue(),
    new URL("/?demo=1", base).toString(),
  );
  await btn("Copy caption").click();
  assert.match(await studio.locator("textarea").inputValue(), /1,284/);
  await btn("README badge").click();
  assert.match(await studio.locator("textarea").inputValue(), /img.shields.io/);
  console.log("PNG exports, five themes, manual clipboard fallbacks passed");
  await btn("Video").click();
  await snap("studio-video");
  const full = process.env.FULL_REEL === "1";
  if (await btn("Create video").count()) {
    if (full)
      for (const label of [
        /1080p HD/,
        /Include every scene/,
        /Add synth sounds/,
      ])
        await studio.getByLabel(label).check();
    await btn("Create video").click();
    await studio.getByText("Cancel export").click();
    await studio.getByText(/recording cancelled/i).waitFor();
    await btn("Create video").click();
    await studio
      .getByText("Save video")
      .waitFor({ timeout: full ? 95000 : 55000 });
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      studio.getByText("Save video").click(),
    ]);
    const movie = await readFile(await download.path());
    assert(movie.length > 50000);
    const info = await studio.locator("video").evaluate(async (v) => {
      v.muted = true;
      await v.play();
      await new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(Error("Playback timeout")),
          10000,
        );
        v.ontimeupdate = () => {
          if (v.currentTime > 0.4) {
            clearTimeout(timer);
            resolve();
          }
        };
      });
      v.pause();
      return [v.videoWidth, v.videoHeight, v.currentTime, v.duration];
    });
    assert.deepEqual(info.slice(0, 2), full ? [1080, 1920] : [720, 1280]);
    if (!full && Number.isFinite(info[3]))
      assert(Math.abs(info[3] - 18) < 0.75, String(info));
    if (full) {
      assert(info[3] > 48);
      assert(
        movie.includes(Buffer.from("soun")) ||
          movie.includes(Buffer.from("A_OPUS")),
      );
    }
    console.log(
      download.suggestedFilename(),
      movie.length,
      "bytes; decoded",
      info,
    );
    await snap("studio-playback");
  } else console.log("Recorder unsupported");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
