import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const errors = [];
const shotDir = process.env.SCREENSHOT_DIR || "docs";

async function verify(mobile) {
  const name = mobile ? "mobile" : "desktop";
  const context = await browser.newContext({
    baseURL,
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 960 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  // Keep the user's real clipboard untouched and capture the generated share URL.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text) {
          window.copiedLink = text;
        },
      },
    });
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (
      response.status() >= 400 &&
      response.request().resourceType() === "image"
    )
      errors.push(response.url());
  });
  const shot = async (suffix, fullPage = false) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `${shotDir}/${name}${suffix}.png`,
      fullPage,
      animations: "disabled",
    });
  };
  await page.goto("/");
  await page.locator(".gw-trading-card a[href]").first().waitFor();
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + " horizontal overflow",
  );
  await shot("", true);
  const field = page.locator("input[name=username]");
  await field.fill("invalid--user");
  await field.press("Enter");
  await page.locator(".lookup [role=alert]").waitFor();
  await field.fill("");
  const dialog = page.getByRole("dialog");
  const button = (name) => dialog.getByRole("button", { name });
  await page
    .getByText(/play demo/i)
    .first()
    .click();
  await dialog.waitFor();
  await dialog.getByText("DEMO", { exact: true }).waitFor();
  await shot("-story");
  await button(/copy link/i).click();
  await button(/copied/i).waitFor();
  const link = await page.evaluate(() => window.copiedLink);
  assert.equal(new URL(link).searchParams.get("demo"), "1");
  if (mobile) {
    const stage = dialog.locator(".gw-stage");
    await stage.dispatchEvent("touchstart", {
      touches: [{ identifier: 1, clientX: 270, clientY: 200 }],
    });
    await stage.dispatchEvent("touchend", {
      changedTouches: [{ identifier: 1, clientX: 45, clientY: 200 }],
    });
  } else await page.keyboard.press("ArrowRight");
  await dialog.locator('[aria-current="step"][aria-label="Rhythm"]').waitFor();
  await button("Previous slide").click();
  for (let i = 0; i < 6; i++) {
    await dialog.locator(`[data-slide="${i}"]`).waitFor();
    assert(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      name + " slide overflow " + i,
    );
    if (i > 0 && i < 5) await shot("-slide-" + i);
    if (i < 5) await button(/next/i).click();
  }
  const save = dialog.locator(".gw-trading-card a[href]");
  await save.waitFor();
  await shot("-card");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    save.click(),
  ]);
  assert.match(download.suggestedFilename(), /demo.*\.png$/i);
  const png = await readFile(await download.path());
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1020, 1608]);
  await button(/done/i).click();
  await dialog.waitFor({ state: "hidden" });
  await page.goto(link);
  await dialog.waitFor();
  await button("Persona").click();
  await dialog.locator('[data-slide="4"]').waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  const username = page.locator('input[name="username"]');
  await username.fill("invalid--user");
  await username.press("Enter");
  await page.locator("main [role=alert]").waitFor();
  console.log(name, "demo, navigation, sharing and PNG passed");
  if (!mobile && !process.env.SKIP_LIVE) {
    await username.fill("connect-areeba");
    const [response] = await Promise.all([
      page.waitForResponse((r) => new URL(r.url()).pathname === "/api/recap", {
        timeout: 60000,
      }),
      username.press("Enter"),
    ]);
    assert.equal(response.status(), 200, "Live GitHub lookup failed");
    const recap = await response.json();
    assert.equal(recap.username.toLowerCase(), "connect-areeba");
    assert.equal(
      recap.months.reduce((a, b) => a + b, 0),
      recap.commits,
    );
    await dialog.waitFor();
    await button("Your card").click();
    await save.waitFor();
    await button("Close story").click();
    await dialog.waitFor({ state: "hidden" });
    console.log("Live GitHub recap passed");
  }
  await context.close();
}

try {
  await mkdir(shotDir, { recursive: true });
  await Promise.allSettled([verify(false), verify(true)]).then((results) => {
    for (const result of results)
      if (result.status === "rejected") errors.push(result.reason);
  });
  if (errors.length)
    throw new AggregateError(errors, "Browser verification failed");
} finally {
  await browser.close();
}
