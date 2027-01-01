import { region, level } from "./climate.ts";
import { risk } from "./climate.ts";
import type { Game } from "./data.ts";
import type { Mix } from "./chemistry.ts";
export const R = 8.314462618;
// Same whole-gram molar convention as the industrial reactor tables.
export const molar: Mix = {
  n2: 28,
  o2: 32,
  co2: 44,
  co: 28,
  ar: 40,
  h2: 2,
  ch4: 16,
  water: 18,
};
export const gas = Object.keys(molar);
export const formula: Record<string, string> = {
  n2: "N₂",
  o2: "O₂",
  co2: "CO₂",
  co: "CO",
  ar: "Ar",
  h2: "H₂",
  ch4: "CH₄",
  water: "H₂O",
};
export const color = [
  "#80a6ff",
  "#58ebce",
  "#ffba7d",
  "#fa778e",
  "#ae9aef",
  "#b3def7",
  "#bed984",
  "#509edf",
];
export const radius = [3389500, 1737400, 6371000],
  gravity = [3.73, 1.62, 9.82];
export const surface = (body: number) => 4 * Math.PI * radius[body] ** 2;
export const kgPa = (body: number) => surface(body) / gravity[body];
export const refPa = [636, 0, 101325];
export const grams = (kg: number) => BigInt(Math.round(kg * 1000));
export const kg = (gram: string | bigint | number) => Number(gram) / 1000;
export const tonnes = (gram: string | bigint | number) => kg(gram) / 1000;
type Exact = Record<string, string>;
const empty = (): Mix => Object.fromEntries(gas.map((k) => [k, 0]));
const exact = (): Exact => Object.fromEntries(gas.map((k) => [k, "0"]));
export const totalMass = (pool: Exact) =>
  gas.reduce((v, k) => v + BigInt(pool[k]), 0n);
export function mixture(pool: Mix | Exact) {
  const moles = empty(),
    fraction = empty();
  let n = 0;
  for (const k of gas) {
    moles[k] = Number(pool[k] || 0) / molar[k];
    n += moles[k];
  }
  if (n) for (const k of gas) fraction[k] = moles[k] / n;
  return { n, moles, fraction };
}
function describe(pool: Mix | Exact, coefficient: number, pressure?: number) {
  const state = mixture(pool),
    p = pressure ?? state.n * coefficient,
    partial = empty();
  for (const k of gas) partial[k] = state.fraction[k] * p;
  return { ...state, p, partial };
}
export const volumeUnit = (R * 293.15) / 2.56;
import { bed,duration } from "./farm.ts";
export function room(earth = false, filled = true) {
  const air = empty();
  if (filled) {
    air.o2 = earth ? 260000 : 224000;
    air.n2 = earth ? 866250 : 394625;
  }
  return {
    air,bed:bed(),
    volume: volumeUnit,
    temp: 293.15,
    limit: 120000,
    leak: 0,
    carry: empty(),
    vent: true,
    reserve: filled ? 1500000 : 0,
    food: filled ? 1000000 : 0,
    scrubbed: 0,
    clean: 0,
    drinking: 0,
    waste: 0,
    dry: false,
    recovered: empty(),
    support: 0,
    stress: 0,
    crew: 0,
    isolated: false,
  };
}
export type Room = ReturnType<typeof room>;
export function indoor(c: Room) {
  return describe(c.air, (R * c.temp) / c.volume);
}
export function globalState(body: number, p = refPa[body], ppm?: Mix) {
  const initial = exact();
  const ratio =
    ppm ??
    (body === 0
      ? { co2: 951000, n2: 25900, ar: 19400, o2: 1600, co: 600, water: 210 }
      : body === 1
        ? {}
        : {
            n2: 780840,
            o2: 209460,
            ar: 9340,
            co2: 420,
            h2: 0.55,
            ch4: 1.9,
            co: 0.1,
            water: 10000,
          });
  const denom = gas.reduce((v, k) => v + (ratio[k] || 0) * molar[k], 0);
  if (denom && p > 0)
    for (const k of gas)
      initial[k] = grams(
        kgPa(body) * p * (((ratio[k] || 0) * molar[k]) / denom),
      ).toString();
  return {
    body,
    initial,
    world: { ...initial },
    lost: exact(),
    rooms: [room(body === 2)],
    ice: { ...empty(), co2: body === 0 ? 10000000 : 0 } as Mix,
    rock: { ...empty(), n2: body === 1 ? 0 : 10000000 } as Mix,
    dissolved: { ...empty(), co2: body === 2 ? 5000000 : 0 } as Mix,
    sequestered: empty(),
    loss: 0,
    upperK: [250, 400, 900][body],
    solar: 1,
    ledger: [] as {
      t: number;
      from: string;
      to: string;
      k: string;
      q: string;
    }[],
    history: [] as {
      t: number;
      p: number;
      delta: string;
      o2: number;
      co2: number;
    }[],
    plan: {
      recipe: "water",
      gas: "o2",
      pa: body === 2 ? 101325 : 1000,
      ratio: { ...empty(), o2: 21, n2: 79 } as Mix,
      plants: 10,
      kw: 500,
      budget: 100000,
      years: 100,
      origin: body === 2 ? 0 : 2,
    },
    legacy: false,
  };
}
export type Sky = ReturnType<typeof globalState>;
export function exterior(a: Sky) {
  const mass = totalMass(a.world),
    delta = mass - totalMass(a.initial);
  const equivalent = kg(mass) / kgPa(a.body);
  // Moon: never infer a continuum atmosphere from inventory alone.
  return {
    ...describe(a.world, 0, a.body === 1 ? 0 : equivalent),
    mass,
    delta,
    equivalent,
    valid: a.body !== 1,
    dp: kg(delta) / kgPa(a.body),
  };
}
export function trace(
  a: Sky,
  t: number,
  from: string,
  to: string,
  k: string,
  q: number | bigint,
) {
  if (!q) return;
  a.ledger.unshift({ t, from, to, k, q: String(q) });
  if (a.ledger.length > 120) a.ledger.pop();
}
export function external(
  a: Sky,
  t: number,
  k: string,
  delta: bigint,
  peer: string,
) {
  if (!gas.includes(k)) throw Error("Gas");
  const next = BigInt(a.world[k]) + delta;
  if (next < 0n) throw Error("Exterior exhausted");
  a.world[k] = String(next);
  trace(
    a,
    t,
    delta > 0n ? peer : "Ω",
    delta > 0n ? "Ω" : peer,
    k,
    delta < 0n ? -delta : delta,
  );
}
export function collectable(a: Sky, k: string, grams: number) {
  if (a.body === 1) return 0;
  const v = exterior(a);
  const scale = k === "co2" ? (a.body === 0 ? 500 : 35) : 100;
  return Math.min(
    Number(a.world[k]),
    Math.floor(grams * Math.min(1, v.partial[k] / scale)),
  );
}
export function ensure(g: Game) {
  const a = g.sky!;
  while (a.rooms.length < g.cities.length) a.rooms.push(room(false, false));
  return a;
}
export function refresh(g: Game) {
  if (!g.sky) return;
  const a = ensure(g);
  for (const [i, c] of a.rooms.entries()) {
    const units = g.sites.reduce(
      (v, s) =>
        v +
        (s.city === i
          ? s.kind === "hab"
            ? s.level
            : s.kind === "bunker"
              ? s.level * 2
              : 0
          : 0),
      0,
    );
    c.volume = Math.max(1, units) * volumeUnit;
  }
  g.p = Math.round(indoor(a.rooms[0]).p * 3600000);
}
export function fits(c: Room, k: string, q: number) {
  return indoor(c).p + ((q / molar[k]) * R * c.temp) / c.volume <= c.limit;
}
export function migrateSky(g: Game) {
  if (!g.ind) return;
  const a = (g.sky = globalState(g.w - 4)),
    old = g.ind;
  a.legacy = true;
  for (const k of gas) {
    const change = BigInt(old.injected[k]) - BigInt(old.captured[k]);
    if (change) external(a, g.t, k, change, "V0.2");
  }
  refresh(g);
}
export function reconstruct(g: Game, pa: number) {
  const c = g.sky!.rooms[0];
  const n = (pa * c.volume) / (R * c.temp);
  const x = Math.min(
    0.99,
    Math.max(
      0,
      ((g.w === 6 ? 21000 : 11340) + g.ind!.habitat.o2 * 0.08) /
        Math.max(pa, 1),
    ),
  );
  c.air.o2 = Math.round(n * x * molar.o2);
  c.air.n2 = Math.round(n * (1 - x) * molar.n2);
  refresh(g);
}
export function assess(
  state: ReturnType<typeof indoor>,
  temp: number,
  powered = true,
) {
  const { partial: p, fraction: x } = state;
  const flags: string[] = [];
  if (state.p < 50000 || state.p > 120000) flags.push("Pression|Pressure");
  if (p.o2 < 16000 || p.o2 > 25500) flags.push("O₂");
  if (p.co2 > 400) flags.push("CO₂");
  if (x.co * 1e6 >= 35) flags.push("CO");
  if (temp < 285 || temp > 303) flags.push("Température|Temperature");
  if (!powered) flags.push("Support");
  return {
    flags,
    fire: x.o2 > 0.3 || (x.o2 > 0.1 && (x.ch4 > 0.04 || x.h2 > 0.03)),
    toxic: x.co * 1e6 >= 35 || p.co2 > 400,
  };
}
// Deliberately hypothetical scenario envelopes, not a Jeans rate.
export function lossRate(a: Sky, k: string) {
  if (!a.loss) return 0;
  const binding =
    (gravity[a.body] * radius[a.body] * molar[k]) / (1000 * R * a.upperK);
  const thermal = Math.exp(-Math.min(700, binding)) * 1e-4;
  const wind = [1e-13, 1e-5, 1e-15][a.body] * Math.sqrt(28 / molar[k]);
  return Math.min(0.25, (thermal + wind) * a.solar * [0, 0.1, 1, 10][a.loss]);
}
export function escape(a: Sky, t: number, hours = 1) {
  if (!a.loss) return;
  for (const k of gas) {
    const pool = BigInt(a.world[k]);
    const fraction = -Math.expm1(hours * Math.log1p(-lossRate(a, k)));
    const q =
      (pool * BigInt(Math.floor(fraction * 1e21))) / 1000000000000000000000n;
    if (q) {
      external(a, t, k, -q, "∞");
      a.lost[k] = String(BigInt(a.lost[k]) + q);
    }
  }
}
export function climateInput(g: Game) {
  const a = g.sky!;
  return {
    composition: exterior(a).fraction,
    grams: { ...a.world },
    vapor: a.world.water,
    irradiance: null,
    albedo: null,
    heatCapacity: null,
    forcing: null,
    hydrosphereFlux: null,
    surfaceK: null,
    regions: g.ind!.stores.map((l) => l.region),
  };
}
export const airKeys = [
  "world.pa",
  "world.kg",
  "room.pa",
  "room.po2",
  "room.pco2",
  "room.toxic",
  "room.reserve",
  ...gas.map((k) => "world.ppm." + k),
  ...gas.map((k) => "room.ppm." + k),
  "world.deltaKg",
  "room.stress",
  "climate.temp",
  "climate.level",
  "climate.risk",
  "climate.done",
  "climate.water",
  "climate.co2",
  "battery.kwh","farm.food","farm.ready","farm.hunger","farm.harvest",
];
export const airNames = [
  "Extérieur · Pa|Outside · Pa",
  "Atmosphère · kg|Atmosphere · kg",
  "Habitat · Pa",
  "Habitat O₂ · Pa",
  "Habitat CO₂ · Pa",
  "Toxicité · 0/1|Toxicity · 0/1",
  "Secours O₂ · kg|Backup O₂ · kg",
  ...gas.map((k) => "Ω " + formula[k] + " · ppm"),
  ...gas.map((k) => "Hab. " + formula[k] + " · ppm"),
  "Δ Ω · kg",
  "Incident habitat · h",
  "Région °C",
  "Niveau m",
  "Submersion m",
  "Projet 0/1",
  "Aquifère kg",
  "CO₂ kg",
  "Batterie kWh","Rations kg|Food kg","Récolte prête 0/1|Ready 0/1","Faim h|Hunger h","Récoltes kg|Harvest kg",
];
export function airValues(g: Game, i = 0) {
  const a = ensure(g),
    e = exterior(a),
    c = a.rooms[i],
    v = indoor(c);
  return [
    e.p,
    kg(e.mass),
    v.p,
    v.partial.o2,
    v.partial.co2,
    +assess(v, c.temp).toxic,
    c.reserve / 1000,
    ...gas.map((k) => e.fraction[k] * 1e6),
    ...gas.map((k) => v.fraction[k] * 1e6),
    kg(e.delta),
    c.stress,
    ...(g.climate
      ? [
          region(g, i).temp - 273.15,
          level(region(g, i)),
          risk(g, i),
          +(
            g.climate.project.target > 0 &&
            g.climate.project.built === g.climate.project.target
          ),
          Number(region(g, i).ground) / 1000,
          Number(a.world.co2) / 1000,
          g.ind!.stores[0].battery / 1000,g.ind!.stores[i].stock.food/1000,+(c.bed.age>=duration(c.bed)),c.bed.hunger,c.bed.harvested/1000,
        ]
      : []),
  ];
}
