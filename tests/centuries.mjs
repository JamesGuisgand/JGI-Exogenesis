import { initial, H } from "../src/data.ts";
import { run } from "../src/engine.ts";
import { totalMass } from "../src/atmosphere.ts";
import { restore, encode } from "../src/save.ts";
import assert from "node:assert/strict";
const g = initial(4, 0, 0);
const begin = Date.now();
g.sky.loss = 2;
const before = totalMass(g.sky.world);
for (let i = 1; i <= 200; i++) {
  run(g, H * 24 * 365);
  assert.equal(
    totalMass(g.sky.world) + totalMass(g.sky.lost) - BigInt(g.climate.net) + BigInt(g.ind.captured.co2),
    before,
  );
  assert.deepEqual(restore(encode(g)), g);
  assert(!g.paused);
  if (i % 25 === 0)
    console.log(i + " years", g.t / H + " h", Date.now() - begin + " ms");
}
