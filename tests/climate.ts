import test from "node:test";
import assert from "node:assert/strict";
import { initial, H } from "../src/data.ts";
import { run } from "../src/engine.ts";
import { surface } from "../src/atmosphere.ts";
import {
  climateDay,
  heat,
  level,
  seed,
  cell,
  saturation,
} from "../src/climate.ts";
import { restore, encode } from "../src/save.ts";
test("surface, index et pression au point triple", () => {
  for (let b = 0; b < 3; b++) {
    const a = seed(b).regions;
    assert(
      Math.abs(a.reduce((n, r) => n + r.area, 0) / surface(b) - 1) < 1e-12,
    );
    assert(a.every((r) => cell(r.lat, r.lon) === r.id));
  }
  assert(Math.abs(saturation(273.16) - 611.657) < 0.01);
});
test("fusion, gel et déplacement de la banquise", () => {
  const r = seed(2).regions[1];
  r.temp = 273.15;
  r.area = 1;
  r.water = "10000";
  const l = level(r);
  heat(r, -334000, 1e6, 100000);
  assert.equal(r.float, "1000");
  assert.equal(level(r), l);
  heat(r, 334000, 1e6, 100000);
  assert.equal(r.float, "0");
  assert.equal(level(r), l);
  r.ice = "1000";
  heat(r, 334000, 1e6, 100000);
  assert(level(r) > l);
});
for (const b of [0, 1, 2])
  test("10 ans • bilan exact H₂O et CO₂ " + b, () => {
    const g = initial(4 + b, 0, 0),
      c = g.climate!;
    const totals = () => [
      BigInt(g.sky!.world.water) +
        c.regions.reduce(
          (s, r) =>
            s +
            BigInt(r.water) +
            BigInt(r.ground) +
            BigInt(r.float) +
            BigInt(r.ice),
          0n,
        ),
      BigInt(g.sky!.world.co2) +
        c.regions.reduce((s, r) => s + BigInt(r.frost), 0n),
    ];
    const before = totals();
    for (let i = 0; i < 3650; i++) {
      g.t += 24 * H;
      climateDay(g);
    }
    assert.deepEqual(totals(), before);
    assert(c.regions.every((r) => r.temp > 0 && r.temp < 500 && r.alpha > 0));
  });
test("migration et découpage", () => {
  const g = initial(4, 0, 0);
  const v = JSON.parse(encode(g));
  v.v = 3;
  delete v.climate;
  const h = restore(JSON.stringify(v));
  run(g, 48 * H);
  for (let i = 0; i < 48; i++) run(h, H);
  assert.deepEqual(h.climate, g.climate);
});
import { mission } from "../src/missions.ts";
import { order } from "../src/engine.ts";
import { keys } from "../src/buildings.ts";
for (const n of [1, 2, 3, 4])
  test("victoire climatique " + n, () => {
    const g = mission(n);
    if (n === 1) {
      order(g, keys.indexOf("levee"));
      order(g, keys.indexOf("levee"), 1);
    } else if (n === 3) g.sites.at(-1)!.on = true;
    else order(g, keys.indexOf("dome"));
    g.climate!.study = n === 4;
    run(g, H * [0, 96, 60, 336, 170][n]);
    assert(g.won);
    assert.deepEqual(restore(encode(g)), g);
  });
test("franchissement de surcote et arrêt des ateliers", () => {
  const g = mission(1);
  run(g, 48 * H);
  assert(g.sites.every((s) => s.status !== "OK"));
});
