import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3801";
const out = process.env.SCREENSHOT_DIR || "docs/phase6",
  temp = ".cache/encore";
await mkdir(temp, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
const errors = [];
try {
  const viewport = { width: 390, height: 844 };
  const ctx = await b.newContext({
    baseURL,
    viewport,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: temp, size: viewport },
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  const video = p.video();
  await p.addInitScript(() => {
    window.__GW_AUDIO_TEST__ = true;
  });
  await p.goto("/?demo=1");
  const ready = () =>
    p.locator(".stage[data-motion=rest]").waitFor({ timeout: 20000 });
  const wait = (t) => p.waitForTimeout(t);
  await p.waitForTimeout(300);
  const soundBtn = p.getByRole("button", { name: "Sound", exact: true });
  if ((await soundBtn.getAttribute("aria-pressed")) !== "true")
    await soundBtn.click();
  await p.waitForFunction(() => window.__gwClock?.().playing);
  await ready();
  await p.getByRole("button", { name: "Story menu" }).click();
  await p.evaluate(async () => {
    const stream = window.__gwRecord();
    const capture = (window.capture = new MediaRecorder(stream, {
      mimeType: "audio/webm;codecs=opus",
      audioBitsPerSecond: 128000,
    }));
    window.chunks = [];
    capture.ondataavailable = (e) => window.chunks.push(e.data);
    const marker = document.createElement("div");
    marker.id = "sync";
    marker.style =
      "position:fixed;inset:0;background:rgb(0,255,0);z-index:2147483647";
    document.querySelector("dialog").appendChild(marker);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    window.begin = performance.now();

    window.log = [];
    const stage = document.querySelector(".stage");
    const events = new MutationObserver(() => {
      const st = stage.dataset;
      const row = {
        time: (performance.now() - window.begin) / 1000,
        phase: st.motion,
        epoch: +st.epoch,
        slide: +stage.querySelector("article").dataset.slide,
      };
      if (
        stage.querySelectorAll(":scope>article").length !== 1 ||
        document.querySelectorAll(".timeline [data-current=true]").length !== 1
      )
        throw Error("overlap");
      if (
        row.phase === "cut" &&
        getComputedStyle(stage.querySelector("article")).visibility !== "hidden"
      )
        throw Error("foreground not hidden");
      if (row.phase === "rest" && stage.querySelector(".travelFx"))
        throw Error("stale overlay");
      window.log.push(row);
    });
    events.observe(stage, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
  });
  await wait(850);
  await p.evaluate(() => {
    window.begin = performance.now();
    window.anchor = 0;
    window.capture.start(1000);
    document.querySelector("#sync").remove();
    Array.from(document.querySelectorAll(".options button"))
      .find((b) => b.textContent === "Restart")
      .click();
  });
  const ids = [
    1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18,
  ];
  const go = async (id, forward) => {
    await p.keyboard.press(forward ? "ArrowRight" : "ArrowLeft");
    await p.locator('[data-slide="' + id + '"]').waitFor({ timeout: 16000 });
    await ready();
  };
  for (const [i, id] of ids.entries()) {
    if (i) await go(id, true);
    else await ready();
    if (id === 5) {
      await p.locator(".envelope").waitFor();
      await wait(350);
      await p.getByRole("button", { name: "Open golden envelope" }).tap();
      await p.locator(".stage[data-ready=true]").waitFor({ timeout: 8500 });
    }
    if (id === 18) {
      await p.locator(".gw-pack[data-ready=true]").waitFor();
      await wait(700);
      await p.locator(".unseal").tap();
      await p.locator(".gw-pack[data-state=open]").waitFor();
    }
    await wait([5, 18, 19].includes(id) ? 4200 : 1850);
    console.log("Viewed", id);
  }
  const result = await p.evaluate(async () => {
    const end = (performance.now() - window.begin) / 1000;
    await new Promise((r) => {
      window.capture.onstop = r;
      window.capture.stop();
    });
    const reader = new FileReader();
    const data = await new Promise((r) => {
      reader.onload = () => r(reader.result.split(",")[1]);
      reader.readAsDataURL(new Blob(window.chunks));
    });
    return { end, anchor: window.anchor, data };
  });
  await writeFile(temp + "/track.webm", Buffer.from(result.data, "base64"));
  delete result.data;
  for (const id of ids.slice(0, -1).reverse()) {
    await go(id, false);
    await wait(370);
  }
  result.rows = await p.evaluate(() => window.log);
  await writeFile(out + "/timing.json", JSON.stringify(result, null, 2));
  await ctx.close();
  await video.saveAs(temp + "/take.webm");
  await video.delete();
  assert.equal(result.rows.filter((r) => r.phase === "cut").length, 36);
  assert.deepEqual(errors, []);
  console.log("Forward and reverse journeys verified", result.end);
} finally {
  await b.close();
}
