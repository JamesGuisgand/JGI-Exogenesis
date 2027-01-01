import { disabled } from "./missions.ts";
import { region } from "./climate.ts";
import { collectable, ensure, external, fits, indoor } from "./atmosphere.ts";
import { pumps, pump, deliverProduct, canRoute } from "./life.ts";
import { type Game, H, profiles } from "./data.ts";
import {
  type Mix,
  ids,
  goods,
  recipes,
  allowed,
  batch,
  total,
} from "./chemistry.ts";
import { buildings as b } from "./buildings.ts";
import {
  move,
  capacity,
  levels,
  capBattery,
  line,
  sumStock,
} from "./ledger.ts";
import { routeGas } from "./trade.ts";

type Site = Game["sites"][number];
export function fixed(s: Pick<Site, "id" | "level">, d: number) {
  return Math.ceil(
    (s.id === 4 ? 8 : -b[s.id][5]) * s.level * [0.65, 1, 1.35][d],
  );
}
export const draw = (s: Site) =>
  s.level * (recipes[s.recipe]?.kw ?? Math.max(0, -b[s.id][3]));
export const value = (m: Mix) =>
  Object.entries(m).reduce((sum, [k, n]) => sum + (goods[k][1] * n) / 1000, 0);
export function grid(g: Game) {
  const generation = Math.max(
    0,
    g.sites.reduce(
      (v, s) =>
        v +
        (s.on && b[s.id][3] > 0 && !disabled(g, s)
          ? s.level * Math.max(0, b[s.id][3])
          : 0),
      0,
    ) - (g.event ? 50 : 0),
  );
  const a = g.ind!,
    battery = Math.min(a.stores[0].battery, capBattery(g));
  const available = Math.min(
    line(g),
    generation + Math.floor((battery * 0.9) / 1000),
  );
  return { generation, available, battery };
}
export function budget(g: Game) {
  const tax = Math.floor(g.pop / 3),
    fund = profiles[g.d].subsidy;
  let cap = 0,
    due = 0,
    load = 0;
  for (const s of g.sites)
    if (s.on) {
      cap += b[s.id][6] * s.level;
      due += fixed(s, g.d);
      load += draw(s);
    }
  const power = grid(g).available - load;
  return {
    power,
    cap,
    tax,
    fund,
    due,
    sales: 0,
    rates: [fund + tax - due, 0, 0, 0],
  };
}
export function telemetry(g: Game) {
  const a = g.ind!;
  const kg = ids.map((k) => sumStock(g, k) / 1000);
  return [
    +(a.received === g.t),
    a.blocked,
    budget(g).due,
    ...kg,
    ...ids.map(
      (k, j) =>
        (kg[j] * 100000) /
        a.stores.reduce((n, _, i) => n + capacity(g, i, k), 0),
    ),
  ];
}
// Une clôture par heure, lots atomiques. Aucun stock intermédiaire fictif.
import {grow,finishCrop} from "./farm.ts"
export function processHour(g: Game) {
  const a = g.ind!,
    central = a.stores[0],
    { battery } = grid(g),
    generation = a.ceiling,
    available = Math.min(
      a.bus,
      generation + Math.floor((battery * 0.9) / 1000),
    );
  let remaining = available,

    hab = 0;
  for(const r of ensure(g).rooms)r.bed.rate=0
  a.blocked = 0;
  for (const s of a.stores) for (const k of ids) s.in[k] = s.out[k] = 0;
  for (const [idx, s] of [...g.sites.entries()].sort(
    (a, b) => a[1].priority - b[1].priority,
  )) {
    const l = a.stores[s.city],
      r = recipes[s.recipe],
      power = draw(s);
    s.actual = 0;
    s.draw = 0;
    s.margin = 0;
    const fail = (why: string) => {
      s.status = why;
      a.blocked++;
    };
    if (!s.on) {
      s.status = "OFF";
      continue;
    }
    if (disabled(g, s)) {
      fail("☾ / ≋");
      continue;
    }
    if (!a.duty[idx]) {
      s.status = "…";
      continue;
    }
    s.margin = -fixed(s, g.d);
    if (power > remaining) {
      fail("kW");
      continue;
    }
    if (s.kind === "well") {
      const r = region(g, s.city),
        n = Math.min(
          20000 * s.level,
          Number(r.ground),
          capacity(g, s.city, "water") - l.stock.water,
        );
      if (n <= 0) {
        fail("Δ 0");
        continue;
      }
      r.ground = String(BigInt(r.ground) - BigInt(n));
      move(g, l, "water", n, "ground", "stock");
      l.in.water += n;
      s.actual = n;
    } else if (pumps[s.kind]) {
      const q = pump(g, s);
      if (!q) {
        fail("Δ 0");
        continue;
      }
      s.actual = q;
    } else if (r) {
      if (!allowed(r, a.mode) || r.machine !== s.kind) {
        fail("Mode");
        continue;
      }
      const m = batch(r, s.level, a.mode),
        pool =
          r.source === "geo" ? l.geo : r.source === "air" ? a.air : l.stock;
      if (r.source === "air") {
        const q = collectable(g.sky!, "co2", m.input.co2);
        if (!q) {
          fail("Ω CO₂");
          continue;
        }
        m.input.co2 = m.output.co2 = q;
      }
      const missing = Object.keys(m.input).find(
        (k) =>
          (r.source !== "air" && pool[k] < m.input[k]) ||
          (!r.source &&
            (a.opening[s.city]?.[k] ?? 0) + l.in[k] - l.out[k] < m.input[k]),
      );
      if (missing) {
        fail("− " + missing);
        continue;
      }
      const full = Object.keys(m.output).find(
        (k) => !canRoute(g, s, k, m.output[k]),
      );
      if (full) {
        fail("Max · " + full);
        continue;
      }
      for (const [k, q] of Object.entries(m.input)) {
        if (r.source) {
          if (r.source === "air") {
            external(g.sky!, g.t, k, -BigInt(q), r.id);
            a.captured[k] += q;
          } else pool[k] -= q;
        } else {
          move(g, l, k, -q, l.id, r.id);
          l.out[k] += q;
        }
      }
      for (const [k, q] of Object.entries(m.output)) {
        deliverProduct(g, s, k, q);
        if (k === "o2") a.produced += q;
      }
      s.actual = total(m.output);
      s.margin += value(m.output) - (r.source ? 0 : value(m.input));
    } else if (s.kind === "gas") {
      const room = ensure(g).rooms[s.city];
      const factor = Math.max(
        0,
        Math.min(
          s.level,
          Math.floor(
            ((room.limit - indoor(room).p) * room.volume) /
              (8.314462618 * room.temp * (1000 / 32 + 3000 / 28)),
          ),
        ),
      );
      if (!factor || l.stock.o2 < 1000 * factor || l.stock.n2 < 3000 * factor) {
        fail("O₂ / N₂ / Pa");
        continue;
      }
      for (const [k, q] of Object.entries({
        o2: 1000 * factor,
        n2: 3000 * factor,
      })) {
        routeGas(g, s.city, k, q, true);
        l.out[k] += q;
      }
    } else if (s.kind === "green") {
      const start=ensure(g).rooms[s.city].bed.rate;const why=grow(g,s.city,s.level)
      if(why){fail(why);continue}
      s.actual=(ensure(g).rooms[s.city].bed.rate-start)*30
    } else if (s.kind === "hab" || s.kind === "bunker")
      hab += b[s.id][6] * s.level;
    remaining -= power;
    s.draw = power;
    s.margin -= power * 0.05;
    s.status = "OK";
  }
  const used = available - remaining;
  const discharge = Math.ceil((Math.max(0, used - generation) * 1000) / 0.9);
  const charging = Math.min(
    Math.max(0, generation - used) * 1000,
    Math.floor((capBattery(g) - battery) / 0.9),
    Math.max(0, a.bus - used) * 1000,
  );
  const stored = Math.floor(charging * 0.9);
  central.loss +=
    discharge -
    Math.max(0, used - generation) * 1000 +
    charging -
    stored +
    central.battery -
    battery;
  central.battery = battery + stored - discharge;
  central.discard += Math.max(0, generation - used) * 1000 - charging;
  central.feed += generation * 1000;
  central.load += used * 1000;
  central.power = used;
  a.energy += generation;
  a.spent += used;
  g.money = Math.max(0, g.money - (used * 50000 * H) / 1000000);
  for(const [i,c] of ensure(g).rooms.entries())if(c.bed.lots||a.stores[i].stock.bio)finishCrop(g,i)
  return { hab, short: false };
}
