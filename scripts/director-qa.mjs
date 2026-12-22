import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const root = process.env.DIRECTOR_DIR || "docs/phase4";
const cache = ".cache/director";
const ids = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18];
const mobile = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const browser = await chromium.launch({ channel: "msedge" });
const errors = [];
const overflow = [];
await Promise.all([
  mkdir(root, { recursive: true }),
  mkdir(cache, { recursive: true }),
]);
const scene = (p, id) => p.locator('[data-slide="' + id + '"]');
const file = (id) => "scene-" + String(id).padStart(2, "0") + ".png";
const snap = async (p, path) => {
  await p.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  });
  await p.screenshot({ path, animations: "disabled" });
};
async function sheet(files, name, w, h, n) {
  const inputs = await Promise.all(
    files.map(async (f, i) => ({
      input: await sharp(f).resize(w, h, { fit: "contain" }).png().toBuffer(),
      left: 8 + (i % n) * (w + 8),
      top: 8 + Math.floor(i / n) * (h + 8),
    })),
  );
  await sharp({
    create: {
      width: n * (w + 8) + 8,
      height: Math.ceil(files.length / n) * (h + 8) + 8,
      channels: 3,
      background: "#211927",
    },
  })
    .composite(inputs)
    .png()
    .toFile(root + "/" + name + ".png");
}
async function page(viewport, record = false) {
  const context = await browser.newContext({
    baseURL,
    viewport,
    isMobile: viewport.width <= 430,
    hasTouch: true,
    reducedMotion: record ? "no-preference" : "reduce",
    recordVideo: record ? { dir: cache, size: viewport } : undefined,
  });
  const p = await context.newPage();
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
}
async function check(p, label) {
  const result = await p.evaluate(() => {
    const stage = document.querySelector(".stage").getBoundingClientRect();
    const nodes = [
      ...document.querySelectorAll(
        ".stage button,.stage a,.stage h1,.story>footer button,.intro-name,.stage [data-interactive] input",
      ),
    ];
    return nodes.flatMap((el) => {
      const r = el.getBoundingClientRect();
      if (
        !r.width ||
        !r.height ||
        el.closest("[aria-hidden=true]") ||
        getComputedStyle(el).visibility === "hidden"
      )
        return [];
      if (
        r.left >= -2 &&
        r.right <= innerWidth + 2 &&
        r.top >= stage.top - 2 &&
        r.bottom <= (el.closest("footer") ? innerHeight : stage.bottom) + 2
      )
        return [];
      return [
        {
          name: el.innerText.slice(0, 70),
          x: r.x,
          y: r.y,
          width: r.width,
          height: r.height,
        },
      ];
    });
  });
  if (result.length)
    overflow.push({ label, viewport: p.viewportSize(), result });
}
async function award(p) {
  const skip = p.locator(".skipAward");
  await skip.or(p.locator(".awardInfo")).first().waitFor();
  if (await skip.isVisible())
    await skip.click({ timeout: 1200 }).catch(() => {});
  await p.locator(".awardInfo").waitFor();
}
async function opened(p) {
  const pack = p.locator('.gw-pack[data-ready="true"]');
  await pack.waitFor();
  await pack.getByText("Skip reveal", { exact: true }).click();
  await p.locator('.gw-pack[data-state="open"]').waitFor();
}
async function wheel(p) {
  const stage = p.locator(".stage");
  await stage.evaluate((el) => {
    for (let i = 0; i < 10; i++)
      el.dispatchEvent(new WheelEvent("wheel", { bubbles: true, deltaY: 28 }));
  });
  await scene(p, 2).waitFor();
  await p.waitForTimeout(300);
  await stage.dispatchEvent("wheel", { deltaY: 120, ctrlKey: true });
  await stage.dispatchEvent("wheel", { deltaX: 320, deltaY: 120 });
  await p.waitForTimeout(100);
  assert.equal(await scene(p, 2).count(), 1);
  await p.keyboard.press("ArrowLeft");
  await scene(p, 1).waitFor();
}
async function traverse(kind, viewport) {
  const dir = root + "/" + kind;
  await mkdir(dir, { recursive: true });
  const p = await page(viewport);
  await p.goto("/?demo=1");
  await scene(p, 1).waitFor();
  if (kind === "desktop") await wheel(p);
  for (const id of ids) {
    await scene(p, id).waitFor();
    if (id === 5) await award(p);
    if (id === 18) await opened(p);
    if (id === 19) await p.locator(".musicScene a[download]").waitFor();
    await snap(p, dir + "/" + file(id));
    await check(p, id);
    if (id === 5) {
      await p.getByRole("button", { name: "Why this project?" }).click();
      const reasons = p.locator(".awardReasons");
      await reasons.waitFor();
      await reasons.dispatchEvent("wheel", { deltaY: 180 });
      await p.waitForTimeout(150);
      assert.equal(await scene(p, 5).count(), 1);
      await snap(p, dir + "/why.png");
      await p.getByRole("button", { name: "Back", exact: true }).click();
    }
    if (id !== 18) await p.keyboard.press("ArrowRight");
  }
  await p.keyboard.press("Home");
  await scene(p, 1).waitFor();
  await p.context().close();
  await sheet(
    ids.map((id) => dir + "/" + file(id)),
    kind,
    ...(kind === "desktop" ? [448, 280, 4] : [260, 563, 5]),
  );
  console.log(kind, "19 reduced-motion scene captures and contact sheet");
}
async function fixture() {
  const p = await page(mobile);
  const owner = "MixedCase" + "W".repeat(30);
  const name = "LongName" + "W".repeat(92);
  const fullName = owner + "/" + name;
  const winner = {
    owner,
    name,
    fullName,
    id: "fixture",
    visibility: "PUBLIC",
    commits: 12,
    days: 3,
    months: 1,
    stars: 0,
    forks: 0,
    language: "TypeScript",
    url: "https://github.com/" + fullName,
    image: "https://opengraph.githubassets.com/fixture/" + fullName,
  };
  const awardData = {
    winner,
    year: 2026,
    nominees: [winner],
    title: "Project spotlight",
    coverage: 0.75,
    confidence: "medium",
    points: { commits: 100 },
    eligible: 1,
    missing: ["releases"],
    reasons: ["This public project earned 12 commit credits across 3 days."],
    external: false,
  };
  const data = {
    username: owner,
    year: 2026,
    months: [12, ...Array(11).fill(0)],
    daily: [4, 4, 4, ...Array(362).fill(0)],
    streak: 3,
    activeDays: 3,
    repoCount: 1,
    repo: fullName,
    language: null,
    commits: 12,
    prs: 0,
    reviews: 0,
    issues: 0,
    hour: null,
    award: awardData,
  };
  let failed = false;
  await p.route("https://opengraph.githubassets.com/**", (r) => {
    failed = true;
    return r.abort();
  });
  await p.route("**/api/recap?*", (r) => r.fulfill({ json: data }));
  await p.goto("/?user=" + owner);
  await scene(p, 1).waitFor();
  const files = [];
  const sizes = [{ width: 320, height: 568 }, mobile, desktop];
  for (const size of sizes) {
    await p.setViewportSize(size);
    const path = root + "/long-user-" + size.width + ".png";
    await snap(p, path);
    await check(p, "long user");
    assert((await p.locator(".intro-name").innerText()).includes(owner));
    files.push(path);
  }
  for (let i = 0; i < 15 && !(await scene(p, 5).count()); i++) {
    await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(100);
  }
  await award(p);
  await p.locator(".awardPrint").getByText("Generated poster").waitFor();
  assert(failed, "preview failure was exercised");
  assert.equal(await p.locator(".awardInfo h1").textContent(), name);
  for (const size of sizes) {
    await p.setViewportSize(size);
    const path = root + "/missing-preview-" + size.width + ".png";
    await snap(p, path);
    await check(p, "long project");
    files.push(path);
  }
  await sheet(files, "long-names", 350, 565, 3);
  await p.context().close();
  console.log(
    "39-character login, 100-character repository and blocked preview",
  );
}
async function journey(viewport = mobile, filename = "journey") {
  const p = await page(viewport, true);
  const video = p.video();
  await p.goto("/?demo=1");
  for (const id of ids) {
    await scene(p, id).waitFor();
    if (id === 5) {
      await p.locator('.awards[data-phase="2"]').waitFor();
      const envelope = p.locator(".envelope");
      const box = await envelope.boundingBox();
      assert(box);
      await p.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.55);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.55, {
        steps: 8,
      });
      await p.mouse.up();
      await p.locator(".awardInfo").waitFor();
      await p.waitForTimeout(5000);
      await p.keyboard.press("ArrowLeft");
      await scene(p, 15).waitFor();
      await p.keyboard.press("ArrowRight");
      await p.locator(".skipAward").click();
      await p.locator(".awardInfo").waitFor();
    }
    if (id === 18) {
      await p.locator('.gw-pack[data-ready="true"]').waitFor();
      await p.waitForTimeout(1000);
      await p.locator(".gw-pack .unseal").tap();
      await p.locator('.gw-pack[data-state="open"]').waitFor();
    }
    await p.waitForTimeout(id === 1 || id === 17 || id === 18 ? 3400 : 2300);
    if (id !== 18) {
      if (viewport.width < 500) {
        const x = 23;
        await p.mouse.move(x, 575);
        await p.mouse.down();
        await p.mouse.move(x, 270, { steps: 9 });
        await p.mouse.up();
        await p.waitForTimeout(140);
        if (await scene(p, id).count()) await p.keyboard.press("ArrowDown");
      } else await p.keyboard.press("ArrowDown");
    }
  }
  await p.context().close();
  await video.saveAs(root + "/" + filename + ".webm");
  await video.delete();
  console.log("Silent Playwright journey, swipe opening and skip");
}
try {
  const only = process.env.QA_ONLY;
  if (only === "wide") await journey(desktop, "desktop");
  if (!only || only === "mobile") await traverse("mobile", mobile);
  if (!only || only === "desktop") await traverse("desktop", desktop);
  if (!only || only === "fixture") await fixture();
  if ((!only || only === "journey") && process.env.QA_RECORD !== "0")
    await journey();
  assert.deepEqual(errors, []);
  assert.deepEqual(overflow, []);
} finally {
  await writeFile(
    cache + "/audit-" + (process.env.QA_ONLY || "all") + ".json",
    JSON.stringify({ overflow, errors }, null, 2),
  );
  await browser.close();
}
