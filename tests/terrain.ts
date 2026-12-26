import { test } from "node:test";
import assert from "node:assert/strict";
import { drain, downhill, heights } from "../src/drainage.ts";
import { elevation } from "../src/elevations.ts";
import { seed, level } from "../src/climate.ts";
test("grilles globales et dépression Hellas", () => {
  for (const grid of elevation)
    assert(
      grid.length === 72 &&
        grid.every((row) => row.length === 144 && row.every(Number.isFinite)),
    );
  assert(elevation[0][53][100] < -5000);
  assert(heights[0].length === 72);
});
test("D8 • franchissement du méridien, dépression fermée et conservation", () => {
  const a = seed(0).regions;
  for (const r of a) {
    r.alt = 100;
    r.water = "0";
  }
  a[36].alt = 50;
  a[36].water = "100000";
  a[47].alt = 0;
  assert.equal(downhill(a, a[36], level), 47);
  drain(a, level);
  assert.equal(a[47].water, "10000");
  assert.equal(a[36].water, "90000");
  assert.equal(downhill(a, a[47], level), 47);
  a[47].water = String(BigInt(Math.round(100 * a[47].area * 1e6)));
  assert.notEqual(downhill(a, a[47], level), 47);
});
import { forecast } from "../src/forecast.ts";
import { initial } from "../src/data.ts";
test("100 ans • 10 ans journaliers, pertes et entretien cumulés", () => {
  const g = initial(4, 0, 0);
  g.sky!.loss = 3;
  const x = forecast(g, 36500, 1, 1),
    y = forecast(g, 3650, 1, 1);
  assert.equal(x.hours, 876000);
  assert.equal(x.projectCost, 876399);
  assert.equal(x.thermalDays, 3650);
  assert(x.pa < y.pa);
  assert.equal(g.t, 0);
  assert.equal(g.climate!.project.built, 0);
});
