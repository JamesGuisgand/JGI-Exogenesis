import { test } from "node:test";
import assert from "node:assert/strict";
import {
  begin,
  perform,
  steps,
  rewind,
  liquid,
  chapters,
  hints,
  type Pilot,
} from "../src/tutorial/engine.ts";
import { restore, encode } from "../src/save.ts";
import { H } from "../src/data.ts";
test("IRIS • 10 chapitres, rechargement à chaque action, deux réponses à la crise", () => {
  for (let option = 0; option < 2; option++) {
    let g = begin();
    for (const [, id] of steps) {
      const i = g.iris!.step;
      assert(!perform(g, "inconnu"));
      if (id === "phase") assert(!perform(g, id, 0, 10, 636));
      if (id === "quiz") assert(!perform(g, id, 1));
      assert(perform(g, id, id === "shed" ? option : 0, 15, 50000), id);
      g = restore(encode(g)) as Pilot;
      assert.equal(g.iris!.step, i + 1);
    }
    assert.equal(g.ind!.imports.parts, 5000);
    assert(g.climate!.pond[0] >= 200000);
    assert.equal(g.ind!.injected.o2, 1000);
    assert.equal(g.t, 237 * H);
  }
});
test("IRIS • crédits épuisés, reprise et délégation", () => {
  const g = begin();
  perform(g, "orbit");
  perform(g, "clock");
  g.money = 0;
  assert(!perform(g, "solar"));
  rewind(g);
  assert(g.money > 0);
  assert(perform(g, "solar", -1));
  assert.equal(steps[g.iris!.step][1], "water");
  assert(liquid(15, 50000));
  assert(!liquid(15, 636));
});
test("IRIS • libellés bilingues et identifiants uniques", () => {
  assert.equal(new Set(steps.map((x) => x[1])).size, steps.length);
  for (const s of [...chapters, ...hints, ...steps.map((x) => x[2])])
    assert.equal(s.split("|").filter(Boolean).length, 2);
});
