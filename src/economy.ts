import { budget } from "./factory.ts";
import { buildings as b } from "./buildings.ts";
import { profiles, type Game, H } from "./data.ts";
import { demand } from "./population.ts";
export function flux(g: Game) {
  if (g.ind) return budget(g);
  const n = b.map(() => 0);
  for (let s of g.sites) if (s.on) n[s.id] += s.level;
  const sum = (k: 2 | 3 | 4 | 5 | 6) =>
    n.reduce((a, v, i) => a + v * b[i][k], 0);
  const power = sum(3) - (g.event ? 50 : 0),
    tax = Math.floor(g.pop / 3),
    fund = profiles[g.d].subsidy;
  const due = n.reduce((a, v, i) => a + v * Math.max(0, -b[i][5]), 0);
  const ok = power >= 0;
  const wet = g.water > 0 || 7 * n[2] > 2 * (n[4] + n[5]) + demand(g.pop, n[7]);
  const sales = ok && wet ? 85 * n[4] : 0;
  const water =
    (ok ? 7 * n[2] - 2 * (n[4] + n[5]) : 0) - demand(g.pop, ok ? n[7] : 0);
  return {
    power,
    cap: sum(6),
    tax,
    fund,
    due,
    sales,
    rates: [
      fund + tax + sales - due,
      water,
      ok ? 250 * n[3] : 0,
      ok && wet ? 5 * n[5] - n[4] : 0,
    ],
  };
}
export function pay(g: Game, c: number) {
  if (g.money < c * H) return false;
  g.money -= c * H;
  return true;
}
