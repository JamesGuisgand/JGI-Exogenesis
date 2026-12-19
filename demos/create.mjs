import { writeFileSync } from "node:fs";
import { initial, H, site } from "../src/data.ts";
import { run } from "../src/engine.ts";
import { buy, transfer } from "../src/trade.ts";
import { warehouse } from "../src/ledger.ts";
import { encode, restore } from "../src/save.ts";
import { keys } from "../src/buildings.ts";
for (const [w, name] of [
  [4, "Mars-MOXIE"],
  [5, "Lune-Export"],
  [6, "Terre-Sabatier"],
]) {
  const g = initial(w, 0);
  if (w === 6) {
    g.cities.push({ id: "c1", name: "Delta", lon: 0.7, lat: -0.23 });
    g.ind.stores.push(warehouse(1));
    transfer(g, 0, 1, "water", 500000);
    g.tech.push(0);
    for (const key of ["electro", "sabatier", "solar", "bus"])
      g.sites.push(site(keys.indexOf(key), 0));
  }
  run(g, 12 * H);
  if (w === 5 && buy(g, 0, 2, "fe", 20000, true)) throw Error("Export");
  if (w === 6 && buy(g, 0, 1, "al", 50000, false, true)) throw Error("Import");
  g.paused = true;
  const data = encode(g);
  restore(data);
  writeFileSync("demos/" + name + ".json", data);
}
