import test from "node:test";
import assert from "node:assert/strict";
import { H, initial, worlds, site, start } from "../src/data.ts";
import { run, jump, sync, order, values } from "../src/engine.ts";
import { flux, pay } from "../src/economy.ts";
import { restore, write, read } from "../src/save.ts";
import { celsiusToK, oxygen, radiated, splitWater } from "../src/science.ts";
const pressure = () => {
  const g = initial(0, 0, 0);
  g.sites.push(site(3, 0));
  g.rules.push({ key: 2, above: true, target: 55125 });
  return g;
};
for (const mode of ["open", "closed", "suspended"]) {
  test("55125 Pa exact +24h " + mode, () => {
    let g = pressure();
    if (mode === "open") for (let t = 0; t < 270000; t += 793) sync(g, t);
    if (mode === "suspended") sync(g, 54779);
    if (mode !== "open") g = restore(JSON.stringify(g));
    sync(g, 270000 + 24 * H);
    assert.equal(g.t, 4.5 * H);
    assert.equal(g.p, 55125 * H);
    assert(g.paused);
    const state = values(g);
    sync(g, 48 * H);
    assert.deepEqual(state, values(g));
  });
}
test("real deadline 18:35 Paris and travel", () => {
  const t = Date.parse("2026-12-17T14:00:00+01:00"),
    g = initial(0, 0, t);
  g.deadline = Date.parse("2026-12-17T18:35:00+01:00");
  process.env.TZ = "Asia/Tokyo";
  sync(g, t + 24 * H);
  assert.equal(g.t, 275 * H);
  assert(g.paused);
});
test("calendar, leap day and speed", () => {
  const g = initial(2, 0, 0);
  g.speed = 3600;
  g.until = Date.UTC(2028, 1, 29) - start(2);
  sync(g, 30 * H);
  assert.equal(g.t, g.until || Date.UTC(2028, 1, 29) - start(2));
  assert(g.paused);
});
test("backwards clock", () => {
  const g = initial(0, 0, 100);
  sync(g, 90);
  assert(g.paused);
  assert.equal(g.t, 0);
});
test("first stop with AND/OR", () => {
  for (const any of [true, false]) {
    const g = pressure();
    g.any = any;
    g.rules.push({ key: 4, above: true, target: 90 });
    g.until = 7 * H;
    run(g, 9 * H);
    assert.equal(g.t, (any ? 2 : 4.5) * H);
  }
});
test("auto hysteresis and segmented integration", () => {
  const g = pressure();
  g.rules = [];
  Object.assign(g.sites[3], { auto: true, key: 2, low: 54000, high: 55200 });
  const copy = structuredClone(g);
  run(g, 10 * H);
  for (let i = 0; i < 1000; i++) run(copy, (10 * H) / 1000);
  assert.deepEqual(copy, g);
  assert.equal(g.p / H, 55200);
  assert(!g.sites[3].on);
});
test("save migration, corrupted write and invalid import", () => {
  const g = pressure();
  assert.equal(restore(JSON.stringify({ ...g, v: 0 })).v, 1);
  assert.throws(() => restore('{"v":99}'));
  assert.throws(() => restore(JSON.stringify({ ...g, w: -1 })));
  const m = new Map(),
    storage = { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) };
  write("x", g, storage);
  write("x", g, storage);
  m.set("x", "{");
  assert.deepEqual(read("x", storage), g);
});
test("budget, electricity and partial pressure", () => {
  const g = initial();
  assert.equal(flux(g).power + 24 + 18, 125);
  assert.equal(oxygen(100000), 21000);
  const before = g.money;
  run(g, H);
  assert.equal(g.money - before, (48 + 28 - 19) * H);
  assert(!pay(g, 1e9));
});
test("reference parameters and isolated science helpers", () => {
  assert.deepEqual(
    worlds.slice(0, 3).map((w) => w.g),
    [3.7, 1.6, 9.8],
  );
  assert.equal(celsiusToK(0), 273.15);
  assert(Math.abs(radiated(300) - 459.3) < 0.1);
  for (const kg of [0, 1, 9, 1e6]) {
    const a = splitWater(kg);
    assert.equal(a.hydrogen + a.oxygen, kg);
  }
});
test("offline operations, incident, pause and completion", () => {
  const g = initial();
  order(g, ~0);
  g.rules = [{ key: 7, above: true, target: 1 }];
  jump(g, 24 * H);
  assert.equal(g.t, 5 * H);
  assert.deepEqual(g.tech, [0]);
  assert(g.paused);
  order(g, 3);
  g.rules = [{ key: 6, above: true, target: 1 }];
  jump(g, 24 * H);
  assert.equal(g.t, 11 * H);
  g.rules = [{ key: 8, above: true, target: 1 }];
  jump(g, 100 * H);
  assert.equal(g.t, 72 * H);
});
for (let w = 0; w < 4; w++)
  for (let d = 0; d < 3; d++)
    test("victory " + w + "/" + d, () => {
      const g = initial(w, d);
      function buy(id: number) {
        const q = order(g, id, 0, -1, false);
        let waits = 0;
        while (g.money / H < q.cost && waits++ < 200) jump(g, 6 * H);
        assert.equal(order(g, id).error, "");
        jump(g, q.hours * H);
      }
      buy(0);
      buy(~0);
      buy(~2);
      buy(2);
      buy(1);
      if (w < 2) buy(3);
      buy(5);
      jump(g, 200 * H);
      assert(pay(g, 2500));
      g.cities.push({ name: "B", lat: 0, lon: 1 });
      jump(g, 5 * H);
      assert(g.won, JSON.stringify(values(g)));
    });
test("five years and bounds", () => {
  const g = initial();
  run(g, 5 * 365 * 24 * H);
  assert(values(g).every(Number.isFinite));
  assert.equal(g.history.length, 120);
  assert.equal(g.logs.length, 40);
});
import { shellMass, moxie } from "../src/science.ts";
test("CO₂ mass balance and pressure scale", () => {
  const a = moxie(24, 12);
  assert.equal(a.coKg + a.oxygenKg, a.feedKg);
  assert.equal(moxie(1, 1).oxygenKg, 0.012);
  assert(shellMass(1, 3396000, 3.7) > 3.9e13);
});
test("relief event depends on stocks", () => {
  const g = initial();
  g.water = 0;
  run(g, 36 * H);
  assert(g.logs.some((a) => a[1].includes("600 kg")));
});
test("real pause to the millisecond", () => {
  const g = initial(1, 1, 7);
  g.deadline = 77493;
  sync(g, 18 * H);
  assert.equal(g.t, (77493 - 7) * 60);
  assert(g.paused);
});
test("Earth uses percentage points at start and thermal crossing", () => {
  const g = initial(2);
  assert.equal(values(g)[10], 15);
  g.sites.push(site(5, 0));
  g.rules.push({ key: 10, target: 14.95, above: false });
  run(g, 6 * H);
  assert.equal(g.t, 2.5 * H);
  assert.equal(values(g)[10], 14.95);
});
test("Earth 2090 is a separate hypothesis", () => {
  assert.equal(values(initial(3))[10], 19);
});
