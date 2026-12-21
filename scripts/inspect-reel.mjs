import { chromium } from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
import sharp from "sharp";
const root = process.env.SAMPLE_DIR || "docs/phase4";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage();
  const uri =
    "data:video/mp4;base64," +
    (await fs.readFile(root + "/recap.mp4")).toString("base64");
  const stats = await p.evaluate(async (url) => {
    const player = document.createElement("video");
    player.muted = true;
    player.src = url;
    await new Promise((r, j) => {
      player.onloadeddata = r;
      player.onerror = j;
    });
    const audio = new AudioContext();
    const a = await audio.decodeAudioData(
      await (await fetch(url)).arrayBuffer(),
    );
    const samples = a.getChannelData(0);
    const peak = samples.reduce((v, x) => Math.max(v, Math.abs(x)), 0);
    await audio.close();
    const c = document.createElement("canvas");
    c.width = 180;
    c.height = 320;
    const ctx = c.getContext("2d");
    const frames = [];
    document.body.appendChild(player);
    await new Promise((resolve, reject) => {
      player.onended = resolve;
      player.onerror = reject;
      const sample = (_, { mediaTime }) => {
        if (
          frames.length < 11 &&
          mediaTime >= (player.duration * (frames.length + 0.55)) / 11
        ) {
          ctx.drawImage(player, 0, 0, c.width, c.height);
          frames.push(c.toDataURL().split(",")[1]);
        }
        if (frames.length < 11) player.requestVideoFrameCallback(sample);
      };
      player.requestVideoFrameCallback(sample);
      player.play().catch(reject);
    });
    return {
      width: player.videoWidth,
      height: player.videoHeight,
      duration: player.duration,
      audioSeconds: a.duration,
      peak,
      frames,
    };
  }, uri);
  const { frames, ...metrics } = stats;
  console.log(metrics);

  assert.equal(stats.width, 720);
  assert.equal(stats.height, 1280);
  assert(Math.abs(stats.audioSeconds - 18) < 0.6);
  assert(Math.abs(stats.duration - 18) < 0.6);
  assert(Math.abs(stats.audioSeconds - stats.duration) < 0.3);
  assert(stats.peak > 0.08);
  await sharp({
    create: { width: 1080, height: 640, channels: 3, background: "#0b0b0f" },
  })
    .composite(
      frames.map((f, i) => ({
        input: Buffer.from(f, "base64"),
        left: (i % 6) * 180,
        top: Math.floor(i / 6) * 320,
      })),
    )
    .png()
    .toFile(root + "/reel-frames.png");
  assert.equal(new Set(frames).size, 11);
  await fs.writeFile(root + "/reel.json", JSON.stringify(metrics, null, 2));
} finally {
  await b.close();
}
