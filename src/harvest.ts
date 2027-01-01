import { initial, H, site, metricKeys, type Game } from "./data.ts";
import { jump } from "./engine.ts";
import { buy } from "./trade.ts";
import { harvest } from "./farm.ts";
export function exercise() {
  const g = initial(4, 0, 0),
    r = g.sky!.rooms[0];
  g.paused = true;
  g.pop = 120;
  g.tech = [0, 2];
  g.sites = [0, 1, 0, 5, 12, 10].map((k) => site(k, 0));
  const s = g.sites[3];
  s.on = false;
  s.level = 3;
  r.crew = 120;
  r.food = 0;
  r.bed.auto = false;
  const a = g.ind!,
    l = a.stores[0];
  l.stock.food = 583200;
  l.stock.o2 = 300000;
  l.battery = 240000;
  if (buy(g, 0, 2, "food", 60000)) throw Error("Fret");
  a.ships[0].due = 288 * H;
  return g;
}
export function play(g: Game, step: number, choice: number) {
  const r = g.sky!.rooms[0],
    b = r.bed,
    s = g.sites[3],
    a = g.ind!;
  switch (step) {
    case 0:
      return choice === 0;
    case 1:
      s.on = true;
      g.sites[5].on = !!choice;
      jump(g, H);
      return r.scrubbed > 0;
    case 2:
      if (choice) return false;
      jump(g, 2 * H);
      return b.lots > 0 && a.stores[0].in.o2 > 0;
    case 3:
      // Emergency isolation of both solar arrays for one hourly interval.
      if (choice) return false;
      g.sites[0].on = g.sites[2].on = false;
      g.sites[5].on = false;
      g.rules = [
        {
          key: metricKeys.indexOf("battery.kwh"),
          target: a.stores[0].battery / 1000 - 1,
          above: false,
        },
      ];
      const before = g.t;
      jump(g, 6 * H);
      g.sites[0].on = g.sites[2].on = true;
      return g.t === before + H && g.rules.length === 0;
    case 4: {
      jump(g, (8 - b.age) * H);
      if (!harvest(g, 0)) return false;
      b.serve = true;
      const old = b.served;
      jump(g, H);
      return b.served > old;
    }
    case 5:
      b.auto = true;
      if (choice) {
        if (buy(g, 0, 2, "food", 220000)) return false;
        s.on = false;
      }
      jump(g, 288 * H - g.t);
      return g.pop === 120 && a.imports.food >= 60000 && b.missed === 0;
  }
  return false;
}
