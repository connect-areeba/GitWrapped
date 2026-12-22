import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3801";
for (const type of [chromium, webkit, firefox]) {
  const b = await type.launch(type === chromium ? { channel: "msedge" } : {});
  try {
    const p = await b.newPage({
      baseURL,
      reducedMotion: "reduce",
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("/?demo=1");
    const check = async (id) => {
      await p.locator('[data-slide="' + id + '"]').waitFor({ timeout: 6000 });
      assert.equal(await p.locator(".stage>article").count(), 1);
      assert.equal(
        await p.locator(".timeline i[data-current=true]").count(),
        1,
      );
    };
    await check(1);
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [360, 800],
      [375, 667],
      [375, 812],
      [390, 844],
      [393, 852],
      [412, 915],
      [430, 932],
    ]) {
      await p.setViewportSize({ width, height });
      const y = Math.round(height * 0.42);
      const drag = async (a, b, dy = 0) => {
        await p.mouse.move(a, y);
        await p.mouse.down();
        await p.mouse.move(b, y + dy, { steps: 3 });
        await p.mouse.up();
      };
      await drag(width - 45, 55);
      await check(2);
      await drag(110, 110, 145);
      await drag(105, 220, 110);
      await p.locator(".stage").dispatchEvent("wheel", { deltaY: 270 });
      for (const key of ["ArrowDown", "ArrowUp", "PageUp", "PageDown"])
        await p.keyboard.press(key);
      await p.waitForTimeout(130);
      await check(2);
      await drag(45, width - 50);
      await check(1);
      await p.touchscreen.tap(width - 48, y);
      await check(2);
      await p.touchscreen.tap(48, y);
      await check(1);
    }
    assert.deepEqual(errors, []);
    console.log(
      type.name(),
      "9 viewports, taps, swipes, vertical, diagonal, page keys and wheel",
    );
    if (type === chromium) {
      await p.getByRole("button", { name: "Story menu" }).click();
      await p.getByLabel("Visual quality").selectOption("low");
      await p.getByRole("button", { name: "Back to story" }).click();
      let delayed = 0;
      await p.route("**/*.js*", async (r) => {
        delayed++;
        await p.waitForTimeout(1400);
        await r.continue();
      });
      await p.keyboard.press("End");
      await p
        .locator(".stage[data-motion=preparing]")
        .waitFor({ timeout: 3000 });
      await check(1);
      await p.waitForTimeout(400);
      await check(1);
      await p.locator(".gw-pack[data-ready=true]").waitFor();
      assert(delayed > 0);
      console.log(
        "Delayed scene preparation retained the opening card until final art loaded",
      );
    }
  } finally {
    await b.close();
  }
}
