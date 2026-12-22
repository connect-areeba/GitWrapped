import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
try {
  const baseURL = process.env.BASE_URL || "http://127.0.0.1:3701";
  const p = await b.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const c = await p.context().newCDPSession(p);
  await p.goto("/");
  const manifest = await (await p.request.get("/manifest.webmanifest")).json();
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons)
    assert.equal((await p.request.get(icon.src)).status(), 200);
  assert(await p.locator("link[rel=apple-touch-icon]").count());
  await p.locator(".installApp>button").click();
  await p.getByRole("dialog", { name: "Install GitWrapped" }).waitFor();
  await p.getByRole("button", { name: "Done", exact: true }).click();
  await p.locator(".hint button").tap();
  await p.locator("[data-slide='1']").waitFor();
  const touch = (type, y) =>
    c.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 85, y }] : [],
    });
  await touch("touchStart", 580);
  await touch("touchMove", 510);
  await p.locator(".peek").waitFor();
  await touch("touchCancel");
  await p.locator('.stage[data-motion="rest"]').waitFor();
  await touch("touchStart", 570);
  for (const y of [510, 460, 380, 300]) await touch("touchMove", y);
  await touch("touchEnd");
  await p.locator("[data-slide='2']").waitFor();
  await p.keyboard.press("PageUp");
  await p.locator("[data-slide='1']").waitFor();
  await p.keyboard.press("Space");
  await p.getByRole("button", { name: "Play", exact: true }).waitFor();
  await p.keyboard.press("Space");
  const snap = await p.locator(".story").ariaSnapshot();
  assert.match(snap, /Previous scene/);
  assert.match(snap, /Next scene/);
  assert.match(snap, /Story menu/);
  await c.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { top: 47, bottom: 34, left: 0, right: 0 },
  });
  for (const height of [844, 695, 776, 844]) {
    await p.setViewportSize({ width: 390, height });
    const { top, bottom, small } = await p.evaluate(() => ({
      top: document.querySelector(".story>header").getBoundingClientRect().top,
      bottom: document.querySelector(".story>footer").getBoundingClientRect()
        .bottom,
      small: [
        ...document.querySelectorAll(
          ".story>header button,.story>footer button",
        ),
      ].filter((el) => el.clientHeight < 44 || el.clientWidth < 44).length,
    }));
    assert(
      top >= 47 && bottom <= height - 34,
      JSON.stringify({ top, bottom, height }),
    );
    assert.equal(small, 0);
  }
  await p.screenshot({
    path: (process.env.SCREENSHOT_DIR || "docs/phase5") + "/safe.png",
  });
  await p.getByRole("button", { name: "Story menu" }).tap();
  for (const value of ["low", "medium", "high"]) {
    await p.getByLabel("Visual quality").selectOption(value);
    assert.equal(await p.locator(".stage").getAttribute("data-quality"), value);
  }
  await p.getByRole("button", { name: "Back to story" }).click();
  await p.keyboard.press("Escape");
  await p.locator(".lookup").waitFor();
  console.log(
    "Manifest, install instructions, touch drag, cancel, swipe, keys, accessibility tree, safe areas, dynamic viewport, quality passed",
  );
} finally {
  await b.close();
}
