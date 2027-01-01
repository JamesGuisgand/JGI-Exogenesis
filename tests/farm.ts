import test from "node:test";
import assert from "node:assert/strict";
import { initial, H, site, metricKeys } from "../src/data.ts";
import { grow, finishCrop, harvest, meals } from "../src/farm.ts";
import { exercise, play } from "../src/harvest.ts";
import { restore, encode } from "../src/save.ts";
import { jump, sync } from "../src/engine.ts";
import { capacity } from "../src/ledger.ts";
test("10 000 lots • C H O et minéraux, récolte atomique", () => {
  const g = initial(4),
    l = g.ind.stores[0],
    s = l.stock,
    r = g.sky.rooms[0],
    b = r.bed;
  s.co2 = 440000;
  s.food = 0;
  b.auto = false;
  const elements = () => {
    const u = b.lots + (s.food + s.bio) / 30;
    return [
      s.co2 / 44 + u,
      s.water + 18 * u,
      s.co2 * 72 + s.o2 * 99 + s.water * 88 + 1584 * u,
      s.nut + b.lots,
    ];
  };
  const before = elements();
  for (let i = 0; i < 8; i++) {
    b.rate = 0;
    assert.equal(grow(g, 0, 105), "");
    finishCrop(g, 0);
  }
  assert.equal(b.lots, 10000);
  assert.deepEqual(elements(), before);
  s.food = capacity(g, 0, "food");
  assert(!harvest(g, 0));
  s.food = 0;
  assert(harvest(g, 0));
  assert(!harvest(g, 0));
  assert.deepEqual(elements(), before);
});
test("arrêt par manque de ressource et magasin plein", () => {
  for (const k of ["water", "nut", "co2", "o2"]) {
    const g = initial(4),
      l = g.ind.stores[0];
    l.stock.co2 = 10000;
    l.stock[k] = k === "o2" ? capacity(g, 0, k) : 0;
    const raw = encode(g);
    assert(grow(g, 0, 1));
    assert.equal(encode(g), raw);
  }
});
test("repas • carbone livré une seule fois et eau dans les rejets", () => {
  const g = initial(4),
    r = g.sky.rooms[0],
    l = g.ind.stores[0];
  r.food = 0;
  r.crew = 4;
  meals(g, 0);
  meals(g, 0);
  assert.deepEqual([r.food, r.waste, l.stock.food], [36, 54, 149910]);
});
test("migration V4 sans inventer de récolte", () => {
  const g = initial(4);
  jump(g, 24 * H);
  const raw = JSON.parse(encode(g));
  raw.v = 4;
  delete raw.sky.rooms[0].bed;
  raw.metricOrder.splice(-4);
  raw.history.forEach((h) => h.splice(-4));
  const v = restore(JSON.stringify(raw));
  assert.equal(v.v, 5);
  assert.equal(v.t, g.t);
  assert.equal(v.sky.rooms[0].bed.harvested, 0);
  assert.deepEqual(v.ind.stores[0].stock, g.ind.stores[0].stock);
});
test("récolte hors ligne, premier pas et reprise", () => {
  const g = exercise();
  g.sites[3].on = true;
  g.rules.push({
    key: metricKeys.indexOf("farm.ready"),
    target: 1,
    above: true,
  });
  g.paused = false;
  g.speed = 1;
  sync(g, 72 * H);
  assert.equal(g.t, 9 * H);
  assert(g.paused);
  sync(g, 100 * H);
  assert.equal(g.t, 9 * H);
});
test("720 heures, mêmes récoltes et repas après 30 reprises", () => {
  let a = exercise();
  a.sites[3].on = true;
  a.sky.rooms[0].bed.auto = true;
  const b = structuredClone(a);
  jump(b, 720 * H);
  for (let i = 0; i < 30; i++) {
    jump(a, 24 * H);
    a = restore(encode(a));
  }
  assert.deepEqual(a.sky.rooms, b.sky.rooms);
  assert.deepEqual(a.ind, b.ind);
});
for (const x of [0, 1])
  for (const y of [0, 1])
    test("IRIS récolte " + x + "/" + y, () => {
      let g = exercise();
      for (const [step, c] of [0, x, 0, 0, 0, y].entries()) {
        g = restore(encode(g));
        assert(play(g, step, c));
      }
      assert.equal(g.t, 288 * H);
      assert.equal(g.sky.rooms[0].bed.missed, 0);
    });
