import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3800";
const root = process.env.SCREENSHOT_DIR || "docs/phase6";
await mkdir(root, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const samples = [],
  errors = [];
try {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    window.__GW_AUDIO_TEST__ = true;
    window.starts = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer?.duration > 5)
        window.starts.push({
          time: this.context.currentTime,
          offset: args[1] || 0,
          channels: this.buffer.numberOfChannels,
        });
      return start.apply(this, args);
    };
  });
  await p.goto("/?demo=1");
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const scene = (id) =>
    p.locator('[data-slide="' + id + '"]').waitFor({ timeout: 6500 });
  const wait = (ms) => p.waitForTimeout(ms);
  const read = async (label) => {
    const s = await p.evaluate(() => window.__gwClock());
    assert.equal(s.contexts, 1);
    assert.equal(s.starts, 1);
    assert(
      s.time >= (samples.at(-1)?.time || 0),
      label + " clock moved backwards",
    );
    samples.push({ label, ...s });
    return s;
  };
  await scene(1);
  if ((await btn("Sound").getAttribute("aria-pressed")) !== "true")
    await btn("Sound").click();
  await p.waitForFunction(() => window.__gwClock?.().peak > 0.001, null, {
    timeout: 45000,
  });
  await read("start");
  const drag = async (xs, delay = 0) => {
    await p.mouse.move(xs[0], 260);
    await p.mouse.down();
    for (const x of xs.slice(1)) {
      await wait(delay);
      await p.mouse.move(x, 260);
    }
    await p.mouse.up();
  };
  await drag([310, 285, 240, 170, 80], 80);
  await scene(2);
  await read("slow");
  await drag([300, 200]);
  await scene(3);
  await read("flick");
  await drag([70, 225]);
  await scene(2);
  await read("reverse");
  await drag([300, 280, 289], 100);
  await wait(300);
  await scene(2);
  await drag([150, 60, 310]);
  await scene(1);
  await read("reversal");
  await p.mouse.move(42, 380);
  await p.mouse.down();
  await wait(510);
  const held = await read("hold");
  await wait(420);
  assert(Math.abs((await read("still held")).time - held.time) < 0.04);
  await p.mouse.up();
  await wait(340);
  assert((await read("release")).time > held.time);
  await btn("Play").click();
  await btn("Pause").click();
  await wait(320);
  await btn("Play").click();
  await btn("Story menu").click();
  await btn("Autoplay on").click();
  await btn("Replay scene").click();
  await read("visual replay");
  await btn("Sound").click();
  const mute = await read("mute");
  await wait(350);
  await btn("Sound").click();
  assert((await read("unmute")).time > mute.time);
  const visibility = (hidden) =>
    p.evaluate((v) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: v,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await visibility(true);
  await wait(250);
  const hidden = await read("background event");
  await wait(300);
  assert(Math.abs((await read("hidden")).time - hidden.time) < 0.04);
  await visibility(false);
  await wait(310);
  assert((await read("foreground event")).time > hidden.time);
  await btn("Story menu").click();
  await btn("The favourite child").click();
  await scene(5);
  await read("menu award");
  await p.keyboard.press("ArrowRight");
  await scene(16);
  await wait(1100);
  assert.equal((await read("skip obsolete roll")).pending, 0);
  await p.keyboard.press("Home");
  await scene(1);
  for (const id of [
    2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18,
  ]) {
    await read("before " + id);
    await p.keyboard.press("ArrowRight");
    await scene(id);
    await p.waitForFunction((id) => window.__gwClock().part === id, id);
    await wait(400);
    const after = await read("after " + id);
    assert.equal(after.scene, id);
    assert(after.playing);
    assert(after.layers <= 2);
    assert(after.crossfade >= 0.6 && after.crossfade <= 1.8);
  }
  for (let j = 0; j < 6; j++) await p.keyboard.press("ArrowLeft");
  await scene(19);
  await wait(1500);
  await read("rapid back");
  await p.keyboard.press("Home");
  await scene(1);
  await drag([320, 80]);
  await drag([320, 80]);
  await scene(3);
  await read("two swipes");
  const starts = await p.evaluate(() => window.starts);
  assert(starts.length >= 19);
  assert(starts.slice(1).every((x) => x.offset > 0));
  assert(samples.filter((s) => s.peak > 0.001).length > 20);
  assert(samples.every((s) => s.peak <= 1));
  assert.deepEqual(errors, []);
  console.log(
    "Continuous audio verified",
    starts.length,
    samples.length,
    Math.max(...samples.map((s) => s.peak)),
  );
} finally {
  await writeFile(
    root + "/continuity.json",
    JSON.stringify({ samples, errors }, null, 2),
  );
  await browser.close();
}
