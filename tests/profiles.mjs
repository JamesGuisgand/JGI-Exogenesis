import { mission, targets } from "../src/missions.ts";
import { order, run } from "../src/engine.ts";
import { initial, H } from "../src/data.ts";
import { keys } from "../src/buildings.ts";
import { forecast } from "../src/forecast.ts";
import { restore, encode } from "../src/save.ts";
import assert from "node:assert/strict";
for (let d = 0; d < 3; d++)
  for (let mode = 0; mode < 4; mode++) {
    for (let w = 4; w <= 6; w++) {
      const g = initial(w, d, 0, mode);
      run(g, 48 * H);
      assert(g.pop > 0 && g.money > 0 && g.water > 0);
      assert.deepEqual(restore(encode(g)), g);
    }
    for (let n = 1; n <= 4; n++) {
      const g = mission(n, d, mode, 0);
      if (n === 1) {
        order(g, keys.indexOf("levee"));
        order(g, keys.indexOf("levee"), 1);
      } else if (n === 3) g.sites.find((s) => s.kind === "reactor").on = true;
      else order(g, keys.indexOf("dome"));
      if (n === 4) g.climate.study = forecast(g, 1, 0, 0).hours === 24;
      run(g, H * [0, 120, 100, 336, 200][n]);
      assert(g.won, "mission " + [n, d, mode]);
    }
    console.log("profile", d, mode);
  }
