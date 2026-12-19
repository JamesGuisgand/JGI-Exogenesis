import { type Game, H } from "./data.ts";
import { gas, molar, kgPa, lossRate, exterior, kg } from "./atmosphere.ts";
import { quota, supply, quote } from "./trade.ts";
import { recipes, batch, allowed } from "./chemistry.ts";
import { keys, buildings } from "./buildings.ts";
export function plan(g: Game, city = 0) {
  const a = g.sky!,
    cfg = a.plan,
    e = exterior(a),
    mass = cfg.pa * kgPa(a.body);
  const denominator = gas.reduce((v, k) => v + cfg.ratio[k] * molar[k], 0);
  if (!denominator) return null;
  const changes = gas.map((k) => ({
    k,
    kg: (mass * cfg.ratio[k] * molar[k]) / denominator - kg(a.world[k]),
  }));
  const add = changes.reduce((v, x) => v + Math.max(0, x.kg), 0),
    remove = changes.reduce((v, x) => v + Math.max(0, -x.kg), 0);
  const routes = cfg.origin === a.body ? [] : [cfg.origin];
  const recipe = recipes[cfg.recipe];
  const lot = batch(recipe, 1, g.ind!.mode);
  const targetKey = cfg.gas,
    perHour = (lot.output[targetKey] || 0) / 1000;
  const active = allowed(recipe, g.ind!.mode) && perHour > 0;
  const technical = active ? perHour * cfg.plants * 8760 : 0;
  const constrained = active
    ? Math.min(cfg.plants, Math.floor(cfg.kw / recipe.kw)) * perHour * 8760
    : 0;
  const netNeed = changes.find((x) => x.k === targetKey)!.kg;
  const loss = gas.reduce(
    (v, k) =>
      v + kg(a.world[k]) * -Math.expm1(8760 * Math.log1p(-lossRate(a, k))),
    0,
  );
  const local = Math.min(Math.max(0, netNeed), constrained * cfg.years);
  const freight = cfg.origin === a.body ? 0 : ((quota(g) / 1000) * 365) / 30;
  // A local process fed from the sky does not provide external mass.
  const offset =
    recipe.source === "air" || ["moxie", "carbon"].includes(recipe.id)
      ? 0
      : local;
  let cost = 0,
    unavailable = false,
    imports = 0;
  for (const x of changes) {
    const need = Math.max(0, x.kg - (x.k === targetKey ? offset : 0));
    imports += need;
    if (need > 0) {
      if (!routes.length || !supply[cfg.origin].includes(x.k)) {
        unavailable = true;
        continue;
      }
      cost += (need * quote(g, city, cfg.origin, x.k, 1000000).cost) / 1000;
    }
  }
  const capital =
    cfg.plants *
    buildings[keys.indexOf(recipe.machine)][1] *
    [1, 1.15, 1.4][g.d];
  const energy = perHour ? (local * recipe.kw) / perHour : 0;
  const total = capital + cost + energy * 0.05;
  const time = (need: number, rate: number) =>
    need <= 0 ? 0 : rate ? need / rate : Infinity;
  const ideal = time(Math.max(0, netNeed), technical);
  const duration = unavailable
    ? Infinity
    : Math.max(
        time(imports, freight),
        time(offset, constrained),
        time(remove, 8 * 8760 * cfg.plants),
      );
  return {
    mass,
    changes,
    add,
    remove,
    technical,
    constrained,
    imports,
    freight,
    ideal,
    duration,
    loss,
    total,
    energy,
    capital,
    unavailable,
    net: mass - kg(e.mass),
  };
}
