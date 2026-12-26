import { type Game, H } from "./data.ts";
import { jump } from "./engine.ts";
import { climateDay, mean, level, opacity } from "./climate.ts";
import { exterior, escape } from "./atmosphere.ts";
export function forecast(
  game: Game,
  days: number,
  sign: number,
  target: number,
) {
  let projectCost = 0;
  const g = structuredClone(game),
    c = g.climate!,
    p = c.project;
  if (sign && g.ind!.mode !== 2)
    Object.assign(p, { sign, on: true, target, built: 0, region: c.focus });
  if (days <= 365) jump(g, days * 24 * H);
  else {
    // Funded project, no cash constraint. Daily climate then annual IR perturbation around the last resolved cycle.
    const a = g.sky!,
      b = g.w - 4;
    let elapsed = 0;
    const integrate = (span: number) => {
      const hours = 24 * span;
      if (p.on) {
        const add = Math.min(hours, p.target - p.built);
        projectCost +=
          400 * add +
          hours * p.built +
          (add * (add - 1)) / 2 +
          (hours - add) * add;
        p.built += add;
      }
      elapsed += span;
      g.t = game.t + elapsed * 24 * H;
      escape(a, g.t, hours);
    };
    const daily = Math.min(3650, days);
    for (let i = 0; i < daily; i++) {
      integrate(1);
      climateDay(g);
    }
    const base = opacity(b, exterior(a).partial);
    const temp = c.regions.map((r) => r.temp);
    while (elapsed < days) {
      const span = Math.min(365, days - elapsed);
      integrate(span);
      const ratio =
        ((1 + opacity(b, exterior(a).partial)) / (1 + base)) ** 0.25;
      for (const r of c.regions) {
        const C = r.sea ? 1.8e8 : b === 1 ? 1.6e6 : b === 2 ? 3e7 : 5e6;
        const relaxation =
          (4 * 5.670374419e-8 * temp[r.id] ** 3) / (1 + base) / C;
        r.temp +=
          (temp[r.id] * ratio - r.temp) *
          -Math.expm1(-span * 86400 * relaxation);
      }
    }
  }
  const r = c.regions[c.focus];
  return {
    sign,
    projectCost,
    thermalDays: Math.min(3650, (g.t - game.t) / H / 24),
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
