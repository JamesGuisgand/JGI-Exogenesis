import { H, initial, site, type Game } from "./data.ts";
import { keys } from "./buildings.ts";
import { region, risk, mean } from "./climate.ts";
import { warehouse, move } from "./ledger.ts";
import { ensure, indoor, room } from "./atmosphere.ts";
export const titles = [
  "",
  "La montée des eaux|Rising seas",
  "Le premier lac|First lake",
  "La longue nuit|The long night",
  "L’océan boréal|Northern ocean",
];
export function mission(id: number, d = 0, mode = 1, wall = Date.now()) {
  const g = initial([4, 6, 4, 5, 4][id], d, wall, mode),
    c = g.climate!;
  c.scenario = id;
  if (id === 1) {
    g.cities.push({ id: "c1", name: "Delta", lat: 0.17, lon: 1 });
    g.ind!.stores.push(warehouse(1));
    g.sky!.rooms.push(room(true));
    g.sites.push(site(1, 1, mode));
    g.ind!.stores[1].stock.water = 200000;
    g.money = 9500 * H;
  }
  if (id === 3) {
    g.tech.push(4);
    g.sites.push(site(keys.indexOf("reactor"), 0, mode));
    g.sites[g.sites.length - 1].on = false;
    g.ind!.stores[0].stock.o2 = 800000;
  }
  c.focus = region(g).id;
  return g;
}
export function disabled(g: Game, s: Game["sites"][number]) {
  return (
    !!g.climate &&
    ((s.kind === "solar" && g.climate.scenario === 3 && g.t / H < 336) ||
      (s.kind !== "levee" && risk(g, s.city) > 0))
  );
}
export function projectHour(g: Game) {
  const c = g.climate!,
    p = c.project;
  if (p.on) {
    const build = Math.min(1, p.target - p.built),
      cost = (build * 400 + p.built) * H;
    if (g.ind!.mode === 2 || g.money < cost) p.on = false;
    else {
      g.money -= cost;
      p.built += build;
    }
  }
  for (const [i, a] of ensure(g).rooms.entries()) {
    const active = (kind: string) =>
      g.sites.some(
        (s) => s.city === i && s.on && s.status === "OK" && s.kind === kind,
      );
    const outside = region(g, i).temp;
    if (c.scenario || active("dome") || Math.abs(a.temp - 293.15) > 0.001) {
      a.temp +=
        (outside - a.temp) /
        (active("bunker") ? 1000 : active("dome") ? 800 : 250);
      if (active("hab") || active("bunker"))
        a.temp += Math.max(-0.55, Math.min(0.55, 293.15 - a.temp));
      if (active("dome")) a.temp += Math.max(-1, Math.min(1, 293.15 - a.temp));
    }
    const l = g.ind!.stores[i];
    if (active("dome") && indoor(a).p > 30000 && a.temp >= 274) {
      const n = Math.min(10000, l.stock.water, 500000 - (c.pond[i] || 0));
      if (n > 0) {
        move(g, l, "water", -n, "stock", "pond");
        while (c.pond.length <= i) c.pond.push(0);
        c.pond[i] += n;
      }
    }
  }
  if (!c.scenario) return;
  const h = g.t / H;
  if (h === 24)
    g.logs.unshift([
      g.t,
      [
        "",
        "Vague de tempête • surcote maximale à 72 h",
        "Contrôle du lac • garder le dôme alimenté",
        "Nuit • encore 312 h sans production solaire",
        "Étude • comparer les flux orbitaux",
      ][c.scenario],
    ]);
  const a = g.sky!.rooms[0];
  const safe =
    a.temp > 280 &&
    a.temp < 305 &&
    a.support > 0 &&
    !a.dry &&
    indoor(a).partial.o2 > 12000;
  const protectedCities = g.cities.every((_, i) => risk(g, i) === 0);
  const lake =
    (c.pond[0] || 0) >= 200000 &&
    g.sites.some((s) => s.city === 0 && s.kind === "dome" && s.status === "OK");
  c.stable =
    safe &&
    [false, protectedCities && mean(g) < 295, lake, true, lake && c.study][
      c.scenario
    ]
      ? c.stable + 1
      : 0;
}
export function targets(g: Game) {
  const c = g.climate!,
    n = c.scenario;
  return [
    [g.t / H, [0, 96, 44, 336, 168][n]],
    [
      n === 1
        ? g.cities
            .slice(0, 2)
            .filter((_, i) =>
              g.sites.some((s) => s.kind === "levee" && s.city === i && s.on),
            ).length
        : n === 3
          ? g.ind!.stores[0].stock.o2 / 1000
          : (c.pond[0] || 0) / 1000,
      [0, 2, 200, 1, 200][n],
    ],
    [n === 4 ? +c.study : g.money / H, n === 4 ? 1 : 100],
    [c.stable, [0, 24, 24, 336, 120][n]],
  ];
}

// A local discharge, separate from the sealed pilot pond. No cross-city draw.
export function discharge(g: Game, i: number, grams: number) {
  const r = region(g, i),
    s = g.ind!.stores[i];
  if (!Number.isSafeInteger(grams) || grams <= 0 || s.stock.water < grams)
    return false;
  move(g, s, "water", -grams, s.id, r.id + ".surface");
  const phase = r.temp < 273.15 ? "ice" : "water";
  r[phase] = String(BigInt(r[phase]) + BigInt(grams));
  return true;
}
