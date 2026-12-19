import { chromium } from "playwright-core";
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
    await p.goto(
      width === 390
        ? "http://127.0.0.1:8144/"
        : "file://" + process.cwd() + "/Exogenesis-V0.2.html",
    );
    await p.waitForSelector("canvas");
    await p.waitForTimeout(600);
    await p.screenshot({ path: "/tmp/" + width + ".png" });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (width === 390) {
      await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await p.context().setOffline(true);
      await p.reload();
      await p.waitForSelector("canvas");
      console.log("offline OK");
    }
    const click = async (locator) =>
      width === 390 ? locator.tap() : locator.click();
    await click(p.locator(".industryOpen"));
    await p.waitForSelector(".focus");
    await p.screenshot({ path: "/tmp/works" + width + ".png" });
    for (const i of [1, 3, 4, 2]) {
      await click(p.locator(".segments button").nth(i));
      assert(
        await p
          .locator(".modal")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
    }
    await p.getByLabel("Produit").selectOption("chip");
    await p.getByLabel("kg", { exact: true }).fill("2");
    await click(p.getByText("Commander", { exact: true }));
    await p.getByText("Annuler", { exact: true }).waitFor();
    await p.keyboard.press("Tab");
    await p.locator(".title button").focus();
    await p.keyboard.press("Enter");
    await p.locator("nav button").nth(5).click();
    await p.getByText("+ 30 j", { exact: true }).click();
    await p.locator(".title button").click();
    const st = await p.evaluate(() => JSON.parse(localStorage["jgi.exo.0"]));
    assert.equal(st.ind.imports.chip, 2000);
    assert(st.ind.produced > 0);
    await click(p.locator(".industryOpen"));
    await click(p.locator(".segments button").nth(1));
    await click(p.locator(".stockrow").nth(5));
    await p.locator("select").filter({ hasText: "Vital" }).selectOption("0");
    await p.locator(".title button").click();
    for (let i = 1; i < 8; i++) {
      await p.locator("nav button").nth(i).click();
      await p.locator(".title button").click();
    }
    await p.locator("nav button").nth(3).click();
    await p.locator("article .primary").first().click();
    await p.locator(".title button").click();
    await p.locator("nav button").nth(5).click();
    await p.getByText("+ 1 j", { exact: true }).click();
    await p.locator(".title button").click();
    await p.reload();
    await p.waitForSelector("canvas");
    assert.deepEqual(
      await p.evaluate(() => JSON.parse(localStorage["jgi.exo.0"]).tech),
      [0],
    );
    await p.locator("nav button").nth(6).click();
    await p.locator("input[type=file]").setInputFiles("demos/Mars.json");
    await p.waitForFunction(() => localStorage.getItem("exo.slot") === "1");
    await p.locator("nav button").nth(5).click();
    await p.getByText("+ 1 j", { exact: true }).click();
    await p.reload();
    await p.waitForSelector("canvas");
    const result = await p.evaluate(() =>
      JSON.parse(localStorage["jgi.exo.1"]),
    );
    assert.equal(result.p / 3600000, 55125);
    assert.equal(result.t / 3600000, 4.5);
    assert(result.paused);
    assert.deepEqual(errors, []);
    console.log(width, "OK");
    await p.close();
  }
} finally {
  await browser.close();
}
