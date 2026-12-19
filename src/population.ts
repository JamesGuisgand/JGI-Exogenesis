import { type Game, H } from "./data.ts";
export const demand = (n: number, recycle: number) =>
  Math.ceil((n / 20) * (1 - Math.min(0.75, recycle * 0.5)));
export function migrate(g: Game, cap: number, power: number) {
  if (power < 0 || !g.water || g.p < 50000 * H) g.pop = Math.max(0, g.pop - 2);
  else if (g.pop < cap) g.pop += Math.min(3, cap - g.pop);
  else if (g.pop > cap) g.pop--;
}
