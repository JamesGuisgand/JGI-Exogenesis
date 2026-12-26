import assert from "node:assert/strict"
import { initial, H } from "../src/data.ts";
import { mean, climateDay } from "../src/climate.ts";
import { surface } from "../src/atmosphere.ts";
for (const b of [0, 1, 2]) {
  const g = initial(4 + b, 0, 0),
    days = b === 0 ? 687 : 365;
  let temp = 0,
    sun = 0,
    lo = Infinity,
    hi = 0;
  for (let day = 1; day <= days * 6; day++) {
    g.t = day * 24 * H;
    climateDay(g);
    if (day <= days * 5) continue;
    temp += mean(g) / days;
    for (const r of g.climate.regions) {
      sun += (r.sun * r.area) / surface(b) / days;
      lo = Math.min(lo, r.temp);
      hi = Math.max(hi, r.temp);
    }
  }
  if(b===0)assert(Math.abs(temp-210)<10);if(b===2){assert(Math.abs(temp-288)<5);assert(Math.abs(sun/340-1)<.02)}if(b===1)assert(hi>350&&lo<120)
  console.log(["Mars", "Moon", "Earth"][b], { temp, sun, lo, hi });
}
