import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initial, H, site, metricKeys } from "../src/data.ts";
import {
  escape,
  gas,
  room,
  mixture,
  totalMass,
  globalState,
  external,
  exterior,
  refresh,
  indoor,
  collectable,
  kgPa,
  grams,
  kg,
  tonnes,
  assess,
} from "../src/atmosphere.ts";
import { keys } from "../src/buildings.ts";
import { routeGas, buy } from "../src/trade.ts";
import { restore, encode } from "../src/save.ts";
import { run, jump, sync, settle } from "../src/engine.ts";
import { plan } from "../src/planner.ts";
const close = (x, y, tol = 1e-8) =>
  assert(Math.abs(x - y) < tol, x + " ≠ " + y);
const sum = (m) => Object.values(m).reduce((a, b) => a + b, 0);
const game = () => initial(4, 0, 0);
test("Mars radius and mass give 636 Pa and about one Pa per 3.9e13 kg", () => {
  const a = globalState(0);
  close(exterior(a).p, 636);
  external(a, 0, "n2", 39000000000000000n, "supply");
  close(exterior(a).p - 636, 1, 0.01);
  close(exterior(a).dp, 1, 0.01);
});
test("Earth can retain a single gram through JSON", () => {
  const g = initial(6),
    before = totalMass(g.sky.world);
  assert(before > BigInt(Number.MAX_SAFE_INTEGER));
  external(g.sky, g.t, "n2", 1n, "test");
  const h = restore(encode(g));
  assert.equal(totalMass(h.sky.world) - before, 1n);
  assert(exterior(h.sky).dp > 0);
  assert.equal(tonnes(grams(3000)), 3);
});
test("mole fraction, Dalton, gas law and vacuum", () => {
  const c = room(false, false);
  assert.equal(indoor(c).p, 0);
  c.air.o2 = 32;
  c.air.h2 = 2;
  const v = indoor(c);
  close(v.fraction.o2, 0.5);
  close(sum(v.partial), v.p);
  close(sum(v.fraction), 1);
  c.volume *= 2;
  close(indoor(c).p, v.p / 2);
  c.temp *= 2;
  close(indoor(c).p, v.p);
});
test("lunar inventory has no assigned continuum pressure", () => {
  const a = globalState(1);
  external(a, 0, "o2", 3000n, "test");
  assert.equal(exterior(a).valid, false);
  assert.equal(exterior(a).p, 0);
  assert(exterior(a).equivalent > 0);
  assert.equal(collectable(a, "o2", 10000), 0);
});
test("collector falls with depleted partial pressure", () => {
  const a = globalState(0, 1);
  assert(collectable(a, "co2", 12000) < 30);
});
test("no atmosphere creation by splitting CO2 then returning every product", () => {
  const g = game(),
    before = totalMass(g.sky.world);
  g.sites[5].routes = { co: "outside", o2: "outside" };
  run(g, H);
  assert.equal(before - totalMass(g.sky.world), 4080n);
  routeGas(g, 0, "co2", 4080, false);
  assert.equal(totalMass(g.sky.world), before);
});
test("mass accounted through climate loss scenario, H2 preferential", () => {
  const a = globalState(0);
  external(a, 0, "h2", 10000000000000000n, "supply");
  a.loss = 3;
  const before = totalMass(a.world);
  escape(a, 0, 8760 * 300);
  assert.equal(totalMass(a.lost) + totalMass(a.world), before);
  assert(BigInt(a.lost.h2) > 0n);
});
test("variable volume drops pressure before gas top-up", () => {
  const g = game();
  const c = g.sky.rooms[0];
  g.sites.push(site(1, 0));
  refresh(g);
  close(indoor(c).p, 27000);
  const n = g.ind.stores[0].stock.n2;
  run(g, H);
  assert(g.ind.stores[0].stock.n2 < n);
  assert(indoor(c).p > 27000);
});
test("leak transfers all mass to exterior or recovery", () => {
  const g = game();
  g.pop = 0;
  g.sites.push(site(keys.indexOf("catcher"), 0));
  const c = g.sky.rooms[0],
    mass = sum(c.air);
  c.leak = 0.01;
  c.vent = false;
  run(g, H);
  assert.equal(
    mass - sum(c.air),
    Number(exterior(g.sky).delta) + g.ind.captured.co2 + sum(c.recovered),
  );
  assert(sum(c.recovered) > 0);
});
test("metabolic carbon and oxygen fully accounted", () => {
  const g = game(),
    c = g.sky.rooms[0],
    mass = () => sum(c.air) + c.reserve + c.food + c.scrubbed;
  const before = mass();
  run(g, 10 * H);
  assert.equal(mass(), before);
  assert(c.scrubbed > 0);
});
test("automatic MOXIE stops on partial pressure while offline", () => {
  const g = game(),
    s = g.sites[5];
  s.routes.o2 = "habitat";
  Object.assign(s, {
    auto: true,
    key: metricKeys.indexOf("room.po2"),
    high: 17980,
    low: 17000,
  });
  g.speed = 1;
  sync(g, 72 * H);
  assert.equal(s.on, false);
  assert.equal(g.ind.produced, 2880);
});
test("pause on exterior mass change after first batch offline", () => {
  const g = game();
  g.rules.push({
    key: metricKeys.indexOf("world.deltaKg"),
    target: -10,
    above: false,
  });
  sync(g, 48 * H);
  assert.equal(g.t, H);
  assert(g.paused);
  assert.equal(exterior(g.sky).delta, -12000n);
});
test("external import remains separate until injection", () => {
  const g = game();
  g.sites[4].on = false;
  buy(g, 0, 2, "ar", 10000);
  run(g, 144 * H);
  assert.equal(exterior(g.sky).delta - BigInt(g.climate.net), 0n);
  routeGas(g, 0, "ar", 10000, false);
  assert.equal(exterior(g.sky).delta - BigInt(g.climate.net), 10000n);
});
test("migration counts injection once and retains scenario date", () => {
  const old = JSON.parse(readFileSync("demos/Mars-MOXIE.json", "utf8"));
  old.ind.injected.o2 = 900;
  old.ind.air.o2 = 900;
  const h = restore(JSON.stringify(old));
  assert.equal(exterior(h.sky).delta, 900n - BigInt(old.ind.captured.co2));
  assert.equal(h.t, old.t);
  assert.deepEqual(restore(encode(h)), h);
});
test("planner respects mass requirements for species and pressure", () => {
  const g = game();
  const r = plan(g);
  close((r.add - r.remove) / kgPa(0), g.sky.plan.pa - 636);
  assert(r.duration > 1e6);
});
test("same industrial playback regardless of resume partition", () => {
  const g = game();
  g.sky.loss = 2;
  g.sky.rooms[0].leak = 0.001;
  const h = restore(encode(g));
  run(g, 9 * H);
  for (let i = 0; i < 90; i++) run(h, H / 10);
  assert.deepEqual(h, g);
});
function demo(name) {
  const g = restore(readFileSync("demos/" + name + ".json", "utf8"));
  assert(g.paused);
  assert.deepEqual(restore(encode(g)), g);
  return g;
}
test("Mars crew supported by MOXIE with actual reserve flow", () => {
  const g = demo("Mars-Habitat"),
    c = g.sky.rooms[0],
    before = c.reserve;
  const start = g.ind.produced;
  jump(g, 12 * H);
  assert.equal(g.ind.produced - start, 12 * 2880);
  assert.equal(c.reserve, before);
  assert.equal(c.crew, 120);
  assert.equal(c.stress, 0);
});
test("Mars flight pause precedes injection and later mass reconciles", () => {
  const g = demo("Mars-Pression");
  jump(g, 720 * H);
  assert.equal(g.ind.imports.ar, 80000);
  assert.equal(g.ind.injected.ar, 0);
  const prev = totalMass(g.sky.world);
  jump(g, 10 * H);
  assert.equal(g.ind.injected.ar, 80000);
  assert.equal(
    totalMass(g.sky.world) - prev,
    80000n + BigInt(10 * (2880 - 12000)),
  );
});
test("Moon leak jacket and reclamation work in a vacuum", () => {
  const g = demo("Lune-Recyclage");
  jump(g, 6 * H);
  assert.equal(totalMass(g.sky.world), 0n);
  assert(g.sites.find((s) => s.kind === "reclaim").actual > 0);
});
test("Earth carbon sequestration draws from captured material", () => {
  const g = demo("Terre-Composition");
  jump(g, 6 * H);
  assert(g.sky.sequestered.co2 > 0);
  assert.equal(exterior(g.sky).delta, -BigInt(g.ind.captured.co2));
});
