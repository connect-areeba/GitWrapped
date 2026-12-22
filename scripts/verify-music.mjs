import { mkdir } from "node:fs/promises";
import { chromium, webkit, firefox } from "playwright";
import assert from "node:assert/strict";
const kind = process.argv[2] || "edge";
const b = await (kind === "edge"
  ? chromium.launch({ channel: "msedge" })
  : kind === "webkit"
    ? webkit.launch()
    : firefox.launch());
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
});
try {
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(25000);
  const btn = (name) => p.getByRole("button", { name, exact: true });
  await p.goto(process.env.BASE_URL || "http://127.0.0.1:3000/", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  console.log(await p.title());
  await p.waitForSelector(".sound-invite");
  await p.waitForTimeout(2200);
  if (await btn("Sound unavailable").count()) {
    assert(await btn("Sound unavailable").isDisabled());
    console.log("Browser has no Web Audio, verified disabled fallback");
    await b.close();
    process.exit(0);
  }
  assert.equal(await btn("Sound").getAttribute("aria-pressed"), "false");
  await btn("Turn sound on for the full experience").tap();

  if (await btn("Sound unavailable").count()) {
    console.log("Fallback disabled verified");
    await b.close();
    process.exit(0);
  }
  assert.equal(await btn("Sound").getAttribute("aria-pressed"), "true");
  await btn("Mix").click();
  await p.getByLabel("Sound effects").uncheck();
  await p.getByLabel("Background music").uncheck();
  await p.getByLabel("Master volume").fill("40");
  await p.getByLabel("Background music").check();
  await p.getByLabel("Sound effects").check();
  await p.getByLabel("Music level").fill("75");
  await p.getByLabel("Effects level").fill("60");
  await btn("Done").click();
  await p.locator(".hint button").click();
  await p.locator('[data-slide="1"]').waitFor();
  console.log("opt in and mixer passed");
  await btn("Story menu").click();
  await btn("Your year in sound").click();
  const music = p.locator(".musicScene");
  await music.waitFor();
  await p.locator(".stage[data-motion=rest]").waitFor();
  await btn("Pause track").waitFor();
  await btn("Sound").click();
  await btn("Play track").waitFor();
  await btn("Sound").click();
  await btn("Pause track").click();
  await btn("Play track").click();
  await btn("Pause track").waitFor();
  await music.getByText("Replay", { exact: true }).click();
  await btn("Pause track").waitFor();
  const wav = await p.locator(".musicBtns a").evaluate(async (a) => {
    const bytes = await (await fetch(a.href)).arrayBuffer();
    const ctx = new AudioContext();
    const data = await ctx.decodeAudioData(bytes.slice(0));
    await ctx.close();
    return [
      bytes.byteLength,
      data.duration,
      data.getChannelData(0).some((x) => Math.abs(x) > 0.1),
    ];
  });
  assert(wav[2]);
  console.log("mute, resume, replay, WAV", wav);
  const download = p.waitForEvent("download");
  await p.locator(".musicBtns a").click();
  const out = process.env.SAMPLE_DIR;
  if (out) {
    await mkdir(out, { recursive: true });
    await (await download).saveAs(out + "/soundtrack.wav");
  }
  console.log("download", (await download).suggestedFilename());
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(400);
    const clipping = await music.evaluate((root) => {
      const stage = document.querySelector(".stage").getBoundingClientRect();
      return [".album", "h1", "p", ".musicBtns"].filter((k) => {
        const r = root.querySelector(k).getBoundingClientRect();
        return (
          r.top < stage.top ||
          r.bottom > stage.bottom ||
          r.left < stage.left ||
          r.right > stage.right
        );
      });
    });
    assert.deepEqual(clipping, [], kind + " at " + width);
    await p.screenshot({ path: ".cache/music-" + kind + width + ".png" });
  }
  if (kind === "edge") {
    await btn("Export").click();
    await p.locator(".studio-modes button").last().click();
    await p.getByLabel("Add personalized music").check();
    await btn("Create video").click();
    await p
      .locator("video")
      .waitFor({ timeout: 90000 })
      .catch(async (error) => {
        console.log(errors, await p.locator(".studio").innerText());
        throw error;
      });
    const result = await p.locator("video").evaluate(async (v) => {
      const blob = await (await fetch(v.src)).blob();
      const ctx = new AudioContext();
      const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
      await ctx.close();
      return [
        blob.type,
        blob.size,
        buffer.duration,
        buffer.getChannelData(0).some((x) => Math.abs(x) > 0.1),
      ];
    });
    console.log("movie", result);
    assert(result[3]);
    assert(Math.abs(result[2] - 18) < 0.6);
    if (out) {
      const [movie] = await Promise.all([
        p.waitForEvent("download"),
        p.getByText("Save video").click(),
      ]);
      await movie.saveAs(out + "/recap." + result[0].split("/")[1]);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
