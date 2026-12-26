import { type Game, H } from "./data.ts";
import { jump } from "./engine.ts";
import { climateDay, mean, level } from "./climate.ts";
import { exterior } from "./atmosphere.ts";
export function forecast(
  game: Game,
  days: number,
  sign: number,
  target: number,
) {
  const g = structuredClone(game),
    c = g.climate!,
    p = c.project;
  if (sign && g.ind!.mode !== 2)
    Object.assign(p, { sign, on: true, target, built: 0, region: c.focus });
  if (days <= 365) jump(g, days * 24 * H);
  else {
    // Climate-only extrapolation from fixed infrastructure, sampled seasons.
    if (sign && g.ind!.mode !== 2) p.built = target;
    for (let i = 1; i <= 3650; i++) {
      g.t = game.t + (days - 3650 + i) * 24 * H;
      climateDay(g);
    }
  }
  const r = c.regions[c.focus];
  return {
    sign,
    avg: mean(g),
    local: r.temp,
    water: level(r),
    pa: exterior(g.sky!).p,
    budget: (g.money - game.money) / H,
    energy: g.ind!.spent - game.ind!.spent,
    hours: (g.t - game.t) / H,
    regions: c.regions,
  };
}
