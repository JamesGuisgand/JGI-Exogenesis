import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, H, site } from "../src/data.ts";
import {
  balance,
  batch,
  recipes,
  total,
  allowed,
  ids,
} from "../src/chemistry.ts";
import { capacity, warehouse, levels } from "../src/ledger.ts";
import {
  buy,
  cancel,
  transfer,
  routeGas,
  quote,
  available,
} from "../src/trade.ts";
import { run, jump, sync, values, order } from "../src/engine.ts";
import { keys } from "../src/buildings.ts";
import { flux } from "../src/economy.ts";
const start = () => initial(4, 0, 0);
const condition = (g, key, target) =>
  g.rules.push({ key, above: true, target });
test("all recipes conserve mass and declared atoms", () => {
  for (const r of Object.values(recipes)) {
    const m = batch(r, 3);
    assert.equal(total(m.input), total(m.output));
    if (r.eq) balance(...r.eq);
    assert(Object.values(m.output).every(Number.isSafeInteger));
  }
  assert.throws(() => balance({ co2: 1 }, { fe: 1 }));
  assert.equal(allowed(recipes.arc, 1), false);
  assert(allowed(recipes.arc, 3));
});
test("MOXIE conserves unconverted input and exterior", () => {
  const g = start();
  run(g, H);
  const s = g.ind.stores[0].stock;
  assert.equal(s.co2, 4080);
  assert.equal(s.o2, 92880);
  assert.equal(s.co, 5040);
  assert.equal(g.ind.captured.co2, s.co2 + s.o2 - 90000 + s.co);
  assert.equal(g.p, 54000 * H);
  assert.equal(g.ind.injected.o2, 0);
  assert(routeGas(g, 0, "o2", 500, false));
  assert.equal(g.ind.air.o2, 500);
  assert.equal(s.o2, 92380);
  assert(!routeGas(g, 0, "co", 1, true));
  assert(routeGas(g, 0, "o2", 1000, true));
  assert.equal(g.p / H, 54080);
});
test("full store blocks both coproducts", () => {
  const g = start(),
    s = g.ind.stores[0].stock;
  s.co = capacity(g, 0, "co");
  run(g, H);
  assert.equal(s.o2, 90000);
  assert.equal(s.co2, 12000);
  assert.equal(g.ind.blocked, 1);
});
test("no feed or power means no batch", () => {
  const g = start();
  g.sites[4].on = false;
  run(g, H);
  assert.equal(g.ind.produced, 0);
  const h = start();
  h.sites[0].on = h.sites[3].on = false;
  run(h, H);
  assert.equal(h.ind.produced, 0);
});
test("priority and electric balance including battery", () => {
  const g = start(),
    s = g.ind.stores[0];
  run(g, H);
  g.sites[0].on = g.sites[3].on = false;
  run(g, H);
  assert.equal(s.feed, s.load + s.loss + s.battery + s.discard);
  assert.equal(g.sites[1].status, "OK");
  assert.equal(g.sites[5].status, "kW");
  run(g, 2 * H);
  assert.equal(g.sites[1].status, "kW");
});
test("inventory and price per split order, cancellation and quota", () => {
  const g = start(),
    l = g.ind.stores[0],
    money = g.money;
  const z = quote(g, 0, 2, "h2", 320000);
  assert.equal(z.price, 11520);
  assert.equal(z.freight, 960);
  assert.equal(z.n, 2);
  assert.equal(buy(g, 0, 2, "h2", 320000), "");
  assert.equal(g.money, money - z.cost * H);
  assert.equal(l.stock.h2, 0);
  assert.equal(
    g.ind.ships.reduce((v, x) => v + x.q, 0),
    320000,
  );
  for (const x of g.ind.ships) assert(cancel(g, x.id));
  assert.equal(g.money, money);
  assert.equal(available(g, 2), 4680000);
  assert(buy(g, 0, 1, "food", 5));
  assert(buy(g, 0, 2, "h2", -100));
});
test("delivery exact while away, no cargo before ETA", () => {
  const g = start();
  run(g, 34567);
  buy(g, 0, 2, "chip", 1000);
  condition(g, 11, 1);
  const eta = g.ind.ships[0].due;
  run(g, 144 * H - 1);
  assert.equal(g.ind.stores[0].stock.chip, 0);
  sync(g, 24 * H);
  assert(g.paused);
  assert.equal(g.t, eta);
  assert.equal(g.ind.stores[0].stock.chip, 1000);
});
test("warehouse transfer, export and bill on receipt", () => {
  const g = start();
  g.ind.stores.push(warehouse(1));
  g.cities.push({ ...g.cities[0], id: "c1" });
  assert(transfer(g, 0, 1, "o2", 10000));
  assert(!transfer(g, 1, 0, "o2", 10001));
  buy(g, 1, 1, "o2", 10000, true);
  assert.equal(g.ind.stores[1].stock.o2, 0);
  assert.equal(g.ind.trade, 0);
  run(g, 96 * H);
  assert.equal(g.ind.exports.o2, 10000);
  assert.equal(g.ind.trade, 77);
});
test("first stock threshold, automation and spent power", () => {
  const g = start(),
    i = 14 + ids.indexOf("o2");
  condition(g, i, 95);
  run(g, 8760 * H);
  assert.equal(g.t, 2 * H);
  assert(g.paused);
  Object.assign(g.sites[5], { auto: true, key: i, low: 91, high: 95 });
  jump(g, H);
  assert(!g.sites[5].on);
});
test("repeating order and arbitrary subdivisions", () => {
  const g = start();
  buy(g, 0, 1, "fe", 10000, false, true);
  const h = structuredClone(g);
  run(g, 900 * H);
  let left = 900 * H;
  while (left > 0) {
    const dt = Math.min(left, 2377889);
    run(h, dt);
    left -= dt;
  }
  assert.deepEqual(g, h);
  assert.equal(g.ind.imports.fe, 20000);
});
test("forecast on clone does not affect live game", () => {
  const g = start(),
    before = JSON.stringify(g),
    h = structuredClone(g);
  order(h, 15);
  jump(h, 24 * H);
  assert.equal(JSON.stringify(g), before);
  assert(h.ind.produced > 0);
});
test("nonnegative balances after long operation", () => {
  const g = start();
  run(g, 8760 * 2 * H);
  assert.equal(g.t, 8760 * 2 * H);
  assert(
    Object.values(g.ind.stores[0].stock).every(
      (q) => q >= 0 && Number.isSafeInteger(q),
    ),
  );
});
import { restore, encode, write } from "../src/save.ts";
import { readFileSync } from "node:fs";
for (const file of ["Mars", "Lune", "Terre", "Crise"])
  test("upgrade V1 " + file, () => {
    const raw = readFileSync("demos/" + file + ".json", "utf8"),
      g = restore(raw),
      m = new Map([["s", raw]]);
    assert.equal(g.v, 2);
    assert.equal(g.w, JSON.parse(raw).w);
    const store = { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) };
    write("s", g, store);
    write("s", g, store);
    assert.equal(m.get("s.original"), raw);
    assert.deepEqual(restore(encode(g)), g);
    m.set("s", '{"v":99}');
    assert.throws(() => write("s", g, store));
    assert.equal(m.get("s"), '{"v":99}');
  });
test("industrial save, shipment, active research and stable identifiers", () => {
  const g = start();
  run(g, 7 * H);
  buy(g, 0, 2, "water", 1000);
  order(g, ~0);
  order(g, 15);
  const x = JSON.parse(encode(g));
  x.sites[0].id = 12;
  const h = restore(JSON.stringify(x));
  assert.deepEqual(h, g);
  run(h, 150 * H);
  run(g, 150 * H);
  assert.deepEqual(h, g);
  x.ind.stores[0].stock.h2 = -3;
  assert.throws(() => restore(JSON.stringify(x)));
});
test("complete campaigns across 36 combinations including strict lunar extraction", () => {
  for (const w of [4, 5, 6])
    for (const d of [0, 1, 2])
      for (const mode of [0, 1, 2, 3]) {
        const g = initial(w, d, 0, mode);
        assert.deepEqual(restore(encode(g)), g);
        assert.equal(order(g, 1).error, "");
        g.cities.push({ id: "c1", name: "Beta", lon: 1, lat: 0 });
        g.ind.stores.push(warehouse(1));
        g.money -= 2500 * H;
        run(g, 120 * H);
        assert(g.ind.produced >= 100000);
        assert.equal(buy(g, 0, w === 6 ? 1 : 2, "o2", 80000, true), "");
        run(g, 190 * H);
        assert(g.won, [w, d, mode, values(g).slice(0, 6)].join(":"));
        assert.deepEqual(restore(encode(g)), g);
      }
});
test("building actually changes recipe, mode blocks speculative line", () => {
  const g = initial(5, 0, 0, 1),
    s = g.sites.find((s) => s.kind === "refinery");
  s.recipe = "al";
  run(g, H);
  assert(g.ind.stores[0].stock.al > 0);
  s.recipe = "arc";
  run(g, H);
  assert.equal(s.status, "Mode");
});
test("industrial backlog holds shipment until capacity is released", () => {
  const g = start();
  const l = g.ind.stores[0];
  buy(g, 0, 2, "o2", 200000);
  l.stock.o2 = 1000000;
  run(g, 145 * H);
  assert.equal(g.ind.ships.length, 1);
  routeGas(g, 0, "o2", 300000, false);
  run(g, H);
  assert.equal(g.ind.imports.o2, 200000);
});
test("pause at first interruption and storage level", () => {
  const g = start();
  g.sites[4].on = false;
  condition(g, 12, 1);
  run(g, 7 * H);
  assert.equal(g.t, H);
  const h = start();
  condition(h, 14 + ids.length + ids.indexOf("o2"), 10);
  run(h, 24 * H);
  assert.equal(h.t, 4 * H);
});
test("a late shipment retries only at a full hour, even across a reload", () => {
  const g = start();
  buy(g, 0, 2, "o2", 200000);
  g.ind.stores[0].stock.o2 = 1000000;
  run(g, 145 * H);
  routeGas(g, 0, "o2", 300000, false);
  condition(g, 11, 1);
  const h = restore(encode(g));
  run(g, 2 * H);
  run(h, 1);
  run(h, 3 * H);
  assert.equal(g.t, 146 * H);
  assert.deepEqual(g, h);
});
test("all six routes withdraw, wait, then deliver exact grams", () => {
  for (let w = 4; w <= 6; w++)
    for (let other = 0; other < 3; other++) {
      if (other === w - 4) continue;
      const g = initial(w);
      const z = quote(g, 0, other, "fe", 4000);
      assert.equal(buy(g, 0, other, "fe", 4000), "");
      run(g, z.hours * H - 1);
      assert.equal(g.ind.imports.fe, 0);
      run(g, 1);
      assert.equal(g.ind.imports.fe, 4000);
    }
});
test("MOXIE and Sabatier complete an actual methane chain", () => {
  const g = restore(readFileSync("demos/Terre-Sabatier.json", "utf8"));
  assert(g.ind.stores[0].stock.ch4 > 0);
  assert(g.ind.ships.length > 0);
  const moon = restore(readFileSync("demos/Lune-Export.json", "utf8"));
  jump(moon, 24 * H);
  assert.equal(moon.ind.exports.fe, 20000);
  const mars = restore(readFileSync("demos/Mars-MOXIE.json", "utf8"));
  assert.equal(mars.ind.produced, 34560);
});
test("no account income for ore; upgraded level doubles actual ore and power", () => {
  const g = start();
  g.tech.push(1);
  const before = flux(g).rates[0];
  g.sites.push(site(4, 0));
  assert(flux(g).rates[0] < before);
  run(g, H);
  assert.equal(g.ind.stores[0].stock.ore, 15000);
  assert(!order(g, 4, 0, g.sites.length - 1).error);
  run(g, 11 * H);
  const mine = g.sites.at(-1);
  assert.equal(mine.actual, 30000);
  assert.equal(mine.draw, 90);
});
test("full conversion still conserves atoms, prospective retains unused CO2", () => {
  const g = initial(4, 0, 0, 0);
  run(g, H);
  assert.equal(g.ind.stores[0].stock.co2, 3200);
  assert.equal(g.ind.produced, 3200);
  assert.equal(g.ind.stores[0].stock.co, 5600);
});
test("real deadline cuts the production hour, including an offline return", () => {
  const g = start();
  g.deadline = 90000;
  sync(g, 24 * H);
  assert.equal(g.t, H * 1.5);
  assert(g.paused);
  assert.equal(g.ind.produced, 2880);
  sync(g, 48 * H);
  assert.equal(g.ind.produced, 2880);
});
