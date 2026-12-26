import { heights, drain } from "./drainage.ts";
import type { Game } from "./data.ts";
import { surface, exterior, external } from "./atmosphere.ts";
const pi = Math.PI,
  H = 3600000,
  clamp = (n: number) => Math.max(0, Math.min(1, n));
export const cell = (lat: number, lon: number) =>
  12 * Math.min(5, Math.max(0, Math.floor(3 - (6 * lat) / pi))) +
  (((Math.floor(6 + (6 * lon) / pi) % 12) + 12) % 12);
export function seed(body: number) {
  const regions = Array.from({ length: 72 }, (_, id) => {
    const lat = ((2.5 - Math.floor(id / 12)) * pi) / 6,
      lon = (((id % 12) - 5.5) * pi) / 6,
      area =
        (surface(body) / 24) *
        (Math.sin(lat + pi / 12) - Math.sin(lat - pi / 12));
    const pole = Math.abs(lat) > 1.2,
      alt = heights[body][id],
      sea = body === 2 && alt < 0;
    const mass = (depth: number) =>
      String(BigInt(Math.round(depth * area * 1e6)));
    return {
      id,
      lat,
      lon,
      area,
      alt,
      sea,
      temp: [228, 212, 303][body] - [53, 90, 44][body] * Math.sin(lat) ** 2,
      sun: 0,
      humidity: 0,
      alpha: 0.25,
      flux: 0,
      latent: 0,
      ice: mass(pole && !sea ? (body === 1 ? 0.001 : 25) : 0),
      water: mass(sea ? -alt : 0),
      float: "0",
      ground: mass(body === 2 ? 1 : 0),
      frost: "0",
    };
  });
  return {
    regions,
    net: "0",
    dust: 0,
    focus: 32,
    scenario: 0,
    stable: 0,
    study: false,
    project: { target: 0, built: 0, region: 32, sign: 1, on: false },
    pond: [] as number[],
    history: [] as number[][],
  };
}
type Region = ReturnType<typeof seed>["regions"][number];
export function level(r: Region) {
  const d = (Number(r.water) + Number(r.float)) / 1e6 / r.area;
  return r.alt + (r.sea ? d : d < 100 ? Math.sqrt(400 * d) : 100 + d);
}
export function saturation(k: number) {
  const t = Math.max(110, Math.min(373, k));
  return t < 273.16
    ? Math.exp(9.550426 - 5723.265 / t + 3.53068 * Math.log(t) - 0.00728332 * t)
    : 611.657 * Math.exp(5420 * (1 / 273.16 - 1 / t));
}
export function heat(r: Region, j: number, C: number, p: number) {
  const excess = (r.temp - 273.15) * C + j;
  const from = excess > 0 ? "ice" : "water",
    to = excess > 0 ? "water" : r.sea ? "float" : "ice";
  const convert = (a: "ice" | "float" | "water") => {
    const max = BigInt(
      Math.floor(
        (Math.abs((r.temp - 273.15) * C + j) * r.area * 1000) / 334000,
      ),
    );
    const n = BigInt(r[a]) < max ? BigInt(r[a]) : max;
    r[a] = String(BigInt(r[a]) - n);
    r[to] = String(BigInt(r[to]) + n);
    const e = (Math.sign(excess) * Number(n) * 334) / r.area;
    j -= e;
    r.latent += e;
  };
  if (
    (excess < 0 && r.water !== "0") ||
    (excess > 0 && p >= 611.657 && r.ice !== "0")
  )
    convert(from);
  if (
    excess > 0 &&
    p >= 611.657 &&
    r.float !== "0" &&
    j + (r.temp - 273.15) * C > 0
  )
    convert("float");
  r.temp += j / C;
}
export function region(g: Game, i = 0) {
  const c = g.cities[i] || g.cities[0];
  return g.climate!.regions[cell(c.lat, c.lon)];
}
export function mean(g: Game) {
  return (
    g.climate!.regions.reduce((s, r) => s + r.temp * r.area, 0) /
    surface(g.w - 4)
  );
}
export function climateDay(g: Game) {
  const a = g.sky!,
    b = g.w - 4,
    c = g.climate!,
    air = exterior(a),
    h = g.t / H;
  const year = (2 * pi * h) / (24 * (b === 0 ? 687 : 365.25)),
    e = b === 0 ? 0.0934 : 0.0167,
    dist = (b === 0 ? 1.524 : 1) * (1 - e * Math.cos(year)),
    dec = (([25.2, 1.54, 23.44][b] * pi) / 180) * Math.sin(year);
  const { water } = air.partial;
  const tau = opacity(b, air.partial);
  const avg = mean(g),
    project = c.project;
  c.dust = b === 0 ? (g.event ? 0.35 : c.dust * 0.93) : 0;
  const heatWaste = new Float64Array(72);
  for (const s of g.sites)
    if (s.draw) heatWaste[region(g, s.city).id] += s.draw * 1000;
  const balances = { water: 0n, co2: 0n };
  for (const r of c.regions) {
    const { lat, lon, area } = r,
      cos = Math.cos(lat) * Math.cos(dec),
      sin = Math.sin(lat) * Math.sin(dec);
    const angle = Math.acos(Math.max(-1, Math.min(1, -sin / cos)));
    const noon =
      b === 1
        ? r.id === 0
          ? 0
          : Math.max(0, sin + cos * Math.cos(lon + (2 * pi * h) / 708.73))
        : (angle * sin + cos * Math.sin(angle)) / pi;
    r.sun = ((1361 * noon) / dist ** 2) * (1 - c.dust);
    const cover = clamp(
      (Number(r.ice) + Number(r.float) + Number(r.frost)) / area / 5000,
    );
    const base = b === 1 ? 0.12 : b === 2 ? (r.sea ? 0.27 : 0.32) : 0.24;
    r.alpha = base + (0.62 - base) * cover;
    const art =
      project.on && r.id === project.region
        ? (project.sign * project.built * 1e6 * 0.75 * r.sun) / area
        : 0;
    const C = r.sea ? 1.8e8 : b === 1 ? 1.6e6 : b === 2 ? 3e7 : 5e6;
    const waste = heatWaste[r.id] / area;
    r.flux =
      r.sun * (1 - r.alpha) +
      art +
      waste +
      [0.65, 0, 2][b] * (avg - r.temp) -
      (5.670374419e-8 * r.temp ** 4) / (1 + tau);
    r.latent = 0;
    const exchange = (
      pool: "ice" | "water" | "frost",
      rate: number,
      L: number,
    ) => {
      const gas = pool === "frost" ? "co2" : "water";
      let n = BigInt(Math.trunc(rate * area * 1000));
      if (n > BigInt(r[pool])) n = BigInt(r[pool]);
      const available = BigInt(a.world[gas]) + balances[gas];
      if (-n > available) n = -available;
      balances[gas] += n;
      r[pool] = String(BigInt(r[pool]) - n);
      r.latent += (Number(n) * L) / 1000 / area;
    };
    const sat = saturation(r.temp);
    r.humidity = clamp(water / sat);
    const ice = r.temp < 273.15 || (air.p < 611.657 && r.water === "0");
    exchange(
      ice ? "ice" : "water",
      Math.max(-1, Math.min(1, (sat - water) * 0.001)),
      ice ? 2834000 : 2500000,
    );
    if (b === 0)
      exchange(
        "frost",
        Math.max(-3, Math.min(3, (r.temp - 148) * 0.1)),
        590000,
      );
    heat(r, r.flux * 86400 - r.latent, C, air.p);
    if (!r.sea && r.water !== "0") {
      const n = BigInt(r.water) / 1000n;
      r.water = String(BigInt(r.water) - n);
      r.ground = String(BigInt(r.ground) + n);
    }
  }
  for (const k of ["water", "co2"] as const)
    if (balances[k]) {
      external(a, g.t, k, balances[k], "Climate");
      c.net = String(BigInt(c.net) + balances[k]);
    }
  drain(c.regions, level);
  const seas = c.regions.filter((r) => r.sea);
  if (seas.length) {
    const total = seas.reduce((s, r) => s + BigInt(r.water), 0n),
      area = seas.reduce((s, r) => s + r.area, 0);
    // Solve the shared level using displaced volume, excluding dry shelves.
    let wet = seas,
      z = 0;
    for (;;) {
      z =
        (Number(total) / 1e6 +
          wet.reduce((s, r) => s + r.area * r.alt - Number(r.float) / 1e6, 0)) /
        wet.reduce((s, r) => s + r.area, 0);
      const next = wet.filter(
        (r) => z > r.alt + Number(r.float) / 1e6 / r.area,
      );
      if (!next.length || next.length === wet.length) break;
      wet = next;
    }
    let left = total;
    for (const r of seas) {
      const amount = BigInt(
        Math.max(0, Math.floor((z - r.alt) * 1e6 * r.area - Number(r.float))),
      );
      const q = amount < left ? amount : left;
      r.water = String(q);
      left -= q;
    }
    wet[0].water = String(BigInt(wet[0].water) + left);
  }
  c.history.push([h, mean(g), level(region(g)), exterior(a).p]);
  if (c.history.length > 120) c.history.shift();
}
export function risk(g: Game, i: number) {
  if (!g.climate) return 0;
  const r = region(g, i),
    coast = g.climate.scenario === 1 && i < 2;
  const tide = coast ? Math.min(2, g.t / H / 36) : 0;
  if (!coast && level(r) < (r.sea ? 2 : r.alt + 30)) return 0;
  const height = g.sites.reduce(
    (v, s) =>
      s.city === i && s.on && s.kind === "levee" ? v + 3 * s.level : v,
    0,
  );
  return Math.max(
    0,
    (coast ? tide - 1 : r.sea ? level(r) - 2 : level(r) - r.alt - 30) - height,
  );
}
export function opacity(
  b: number,
  { water, co2, ch4 }: Record<string, number>,
) {
  return b === 1
    ? 0
    : b === 2
      ? 0.35 +
        0.04 * Math.log1p(co2 / 5) +
        0.028 * Math.log1p(water) +
        0.01 * Math.log1p(ch4)
      : 0.016 * Math.log1p(co2 / 20) +
        0.01 * Math.log1p(water) +
        0.005 * Math.log1p(ch4);
}
