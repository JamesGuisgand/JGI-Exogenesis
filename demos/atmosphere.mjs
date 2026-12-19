import { writeFileSync } from "node:fs";
import { initial, H, site } from "../src/data.ts";
import { keys } from "../src/buildings.ts";
import { run } from "../src/engine.ts";
import { buy } from "../src/trade.ts";
import { globalState, exterior, indoor } from "../src/atmosphere.ts";
import { encode, restore } from "../src/save.ts";
for (const [w, name] of [
  [4, "Mars-Habitat"],
  [4, "Mars-Pression"],
  [5, "Lune-Recyclage"],
  [6, "Terre-Composition"],
]) {
  const g = initial(w, 0);
  const add = (key) => {
    const s = site(keys.indexOf(key), 0);
    g.sites.push(s);
    return s;
  };
  g.tech = [0, 1];
  add("solar");
  add("bus");
  if (w === 6) {
    g.sky = globalState(2, 101325, {
      n2: 780840,
      o2: 209460,
      ar: 9340,
      co2: 1200,
      water: 10000,
    });
    add("vault");
  }
  const c = g.sky.rooms[0];
  if (name === "Mars-Habitat") {
    c.reserve = 50000;
    g.sites[5].routes.o2 = "reserve";
    add("purify");
  }
  if (w === 5) {
    c.leak = 0.0002;
    add("scrubber");
    add("catcher");
    add("reclaim").gasId = "o2";
    add("purify");
  }
  if (name === "Mars-Pression") {
    g.sites[5].routes.o2 = "outside";
    g.sky.plan.pa = 637;
    g.sky.plan.ratio = Object.fromEntries(
      Object.entries(exterior(g.sky).fraction).map(([k, f]) => [k, f * 100]),
    );
    g.sky.plan.ratio.ar += 100 / 636;
    add("inject").gasId = "ar";
    g.rules.push({ key: 11, above: true, target: 1 });
    if (buy(g, 0, 2, "ar", 80000, false)) throw Error("Import");
  }
  run(g, 12 * H);
  g.paused = true;
  const data = encode(g);
  restore(data);
  console.log(
    name,
    g.sites.map((s) => s.kind + " " + s.status),
    c.reserve,
    c.stress,
    indoor(c).p,
    g.ind.ships.length,
    exterior(g.sky).delta,
  );
  writeFileSync("demos/" + name + ".json", data);
}
