// Run with node --import tsx scripts/phase4-print.mjs against a local build.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import jsQR from "jsqr";
import { demoData } from "../lib/demo.ts";
import { scoreRepositories } from "../lib/award.ts";
const baseURL = new URL(process.env.BASE_URL || "http://127.0.0.1:3000").origin;
const out = process.env.SCREENSHOT_DIR || "docs/phase4";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const names = [
  "Orbit",
  "tiny-renderer",
  "crème-brûlée".replace(/[^a-z-]/g, "e"),
  "Keyframe",
  "PaintBox",
  "Cloud-Mixer",
  "papertrail",
  "halftone",
  "PocketCompiler",
  "Hyper".repeat(20),
];
const langs = [
  "CSS",
  "C",
  "HTML",
  "Python",
  "Shell",
  "Go",
  "Lua",
  "Ruby",
  "TypeScript",
  "Rust",
];
const posters = [],
  cards = [],
  formats = [];
async function sheet(name, images, cols, w, h) {
  const thumbnails = await Promise.all(
    images.map(async (img, i) => ({
      input: await sharp(img)
        .resize(w, h, { fit: "contain", background: "#121217" })
        .png()
        .toBuffer(),
      left: (i % cols) * (w + 8),
      top: Math.floor(i / cols) * (h + 8),
    })),
  );
  await sharp({
    create: {
      width: cols * (w + 8),
      height: Math.ceil(images.length / cols) * (h + 8),
      channels: 3,
      background: "#121217",
    },
  })
    .composite(thumbnails)
    .png()
    .toFile(out + "/" + name + ".png");
}
async function scan(bytes) {
  const { data, info } = await sharp(bytes)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
}
try {
  const p = await browser.newPage({
    baseURL,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(35000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message.slice(0, 240));
    errors.push(e.message);
  });
  let data,
    previewRequests = 0;
  await p.route("**/api/recap*", (r) => r.fulfill({ json: data }));
  await p.route("https://opengraph.githubassets.com/**", (r) => {
    previewRequests++;
    return r.abort();
  });
  await p.addInitScript(() => {
    const f = CanvasRenderingContext2D.prototype.fillText;
    window.drawn = [];
    CanvasRenderingContext2D.prototype.fillText = function (...a) {
      window.drawn.push(a[0]);
      return f.apply(this, a);
    };
  });
  const studio = p.locator(".studio");
  const image = async () => {
    const save = studio.locator("a[download]");
    await save.waitFor();
    const [dl] = await Promise.all([p.waitForEvent("download"), save.click()]);
    return readFile(await dl.path());
  };
  for (const [i, name] of names.entries()) {
    const username = i === 9 ? "M".repeat(39) : "Creator" + i;
    const make = (name, n) => ({
      name,
      id: name,
      owner: username,
      fullName: username + "/" + name,
      visibility: "PUBLIC",
      url: "https://github.com/" + username + "/" + name,
      description: "A synthetic fixture for visual review",
      language: langs[i],
      days: n,
      months: Math.min(n, 8),
      commits: n * 2,
      stars: i * 4,
      forks: i,
      image: "https://opengraph.githubassets.com/abc/" + username + "/" + name,
    });
    const { award } = scoreRepositories(
      [make(name, 12 + i * 5), make("test", 1)],
      username,
      2026,
    );
    assert.equal(award.winner.name, name);
    data = { ...demoData(2026), username, repo: award.winner.fullName, award };
    console.log("Testing", name);
    const resp = await p.goto("/?user=" + username);
    assert.equal(resp.status(), 200);
    await p.getByRole("button", { name: "Export", exact: true }).click();
    await studio.getByLabel("Scene to save").selectOption("5");
    const img = await image();
    posters.push(img);
    if (i !== 0) continue;
    assert.equal(await scan(img), baseURL + "/?user=" + username);
    formats.push(img);
    for (const shape of ["Portrait", "Landscape", "Square"]) {
      await studio.getByLabel("PNG format").selectOption(shape);
      const frame = await image();
      formats.push(frame);
      assert.equal(await scan(frame), baseURL + "/?user=" + username, shape);
    }
    await studio.getByText("Export privacy").click();
    await p.evaluate(() => (window.drawn = []));
    const count = previewRequests;
    await studio.getByLabel("Hide repository names").check();
    assert.equal(await scan(await image()), undefined);
    assert.equal(count, previewRequests);
    assert(
      !(await p.evaluate(() =>
        window.drawn.some(
          (s) => s.includes("Orbit") || s.includes("synthetic fixture"),
        ),
      )),
    );
    await studio.getByLabel("Hide repository names").uncheck();
    await image();
    await studio.getByLabel("Hide award statistics").check();
    await p.evaluate(() => (window.drawn = []));
    await image();
    assert(
      !(await p.evaluate(() =>
        window.drawn.some(
          (s) => s.includes("commits") || s.includes("active days"),
        ),
      )),
    );
    await studio.getByRole("button", { name: "Card", exact: true }).click();
    for (let j = 0; j < 5; j++) {
      await studio.getByLabel("Card theme").selectOption(String(j));
      cards.push(await image());
    }
  }
  assert.deepEqual(errors, []);
  assert(previewRequests > 0);
  await sheet("award-posters", posters, 5, 306, 544);
  await sheet("card-editions", cards, 5, 320, 500);
  await sheet("award-formats", formats, 2, 480, 480);
  await writeFile(out + "/sample-award.png", posters[0]);
  console.log(
    "10 synthetic project awards, 4 ratios with QR, privacy, preview fallback and 5 theme exports passed",
  );
} finally {
  await browser.close();
}
