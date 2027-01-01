import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--no-proxy-server"],
});
try {
  for (const width of [1440, 390, 360]) {
    const p = await browser.newPage({
      viewport: { width, height: 840 },
      hasTouch: width < 500,
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const hit = async (s) => (width < 500 ? p.tap(s) : p.click(s));
    await p.goto("file://" + process.cwd() + "/Exogenesis-V0.5.html");
    if (width === 390) {
      await p.evaluate(() => localStorage.setItem("exo.lang", "en"));
      await p.reload();
    }
    async function enter() {
      await p.waitForSelector(".brand");
      if (!(await p.isVisible("[data-course]"))) await hit(".brand");
      await hit("[data-course]");
    }
    await enter();
    await hit('[data-pick="2"]');
    assert(await p.isVisible(".cropSchool .good"));
    for (let i = 0; i < 6; i++) {
      if (i === 3) {
        await p.reload();
        await enter();
      }
      await hit(
        '[data-pick="' + ((i === 1 || i === 5) && width === 390 ? 2 : 1) + '"]',
      );
      if (i === 1) await p.screenshot({ path: "/tmp/farm" + width + ".png" });
    }
    await p.waitForSelector(".cropSchool h3.good");
    assert(
      await p
        .locator(".cropSchool")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await hit(".cropSchool button:last-child");
    await hit("[data-tutorial-id=sandbox]");
    await hit("[data-bio]");
    await p.waitForSelector(".modal .farmMeters");
    await p.screenshot({ path: "/tmp/garden" + width + ".png" });
    assert(
      await p
        .locator(".modal")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
