import { demand } from "./population.ts";
import { type Game, H } from "./data.ts";
import { capacity, move } from "./ledger.ts";
import {
  type Room,
  indoor,
  external,
  ensure,
  trace,
  assess,
  refresh,
  exterior,
  escape,
  collectable,
  fits,
  gas,
} from "./atmosphere.ts";
import { log } from "./events.ts";
type Unit = Game["sites"][number];
export const pumps: Record<string, number> = {
  separatorGas: 5000,
  inject: 8000,
  iceVent: 2000,
  rockVent: 2000,
  vault: 4000,
  purify: 4000,
  reclaim: 3000,
  compressor: 3000,
};
export function pump(g: Game, s: Unit) {
  const a = ensure(g),
    i = s.city,
    c = a.rooms[i],
    l = g.ind!.stores[i],
    k = s.gasId,
    kind = s.kind;
  const max = pumps[kind] * s.level,
    space = Math.max(0, capacity(g, i, k) - l.stock[k]);
  if (kind === "inject" || kind === "vault" || kind === "compressor") {
    let q = Math.min(
      max,
      l.stock[k],
      (g.ind!.opening[i]?.[k] ?? 0) + l.in[k] - l.out[k],
    );
    if (kind === "compressor") {
      if (k !== "o2") return 0;
      q = Math.min(q, 2500000 - c.reserve);
    }
    if (q <= 0) return 0;
    move(g, l, k, -q, l.id, kind);
    l.out[k] += q;
    if (kind === "inject") {
      external(a, g.t, k, BigInt(q), l.id);
      g.ind!.injected[k] += q;
    } else {
      if (kind === "vault") a.sequestered[k] += q;
      else c.reserve += q;
      trace(a, g.t, l.id, kind, k, q);
    }
    return q;
  }
  let q = 0;
  if (kind === "separatorGas") {
    q = collectable(a, k, Math.min(max, space));
    if (q) {
      external(a, g.t, k, -BigInt(q), l.id);
      g.ind!.captured[k] += q;
    }
  } else if (kind === "purify") {
    if (k !== "co2") return 0;
    q = Math.min(c.scrubbed, max, space);
    c.scrubbed -= q;
  } else {
    const source: Record<string, number> =
      kind === "iceVent" ? a.ice : kind === "rockVent" ? a.rock : c.recovered;
    q = Math.min(source[k], max, space);
    source[k] -= q;
  }
  if (q) {
    move(g, l, k, q, kind, l.id);
    l.in[k] += q;
    if (kind !== "separatorGas") trace(a, g.t, kind, l.id, k, q);
  }
  return q;
}
export function deliverProduct(g: Game, s: Unit, k: string, q: number) {
  const a = ensure(g),
    i = s.city,
    dest = s.routes[k],
    l = g.ind!.stores[i];
  if (dest === "outside") {
    external(a, g.t, k, BigInt(q), s.recipe);
    g.ind!.injected[k] += q;
  } else if (dest === "habitat") {
    a.rooms[i].air[k] += q;
    trace(a, g.t, s.recipe, l.id + ".hab", k, q);
  } else if (dest === "reserve") {
    a.rooms[i].reserve += q;
    trace(a, g.t, s.recipe, l.id + ".reserve", k, q);
  } else if (dest?.startsWith("c") && a.rooms[+dest.slice(1)]) {
    const d = g.ind!.stores[+dest.slice(1)];
    move(g, d, k, q, s.recipe + "@" + l.id, d.id);
    d.in[k] += q;
  } else {
    move(g, l, k, q, s.recipe, l.id);
    l.in[k] += q;
  }
}
export function canRoute(g: Game, s: Unit, k: string, q: number) {
  const dest = s.routes[k],
    c = ensure(g).rooms[s.city];
  if (dest === "outside") return gas.includes(k);
  if (dest === "habitat")
    return ["o2", "n2", "ar"].includes(k) && fits(c, k, q);
  if (dest === "reserve") return k === "o2" && c.reserve + q <= 2500000;
  const i = dest?.startsWith("c") ? +dest.slice(1) : s.city,
    l = g.ind!.stores[i];
  return !!l && l.stock[k] + q <= capacity(g, i, k);
}
export function ventLeak(g: Game, i: number, recovery: number) {
  const a = ensure(g),
    c = a.rooms[i];
  if (!c.leak) return;
  for (const k of gas) {
    const raw = c.air[k] * c.leak + c.carry[k],
      q = Math.min(c.air[k], Math.floor(raw));
    c.carry[k] = raw - q;
    if (!q) continue;
    const saved = Math.min(q, recovery);
    recovery -= saved;
    c.air[k] -= q;
    c.recovered[k] += saved;
    trace(a, g.t, "c" + i + ".hab", "c" + i + ".return", k, saved);
    if (q > saved) external(a, g.t, k, BigInt(q - saved), "c" + i + ".hab");
  }
}
import {meals} from "./farm.ts"
export function lifeHour(g: Game) {
  const a = ensure(g);
  let left = g.pop,
    severe = false;
  for (const [i, c] of a.rooms.entries()) {
    const sites = g.sites.filter(
      (s) => s.city === i && s.on && s.status === "OK",
    );
    const level = (key: string) =>
      sites.reduce((v, s) => v + (s.kind === key ? s.level : 0), 0);
    const hab = level("hab") + level("bunker");
    c.support = hab + level("scrubber");
    const beds = g.sites.reduce(
      (v, s) =>
        v +
        (s.city === i && s.on
          ? (s.kind === "hab" ? 120 : s.kind === "bunker" ? 250 : 0) * s.level
          : 0),
      0,
    );
    c.crew = c.isolated ? 0 : Math.min(left, beds);
    left -= c.crew;
    const occupied = c.crew > 0,
      from = "c" + i + ".hab";
    const store=g.ind!.stores[i],need=demand(c.crew,0)*1000;
    const recycle=Math.min(c.waste,level("recycle")*4000,Math.max(0,100000-c.clean));
    c.waste-=recycle;c.clean+=recycle
    const tap=Math.min(c.clean,Math.max(0,need-c.drinking));c.clean-=tap;c.drinking+=tap
    const raw=Math.min(store.stock.water,Math.max(0,need-c.drinking))
    if(raw){move(g,store,"water",-raw,store.id,from);store.out.water+=raw;c.drinking+=raw}
    const used=Math.min(c.drinking,need);c.drinking-=used;c.waste+=used;g.ind!.consumed.water+=used;c.dry=used<need
    if(c.dry)severe=true
    meals(g,i)
    const m = Math.min(
      c.crew,
      Math.floor(c.food / 9),
      Math.floor(c.air.o2 / 24),
    );
    if (m) {
      c.food -= 9 * m;
      c.air.o2 -= 24 * m;
      c.air.co2 += 33 * m;
      trace(a, g.t, from, "resp.", "o2", 24 * m);
      trace(a, g.t, from + ".food", "resp.", "c", 9 * m);
      trace(a, g.t, "resp.", from, "co2", 33 * m);
    }
    if (c.vent && c.support) {
      const l = g.ind!.stores[i];
      const n2need = Math.max(
        0,
        Math.floor(
          (((g.w === 6 ? 79200 : 36080) - indoor(c).partial.n2) *
            28 *
            c.volume) /
            (8.314462618 * c.temp) +
            1e-7,
        ),
      );
      const fill = Math.min(n2need, l.stock.n2, 25000 * c.support);
      if (fill && fits(c, "n2", fill)) {
        move(g, l, "n2", -fill, l.id, from);
        l.out.n2 += fill;
        c.air.n2 += fill;
        trace(a, g.t, l.id, from, "n2", fill);
      }
      const scrub = Math.min(c.air.co2, 5000 * c.support,Math.max(0,1800000*c.support-c.scrubbed));
      c.air.co2 -= scrub;
      c.scrubbed += scrub;
      trace(a, g.t, from, from + ".filter", "co2", scrub);
      const required = Math.max(
        0,
        Math.floor(
          (((g.w === 6 ? 20800 : 17920) - indoor(c).partial.o2) *
            32 *
            c.volume) /
            (8.314462618 * c.temp) +
            1e-7,
        ),
      );
      const add = Math.min(required, c.reserve, 5000 * c.support);
      if (add && fits(c, "o2", add)) {
        c.reserve -= add;
        c.air.o2 += add;
        trace(a, g.t, from + ".reserve", from, "o2", add);
      }
    }
    ventLeak(g, i, level("catcher") * 2000);
    const v = indoor(c);
    const alarm =
      occupied &&
      (c.dry || !c.support ||
        m < c.crew ||
        assess(v, c.temp).flags.length > 0 ||
        v.p > c.limit);
    c.stress = alarm ? c.stress + 1 : Math.max(0, c.stress - 1);
    if (c.stress === 1 && alarm)
      log(
        g,
        "Alerte habitat · " +
          g.cities[i].name +
          "|Habitat alert · " +
          g.cities[i].name,
      );
    if (occupied && c.stress >= 12) severe = true;
  }
  escape(a, g.t);
  refresh(g);
  if (g.t % (6 * H) === 0) {
    const e = exterior(a);
    a.history.push({
      t: g.t,
      p: e.p,
      delta: String(e.delta),
      o2: e.fraction.o2,
      co2: e.fraction.co2,
    });
    if (a.history.length > 120) a.history.shift();
  }
  return severe;
}
