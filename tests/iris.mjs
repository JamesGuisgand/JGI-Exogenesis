import { chromium } from "playwright-core";
import { steps } from "../src/tutorial/engine.ts";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--no-proxy-server"],
});
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: width === 390,
    });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    p.setDefaultTimeout(5000);
    const hit = async (l) => (width === 390 ? l.tap() : l.click()),
      btn = (id) => p.locator('[data-tutorial-id="' + id + '"]');
    await p.goto("file://" + process.cwd() + "/Exogenesis-V0.4.1.html");
    await p.screenshot({ path: "/tmp/menu" + width + ".png" });
    await hit(btn("start"));
    await p.waitForTimeout(500);
    await p.screenshot({ path: "/tmp/iris" + width + ".png" });
    const b = await p.locator("canvas").boundingBox(),
      x = b.x + 0.69 * b.width,
      y = b.y + 0.31 * b.height;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 18, y + 12, { steps: 4 });
    await p.mouse.up();
    await hit(p.locator(".zoom button").first());
    await hit(p.locator(".pin").first());
    for (const [, id] of steps) {
      console.log(width, id);
      if (id === "quiz") {
        await hit(btn("quiz1"));
        await p.locator("[role=alert]").waitFor();
      }
      if (id === "electro") {
        await p.reload();
        await p.locator(".irisBox").waitFor();
      }
      if (id === "phase") {
        await hit(btn("phase0"));
        await p.locator("[role=alert]").waitFor();
        await p.getByLabel("Pa", { exact: true }).press("End");
      }
      if (id === "moxie" || id === "phase")
        await p.screenshot({ path: "/tmp/" + id + width + ".png" });
      await hit(btn(id + "0"));
    }
    await hit(btn("finish"));
    await p.waitForSelector(".irisBox", { state: "detached" });
    assert.deepEqual(errors, []);
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    console.log(width, "IRIS OK");
    await p.close();
  }
} finally {
  await browser.close();
}
