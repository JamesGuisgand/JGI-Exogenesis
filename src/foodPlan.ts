import { H, type Game } from "./data.ts";
import { jump } from "./engine.ts";
import { buy } from "./trade.ts";
// Bounded 7-day comparison on a private copy. Preserve safety stops.
export function compareFood(
  source: Game,
  i: number,
  plan: number,
  hours = 168,
) {
  const g = structuredClone(source),
    a = g.ind!,
    room = g.sky!.rooms[i],
    b = room.bed;
  const initial = b.harvested,
    missed = b.missed,
    cost = g.money,
    energy = a.spent;
  let reason = "";
  if (plan !== 0) {
    for (const s of g.sites)
      if (s.kind === "green" && s.city === i) s.on = plan !== 1;
    if (plan === 1 || plan === 3) reason = buy(g, i, 2, "food", 100000);
    if (plan >= 2) b.auto = true;
  }
  if (!reason) jump(g, hours * H);
  return {
    reason,
    hours: (g.t - source.t) / H,
    stock: a.stores[i].stock.food,
    missed: b.missed - missed,
    harvest: b.harvested - initial,
    energy: a.spent - energy,
    cost: (cost - g.money) / H,
    transit: a.ships
      .filter((s) => s.k === "food" && !s.send && s.city === i)
      .reduce((n, s) => n + s.q, 0),
  };
}
