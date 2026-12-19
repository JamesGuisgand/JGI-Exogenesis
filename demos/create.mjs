import { writeFileSync } from "node:fs";
import { initial, H, site } from "../src/data.ts";
import { jump } from "../src/engine.ts";
for (const [i, name] of ["Mars", "Lune", "Terre", "Crise"].entries()) {
  const g = initial(i, 0);
  g.tech.push(0);
  if (i < 2) {
    g.sites.push(site(3, 0));
    g.rules.push({ key: 2, above: true, target: 55125 });
  } else {
    g.tech.push(2);
    g.sites.push(site(5, 0));
    jump(g, 36 * H);
  }
  g.paused = true;
  writeFileSync("demos/" + name + ".json", JSON.stringify(g, null, 2));
}
