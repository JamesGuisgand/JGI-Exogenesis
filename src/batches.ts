import { type Game, H } from "./data.ts";
import { grid } from "./factory.ts";
import { line } from "./ledger.ts";
// Track uninterrupted duty across all fragments, including save/reload.
export function qualify(g: Game) {
  const a = g.ind;
  if (!a) return;
  const power = grid(g);
  if (g.t % H === 0) {
    a.duty = [];
    a.ceiling = power.generation;
    a.bus = line(g);
    a.opening = a.stores.map((l) => ({ ...l.stock }));
  }
  a.ceiling = Math.min(a.ceiling, power.generation);
  a.bus = Math.min(a.bus, line(g));
  for (const [i, s] of g.sites.entries()) {
    const signature = s.on
      ? [
          s.kind,
          s.level,
          s.recipe,
          s.priority,
          s.gasId,
          JSON.stringify(s.routes),
        ].join("/")
      : "";
    if (g.t % H === 0) a.duty[i] = signature;
    else if (a.duty[i] !== signature) a.duty[i] = "";
  }
}
