import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import jsQR from "jsqr";

const baseURL = new URL(process.env.BASE_URL || "http://127.0.0.1:3000").origin;
const out = process.env.SCREENSHOT_DIR || "docs/phase3";
const users = [
  "Ali-HF",
  "a",
  "WideW".repeat(7) + "WWWW",
  "TinyTree",
  "koi",
  "Binary-Fox",
  "lumen",
  "Lola",
  "JuneK",
  "Helix",
  "seafoam",
  "jayK",
  "Ada-42",
  "Birch",
  "river",
  "dev-Eli",
  "Slate",
  "Kit",
  "Hazel",
  "Sol",
];
const languages = [
  "TypeScript",
  "Rust",
  "Python",
  "Ruby",
  "Shell",
  "Go",
  "C++",
  "Swift",
  "Kotlin",
  "Dart",
  "JavaScript",
  "PHP",
  "Lua",
  "Java",
  "C#",
  "HTML",
];

function profile(username, i) {
  const empty = i === 1;
  const months = Array(12).fill(0),
    weekdays = Array(7).fill(0);
  let streak = 0,
    run = 0;
  const daily = Array.from({ length: 365 }, (_, j) => {
    const date = new Date(Date.UTC(2026, 0, j + 1));
    const count =
      empty || (j * 31 + i) % 29 > i + 4 ? 0 : 1 + ((j * 17 + i) % (8 + i));
    months[date.getUTCMonth()] += count;
    weekdays[date.getUTCDay()] += count;
    streak = Math.max(streak, (run = count ? run + 1 : 0));
    return count;
  });
  const commits = daily.reduce((a, b) => a + b);
  const prs = empty ? 0 : i * 2,
    issues = empty ? 0 : i,
    reviews = empty ? 0 : i * 3;
  const language = empty ? null : languages[i % languages.length];
  return {
    username,
    year: 2026,
    displayName: empty ? undefined : i ? "Developer " + i : "Ali",
    commits,
    contributions: commits + prs + issues + reviews,
    prs,
    issues,
    reviews,
    daily,
    months,
    weekdays,
    streak,
    activeDays: daily.filter(Boolean).length,
    language,
    languages: language ? { [language]: commits } : {},
    repo: empty ? null : username + "/main",
    repoCount: empty ? 0 : i + 1,
    hour: empty ? null : i % 2 === 0 ? 2 : (i + 7) % 24,
    sampleSize: empty ? 0 : 100,
    stars: empty ? 0 : i * i,
  };
}

async function scan(png, side = 1) {
  // Crop to the lower right of a standalone card (or the back of a two-up sheet).
  const image = sharp(png);
  const { width, height } = await image.metadata();
  const raw = await image
    .extract({
      left: Math.floor(width - (width * 0.3625) / side),
      top: Math.floor(height * 0.722),
      width: Math.floor((width * 0.309375) / side),
      height: Math.floor(height * 0.198),
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return jsQR(new Uint8ClampedArray(raw.data), raw.info.width, raw.info.height)
    ?.data;
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", args:["--disable-accelerated-2d-canvas"] });
try {
  const page = await browser.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const records = users.map(profile);
  await page.route("**/api/recap*", (r) =>
    r.fulfill({
      json: records.find(
        (d) =>
          d.username ===
          new URL(r.request().url()).searchParams.get("username"),
      ),
    }),
  );
  const pack = page.locator(".gw-pack"),
    card = pack.locator(".unseal");
  const open = page.locator('.gw-pack[data-state="open"]');
  const snap = (name) =>
    page.screenshot({
      path: out + "/" + name + ".png",
      animations: "disabled",
    });
  const bytes = async (c) =>
    Buffer.from(
      await c.evaluate((el) => el.toDataURL().split(",")[1]),
      "base64",
    );
  async function visit(username) {
    console.log("Testing", username);
    if (page.url() === "about:blank") await page.goto("/?user=" + username);
    else {
      await page.getByRole("button", { name: "Close story" }).click();
      await page.getByLabel("GitHub username").fill(username);
      await page.getByLabel("GitHub username").press("Enter");
    }
    await page.locator('[data-slide="1"]').waitFor();
    await page.keyboard.press("End");
    await page.locator('.gw-pack[data-ready="true"]').waitFor();
    assert.equal(await page.locator(".foilError").count(), 0);
  }
  async function visible() {
    const stage = await page.locator(".stage").boundingBox();
    const trading = await page.locator(".trading").boundingBox();
    assert(
      trading.y >= stage.y - 1 &&
        trading.y + trading.height <= stage.y + stage.height + 1,
      JSON.stringify({ stage, trading }),
    );
    for (const el of await page
      .locator(".gw-pack button,.sceneActions>*")
      .all()) {
      const box = await el.boundingBox();
      const { width, height } = page.viewportSize();
      assert(
        box &&
          box.x >= -1 &&
          box.y >= -1 &&
          box.x + box.width <= width + 1 &&
          box.y + box.height <= height + 1,
        JSON.stringify([await el.getAttribute("class"), box, width, height]),
      );
    }
  }
  const tiles = [];
  for (const [i, user] of users.entries()) {
    await visit(user);
    if (!i) {
      await snap("pack");
      const box = await card.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, {
        steps: 5,
      });
      await page.mouse.up();
      await page.locator('.gw-pack[data-state="opening"]').waitFor();
      await open.waitFor();
      await snap("front");
      await pack.getByText("Replay reveal").tap();
      await pack.getByText("Skip reveal").tap();
    } else await card.tap();
    await open.waitFor();
    if (!i) await visible();
    await card.tap();
    await page.locator('.gw-pack[data-face="back"]').waitFor();
    if (!i) await snap("back");
    const canvases = pack.locator("canvas");
    const png = await bytes(canvases.first());
    assert.equal(
      await scan(await bytes(canvases.last())),
      baseURL + "/?user=" + user,
    );
    const input = await sharp(png).resize(288, 450).png().toBuffer();
    assert(!tiles.some((t) => input.equals(t.input)));
    tiles.push({
      input,
      left: 12 + (i % 5) * 300,
      top: 12 + Math.floor(i / 5) * 462,
    });
    if (!i) await page.emulateMedia({ reducedMotion: "reduce" });
  }
  await sharp({
    create: { width: 1512, height: 1860, channels: 3, background: "#15131c" },
  })
    .composite(tiles)
    .png()
    .toFile(out + "/contact-sheet.png");
  await visit(users[0]);
  await card.tap();
  assert.equal(await pack.getAttribute("data-state"), "open");
  assert(
    tiles[0].input.equals(
      await sharp(await bytes(pack.locator("canvas").first()))
        .resize(288, 450)
        .png()
        .toBuffer(),
    ),
    "deterministic redraw",
  );
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await visible();
    if (width === 1440) await snap("desktop-card");
    if (width === 844) await snap("landscape-card");
  }
  await page.getByRole("button", { name: "Save my card", exact: true }).click();
  const studio = page.locator(".studio");
  async function download(side) {
    await studio.getByRole("button", { name: side, exact: true }).click();
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      studio.getByText(/Save PNG/).click(),
    ]);
    const png = await readFile(await file.path());
    const { width, height } = await sharp(png).metadata();
    assert.deepEqual([width, height], [side === "Both" ? 2304 : 1152, 1800]);
    return png;
  }
  const link = baseURL + "/?user=" + users[0];
  assert.equal(await scan(await download("Front")), undefined);
  assert.equal(await scan(await download("Back")), link);
  assert.equal(await scan(await download("Both"), 2), link);
  await studio.getByText("Export privacy").click();
  for (const label of [
    "Hide avatar",
    "Hide display name",
    "Hide roast",
    "Hide repository names",
    "Hide QR code",
  ])
    await studio.getByLabel(label).check();
  assert.equal(await scan(await download("Back")), undefined);
  assert.deepEqual(errors, []);
  console.log(
    "20 cards and QR payloads, repeat rendering, opening, swipe, replay, skip, tap, reduced motion, viewports and private/two-sided downloads passed.",
  );
} finally {
  await browser.close();
}
