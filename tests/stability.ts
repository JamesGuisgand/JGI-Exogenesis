import test from "node:test";
import assert from "node:assert/strict";
import { initial, H } from "../src/data.ts";
import { run } from "../src/engine.ts";
import { encode, restore } from "../src/save.ts";
test("last millisecond activation cannot earn a batch", () => {
  const g = initial(4);
  g.sites[5].on = false;
  run(g, H - 1);
  g.sites[5].on = true;
  const h = restore(encode(g));
  run(h, 1);
  assert.equal(h.ind.produced, 0);
  run(h, H);
  assert.equal(h.ind.produced, 2880);
});
test("restoring solar power just before close does not energise the past", () => {
  const g = initial(4);
  g.sites[0].on = g.sites[3].on = false;
  run(g, H - 1);
  g.sites[0].on = g.sites[3].on = true;
  run(g, 1);
  assert.equal(g.ind.produced, 0);
});
test("stable metric key takes precedence over obsolete number", () => {
  const g = initial(4);
  g.rules.push({ key: 5, above: true, target: 600 });
  const raw = JSON.parse(encode(g));
  raw.rules[0].key = 2;
  assert.equal(restore(JSON.stringify(raw)).rules[0].key, 5);
});
