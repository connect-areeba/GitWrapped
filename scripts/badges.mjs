import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(12000);
  await page.goto(
    (process.env.BASE_URL || "http://127.0.0.1:3000") + "/?demo=1",
  );
  for (const name of [/Scene list/, /Achievement unlocked/i, /View badges/i])
    await page.getByRole("button", { name }).click();
  const medals = page.locator(".medals button");
  await medals.first().waitFor();
  await page.waitForTimeout(1000);
  await mkdir(process.env.SCREENSHOT_DIR || "docs/qa", { recursive: true });
  console.log(
    await page
      .locator("dialog")
      .evaluateAll((ds) =>
        ds.map((d) => [
          d.className,
          d.open,
          d.matches(":modal"),
          d.getBoundingClientRect(),
          getComputedStyle(d).opacity,
        ]),
      ),
  );
  await page.screenshot({
    path: (process.env.SCREENSHOT_DIR || "docs/qa") + "/badge-gallery.png",
  });
  for (const item of [medals.first(), medals.last()]) {
    await item.click();
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('.medals a[download$=".png"][href]').click(),
    ]);
    const file = await readFile(await dl.path());
    assert.deepEqual(
      [file.readUInt32BE(16), file.readUInt32BE(20)],
      [1080, 1080],
    );
    console.log(dl.suggestedFilename());
  }
} finally {
  await browser.close();
}
