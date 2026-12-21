import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  await mkdir(process.env.SCREENSHOT_DIR || "docs/qa", { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1300, height: 670 },
  });
  await page.goto(
    (process.env.BASE_URL || "http://127.0.0.1:3000") + "/mascots",
  );
  await page.waitForSelector("figure", { timeout: 12000 });
  assert.equal(await page.locator("figure").count(), 18);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode()));
  });
  await page.screenshot({
    path: (process.env.SCREENSHOT_DIR || "docs/qa") + "/mascots.png",
    fullPage: true,
  });
} finally {
  await browser.close();
}
