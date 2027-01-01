import { type Mix, ids, gases, recipes, allowed } from "./chemistry.ts";
import { keys } from "./buildings.ts";
import type { Game } from "./data.ts";
export const blank = (): Mix => Object.fromEntries(ids.map((k) => [k, 0]));
export function warehouse(i: number) {
  return {
    id: "c" + i,
    region: "r" + i,
    stock: blank(),
    geo: { ...blank(), ice: 500000000, ore: 300000000, reg: 900000000 } as Mix,
    in: blank(),
    out: blank(),
    used: blank(),
    battery: 0,
    feed: 0,
    load: 0,
    loss: 0,
    discard: 0,
    power: 0,
    delivered: 0,
    history: [] as {
      t: number;
      src: string;
      dst: string;
      k: string;
      q: number;
    }[],
  };
}
export type Store = ReturnType<typeof warehouse>;
export type Shipment = {
  id: number;
  city: number;
  other: number;
  k: string;
  q: number;
  send: boolean;
  due: number;
  cost: number;
  price: number;
  late: boolean;
};
export function ledger(w: number, mode: number) {
  const base = warehouse(0);
  Object.assign(base.stock, {
    water: 2400000,
    n2: 900000,
    o2: 90000,
    food: 150000,nut:10000,
    parts: 5000,
  });
  return {
    mode,
    duty: [] as string[],
    ceiling: 0,
    bus: 0,
    opening: [] as Mix[],
    stores: [base],
    air: { ...blank(), co2: w === 5 ? 0 : 900000000000 } as Mix,
    trapped: blank(),
    habitat: blank(),
    imports: blank(),
    exports: blank(),
    injected: blank(),
    captured: blank(),
    consumed: blank(),
    ships: [] as Shipment[],
    sequence: 0,
    received: -1,
    requests: [] as Omit<Shipment, "id" | "late" | "price" | "cost">[],
    quotas: {} as Mix,
    energy: 0,
    spent: 0,
    produced: 0,
    blocked: 0,
    trade: 0,
  };
}
export type Ledger = ReturnType<typeof ledger>;
export function extra(id: number, mode = 1) {
  const r = Object.values(recipes).find(
    (r) => r.machine === keys[id] && allowed(r, mode),
  );
  return {
    kind: keys[id],
    routes: {} as Record<string, string>,
    gasId:
      (
        {
          separatorGas: "n2",
          iceVent: "co2",
          rockVent: "n2",
          vault: "co2",
          purify: "co2",
        } as Record<string, string>
      )[keys[id]] ?? "o2",
    recipe: r?.id ?? "",
    priority: [1, 6].includes(id) ? 0 : [2, 3, 7].includes(id) ? 1 : 2,
    status: "—",
    actual: 0,
    draw: 0,
    margin: 0,
  };
}
export const levels = (g: Game, key: string, i = -1) =>
  g.sites.reduce(
    (v, s) =>
      v + (s.on && (i === -1 || s.city === i) && s.kind === key ? s.level : 0),
    0,
  );
export function capacity(g: Game, i: number, k: string) {
  return k === "water"
    ? 5000000 + 10000000 * levels(g, "cistern", i)
    : gases.includes(k)
      ? 1000000 + 3000000 * levels(g, "tank", i)
      : 2000000 + 5000000 * levels(g, "depot", i);
}
export const sumStock = (g: Game, k: string) =>
  g.ind?.stores.reduce((v, s) => v + s.stock[k], 0) ?? 0;
export function updateWater(g: Game) {
  g.water = sumStock(g, "water") * 3600;
}
export function move(
  g: Game,
  s: Store,
  k: string,
  q: number,
  from: string,
  to: string,
) {
  if (
    !Number.isSafeInteger(q) ||
    !q ||
    s.stock[k] + q < 0 ||
    !Number.isSafeInteger(s.stock[k] + q)
  )
    throw Error("Mass");
  s.stock[k] += q;
  s.history.unshift({ t: g.t, k, q: Math.abs(q), src: from, dst: to });
  if (s.history.length > 48) s.history.pop();
  if (k === "water") updateWater(g);
}
export const capBattery = (g: Game) => 400000 * levels(g, "battery");
export const line = (g: Game) => 250 + 350 * levels(g, "bus");
export const freightCap = (g: Game, i: number) =>
  250000 + 500000 * levels(g, "port", i);
