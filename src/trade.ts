import { ensure, fits, external, refresh, trace } from "./atmosphere.ts";
import { type Game, H } from "./data.ts";
import { goods, gases } from "./chemistry.ts";
import { move, capacity, levels, freightCap, type Shipment } from "./ledger.ts";
import { log } from "./events.ts";
export const bodies = ["Mars", "Lune|Moon", "Terre|Earth"];
export const home = (g: Game) => g.w - 4;
export const supply = [
  [
    "water",
    "o2",
    "h2",
    "co2",
    "co",
    "ch4",
    "reg",
    "ore",
    "fe",
    "c",
    "glass",
    "blocks",
    "steel",
    "parts",
    "oxide",
  ],
  [
    "water",
    "ice",
    "reg",
    "ore",
    "o2",
    "fe",
    "al",
    "si",
    "glass",
    "blocks",
    "parts",
    "oxide",
    "alumina",
    "sand",
  ],
  Object.keys(goods).filter((k) => k !== "slag"),
];
export const routes = [
  [0, 96, 144],
  [96, 0, 24],
  [144, 24, 0],
];
export const quota = (g: Game) => [5000000, 2500000, 1000000][g.d];
const quotaKey = (g: Game, other: number) =>
  other + "-" + Math.floor(g.t / (720 * H));
export const available = (g: Game, other: number) =>
  quota(g) - (g.ind!.quotas[quotaKey(g, other)] || 0);
export function quote(
  g: Game,
  city: number,
  other: number,
  k: string,
  q: number,
  send = false,
) {
  const a = g.ind!,
    s = a.stores[city],
    p = home(g),
    origin = send ? p : other,
    destination = send ? other : p;
  const price = Math.round(
    ((goods[k][1] * q) / 1000) * (send ? 0.86 : [1, 1.15, 1.5][g.d]),
  );
  const hours = routes[origin][destination],
    rate =
      ((hours / 48) * (origin === 1 ? 0.6 : 1)) /
      (1 + 0.25 * levels(g, "terminal", city));
  const freight = Math.ceil((q / 1000) * rate),
    cost = send ? freight : price + freight;
  const cap = freightCap(g, city),
    n = Math.ceil(q / cap),
    risk = g.d * 5;
  const held = a.ships
    .filter((t) => !t.send && t.k === k && t.city === city)
    .reduce((x, t) => x + t.q, 0);
  const error =
    !Number.isSafeInteger(q) || q <= 0 || other === p || !hours
      ? "Quantité ou route invalide|Invalid quantity or route"
      : !send && !supply[other].includes(k)
        ? "Indisponible|Unavailable"
        : send && q > s.stock[k]
          ? "Stock insuffisant|Insufficient stock"
          : !send && s.stock[k] + held + q > capacity(g, city, k)
            ? "Stockage insuffisant|Storage full"
            : q > available(g, other)
              ? "Quota de 30 jours|30-day quota"
              : cost * H > g.money
                ? "Fonds insuffisants|Insufficient funds"
                : "";
  return {
    price,
    freight,
    cost,
    hours,
    cap,
    n,
    risk,
    error,
    origin,
    destination,
  };
}
export function buy(
  g: Game,
  city: number,
  other: number,
  k: string,
  q: number,
  send = false,
  repeat = false,
) {
  const a = g.ind!,
    z = quote(g, city, other, k, q, send);
  if (z.error) return z.error;
  if (send) move(g, a.stores[city], k, -q, "c" + city, "Fret");
  g.money -= z.cost * H;
  const key = quotaKey(g, other);
  a.quotas[key] = (a.quotas[key] || 0) + q;
  let last = 0,
    paid = 0;
  for (let i = 0; i < z.n; i++) {
    const id = ++a.sequence,
      late = (id * 37 + g.w * 17) % 100 < z.risk;
    const part = Math.min(q - i * z.cap, z.cap),
      price = Math.round((z.price * (i * z.cap + part)) / q),
      cost = Math.round((z.cost * (i * z.cap + part)) / q);
    a.ships.push({
      id,
      city,
      other,
      k,
      q: part,
      send,
      late,
      due: g.t + (z.hours + i * 6 + (late ? 12 : 0)) * H,
      price: price - last,
      cost: cost - paid,
    });
    last = price;
    paid = cost;
  }
  if (repeat) a.requests.push({ city, other, k, q, send, due: g.t + 720 * H });
  return "";
}
export function cancel(g: Game, id: number) {
  const a = g.ind!,
    s = a.ships.find((x) => x.id === id);
  if (!s) return false;
  if (s.send) {
    const l = a.stores[s.city];
    if (l.stock[s.k] + s.q > capacity(g, s.city, s.k)) return false;
    move(g, l, s.k, s.q, "Fret", l.id);
  }
  g.money += s.cost * H;
  a.ships = a.ships.filter((x) => x !== s);
  return true;
}
export function nextDue(g: Game) {
  let t = Infinity;
  if (g.ind) {
    for (const s of g.ind.ships) if (s.due > g.t) t = Math.min(t, s.due);
    for (const s of g.ind.requests) t = Math.min(t, s.due);
  }
  return t;
}
export function deliver(g: Game) {
  const a = g.ind!;
  a.ships = a.ships.filter((x) => {
    if (x.due > g.t || (x.due < g.t && g.t % H !== 0)) return true;
    const s = a.stores[x.city];
    if (x.send) {
      a.exports[x.k] += x.q;
      g.money += x.price * H;
      a.trade += x.price;
    } else {
      if (s.stock[x.k] + x.q > capacity(g, x.city, x.k)) {
        if (x.due === g.t)
          log(g, "Quai saturé · " + x.k + "|Dock full · " + x.k);
        return true;
      }
      move(g, s, x.k, x.q, bodies[x.other].split("|")[0], s.id);
      a.imports[x.k] += x.q;
    }
    a.received = g.t;
    log(g, "✓ " + x.k + " · " + x.q / 1000 + " kg");
    return false;
  });
  for (const x of a.requests)
    if (x.due <= g.t) {
      const err = buy(g, x.city, x.other, x.k, x.q, x.send);
      if (err) log(g, err);
      x.due += 720 * H;
    }
}
export function transfer(g: Game, i: number, j: number, k: string, q: number) {
  const a = g.ind!,
    s = a.stores[i],
    d = a.stores[j];
  if (
    !d ||
    s === d ||
    !Number.isSafeInteger(q) ||
    q <= 0 ||
    s.stock[k] < q ||
    d.stock[k] + q > capacity(g, j, k)
  )
    return false;
  move(g, s, k, -q, s.id, d.id);
  move(g, d, k, q, s.id, d.id);
  return true;
}
export function routeGas(
  g: Game,
  i: number,
  k: string,
  q: number,
  toHab: boolean,
) {
  const a = g.ind!,
    s = a.stores[i];
  if (
    !gases.includes(k) ||
    !Number.isSafeInteger(q) ||
    q <= 0 ||
    q > s.stock[k] ||
    (toHab && !["o2", "n2"].includes(k))
  )
    return false;
  const sky = ensure(g),
    c = sky.rooms[i];
  if (toHab && !fits(c, k, q)) return false;
  move(g, s, k, -q, s.id, toHab ? "Habitat" : "Ω");
  if (toHab) {
    c.air[k] += q;
    a.habitat[k] += q;
    trace(sky, g.t, s.id, s.id + ".hab", k, q);
    refresh(g);
  } else {
    external(sky, g.t, k, BigInt(q), s.id);
    a.injected[k] += q;
    a.air[k] += q;
  }
  return true;
}
