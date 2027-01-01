import { seed } from "./climate.ts";
import {
  gas,
  migrateSky,
  reconstruct,
  room,
  globalState,
} from "./atmosphere.ts";
import { airOffset } from "./data.ts";
import { keys, originalKeys } from "./buildings.ts";
import { extra, ledger, sumStock } from "./ledger.ts";
import { ids, recipes, allowed } from "./chemistry.ts";
import { metrics, metricKeys } from "./data.ts";
const legacy = [
  "solar",
  "hab",
  "water",
  "gas",
  "mine",
  "green",
  "bunker",
  "recycle",
  "grid",
];
const projects = ["loops", "mining", "biomes", "underground", "microgrid"];
const campaigns = [
  "mars42",
  "moon36",
  "earth26",
  "earth90",
  "mars24",
  "moon24",
  "earth24",
];
export function encode(g: Game) {
  return JSON.stringify({
    ...g,
    campaign: campaigns[g.w],
    metricOrder: metricKeys,
    sites: g.sites.map((s) => ({ ...s, metric: metricKeys[s.key] })),
    rules: g.rules.map((s) => ({ ...s, metric: metricKeys[s.key] })),
    research: g.tech.map((i) => projects[i]),
    jobs: g.jobs.map((j) => ({
      ...j,
      kind: j.id < 0 ? projects[~j.id] : keys[j.id],
    })),
  });
}
import { type Game, initial, worlds, profiles } from "./data.ts";
import { buildings } from "./buildings.ts";
import { tech } from "./tech.ts";
export function restore(raw: string): Game {
  const g = JSON.parse(raw);
  if (
    g.iris !== undefined &&
    (!g.iris ||
      g.w !== 4 ||
      !g.ind ||
      !g.sky ||
      !Number.isInteger(g.iris.step) ||
      g.iris.step < 0 ||
      g.iris.step > 27 ||
      typeof g.iris.checkpoint !== "string" ||
      !Array.isArray(g.iris.skipped) ||
      typeof g.iris.note !== "string" ||
      typeof g.iris.path !== "string")
  )
    throw Error("IRIS");
  if (g.v === 0) {
    g.v = 1;
    g.rules = [];
    g.any = true;
  }
  if (g.v === 1) {
    if (![0, 1, 2, 3].includes(g.w)) throw Error("V1");
    g.v = 2;
    g.ind = null;
    for (const [i, c] of g.cities.entries()) c.id = "c" + i;
    for (const s of g.sites) {
      if (!Number.isInteger(s.id) || !legacy[s.id])
        throw Error("Legacy building");
      s.id = keys.indexOf(legacy[s.id]);
      Object.assign(s, extra(s.id));
    }
    for (const j of g.jobs)
      if (j.id >= 0) {
        if (!legacy[j.id]) throw Error("Legacy job");
        j.id = keys.indexOf(legacy[j.id]);
      }
  } else if (g.v === 2 || g.v === 3 || g.v === 4 || g.v === 5) {
    if (g.campaign) g.w = campaigns.indexOf(g.campaign);
    if (g.research) g.tech = g.research.map((k: string) => projects.indexOf(k));
    delete g.campaign;
    delete g.research;
    for (const s of g.sites) s.id = keys.indexOf(s.kind);
    for (const j of g.jobs)
      if (j.kind) {
        if (!projects.includes(j.kind) && !keys.includes(j.kind))
          throw Error("Job key");
        j.id = projects.includes(j.kind)
          ? ~projects.indexOf(j.kind)
          : keys.indexOf(j.kind);
        delete j.kind;
      }
  }
  if (g.v === 2) {
    g.sky = null;
    for (const s of g.sites) {
      s.routes ??= {};
      s.gasId ??= "o2";
    }
    if (g.ind) {
      const pa = g.p / 3600000;
      if (g.w < 4 || g.w > 6) throw Error("World");
      migrateSky(g);
      reconstruct(g, pa);
      g.v = 3;
      if (!g.metricOrder)
        for (const h of g.history) {
          if (h.length !== airOffset + 1) throw Error("Bad historical metrics");
          while (h.length < metricKeys.length + 1) h.push(0);
        }
    }
  }
  if (g.v === 3 && g.ind) {
    g.v = 4;
    g.climate = seed(g.w - 4);
  } else if (!g.ind) g.climate = null;
  if (
    g.ind &&
    (g.climate?.regions?.length !== 72 ||
      g.climate.regions.some(
        (r: any, i: number) =>
          r.id !== i ||
          !Number.isFinite(r.temp) ||
          !(r.area > 0) ||
          ["ground", "water", "float", "ice", "frost"].some(
            (k) => !/^\d+$/.test(r[k]),
          ),
      ))
  )
    throw Error("Climate");
  if(g.v===4 && g.ind){
    for(const c of g.sky.rooms)c.bed=room().bed;
    if(!g.metricOrder)for(const h of g.history)if(h.length===metrics.length-3)h.push(0,0,0,0)
    g.v=5
  }
  if (g.metricOrder) {
    for (const s of [...g.sites, ...g.rules]) {
      s.key = metricKeys.indexOf(s.metric);
      delete s.metric;
    }
    if (g.ind)
      g.history = g.history.map((row: number[]) => [
        row[0],
        ...metricKeys.map((key) => {
          const i = g.metricOrder.indexOf(key);
          return i < 0 ? 0 : row[i + 1];
        }),
      ]);
    delete g.metricOrder;
  }
  if (g.ind) {
    g.ind.duty ??= [];
    g.ind.ceiling ??= 0;
    g.ind.bus ??= 0;
    g.ind.opening ??= [];
  }
  const n = Number.isSafeInteger,
    idx = (i: number, l: number) => n(i) && i >= 0 && i < l;
  function shape(obj: any, template: any) {
    if (
      !obj ||
      Object.keys(template).some((k) =>
        Array.isArray(template[k])
          ? !Array.isArray(obj[k])
          : typeof obj[k] !== typeof template[k] ||
            (typeof obj[k] === "number" && !Number.isFinite(obj[k])),
      )
    )
      throw Error("Schema");
  }
  const a = initial();
  shape(g, a);
  if (
    g.v !== (g.ind ? 5 : 2) ||
    !idx(g.w, worlds.length) ||
    !idx(g.d, profiles.length) ||
    ![1, 60, 600, 3600].includes(g.speed) ||
    !g.cities.length ||
    g.sites.length > 500 ||
    g.rules.length > 30 ||
    g.jobs.length > 500 ||
    ![
      "money",
      "water",
      "p",
      "bio",
      "wall",
      "t",
      "until",
      "deadline",
      "pop",
      "event",
    ].every((k) => n(g[k]) && g[k] >= 0) ||
    g.t > 3e14 ||
    g.until > 3e14 ||
    g.history.length > 120 ||
    g.logs.length > 40 ||
    g.tech.some((i: number) => !idx(i, tech.length))
  )
    throw Error("Invalid");
  for (const c of g.cities) shape(c, a.cities[0]);
  for (const s of g.sites) {
    shape(s, a.sites[0]);
    if (
      !idx(s.id, buildings.length) ||
      !idx(s.city, g.cities.length) ||
      !idx(s.key, g.ind ? metrics.length : 11) ||
      !idx(s.priority, 4) ||
      s.level < 1 ||
      (!g.ind && s.id >= 9) ||
      !idx(s.level, 100000) ||
      (s.key >= airOffset ? s.high <= s.low : s.high - s.low < 1)
    )
      throw Error("Site");
  }
  for (const j of g.jobs)
    if (
      !n(j.end) ||
      j.end <= g.t ||
      !(
        idx(j.id, buildings.length) ||
        (j.id < 0 && n(j.id) && j.id >= -tech.length)
      ) ||
      !idx(j.city, g.cities.length) ||
      !(j.upgrade === -1 || idx(j.upgrade, g.sites.length))
    )
      throw Error("Job");
  for (const r of g.rules) {
    shape(r, { key: 1, above: true, target: 1 });
    if (
      (r.colony && !g.cities.some((c: any) => c.id === r.colony)) ||
      !idx(r.key, g.ind ? metrics.length : 11)
    )
      throw Error("Rule");
  }
  for (const l of g.logs)
    if (!Array.isArray(l) || !n(l[0]) || typeof l[1] !== "string")
      throw Error("Log");
  for (const l of g.history)
    if (
      !Array.isArray(l) ||
      l.length !== (g.ind ? metrics.length + 1 : 12) ||
      !l.every(Number.isFinite)
    )
      throw Error("History");
  if (g.w >= 4 !== Boolean(g.ind)) throw Error("Scenario");
  if (g.ind) {
    const sky = g.sky;
    const c = g.climate,
      ref = seed(g.w - 4);
    shape(c, ref);
    shape(c.project, ref.project);
    if (
      !idx(c.focus, 72) ||
      !idx(c.scenario, 5) ||
      !idx(c.project.region, 72) ||
      !idx(c.project.target, 100001) ||
      !idx(c.project.built, c.project.target + 1) ||
      Math.abs(c.project.sign) !== 1 ||
      !c.pond.every((x: number) => idx(x, 500001)) ||
      !/^[-]?\d+$/.test(c.net)
    )
      throw Error("Climate project");
    c.regions.forEach((r: any, i: number) => {
      shape(r, ref.regions[i]);
      if (r.area !== ref.regions[i].area || r.temp < 0 || r.temp > 1000)
        throw Error("Climate region");
    });
    shape(sky, globalState(g.w - 4));
    shape(sky.plan, globalState(g.w - 4).plan);
    if (
      !gas.includes(sky.plan.gas) ||
      !Object.hasOwn(recipes, sky.plan.recipe) ||
      !idx(sky.plan.origin, 3) ||
      gas.some(
        (k) => !Number.isFinite(sky.plan.ratio[k]) || sky.plan.ratio[k] < 0,
      )
    )
      throw Error("Plan");
    for (const pool of [sky.ice, sky.rock, sky.dissolved, sky.sequestered])
      for (const k of gas)
        if (!n(pool[k]) || pool[k] < 0) throw Error("Pocket");
    if (
      sky.body !== g.w - 4 ||
      !idx(sky.loss, 4) ||
      sky.rooms.length !== g.cities.length ||
      sky.upperK <= 0 ||
      sky.solar < 0
    )
      throw Error("Sky");
    for (const obj of [sky.initial, sky.world, sky.lost])
      for (const k of gas)
        if (typeof obj[k] !== "string" || !/^\d{1,55}$/.test(obj[k]))
          throw Error("Exact mass");
    for (const c of sky.rooms) {
      c.clean ??= 0;
      c.drinking ??= 0;
      c.waste ??= 0;
      c.dry ??= false;
      shape(c, room());
      shape(c.bed,room().bed)
      for(const v of Object.values(c.bed))if(typeof v!=="boolean"&&(!Number.isSafeInteger(v)||Number(v)<0))throw Error("Crop")
      if(c.bed.age>(c.bed.slow?16:8)||c.bed.lots>100000000)throw Error("Crop bounds")
      if ([c.clean, c.drinking, c.waste].some((x) => !n(x) || x < 0))
        throw Error("Water");
      if (
        c.temp <= 0 ||
        c.volume <= 0 ||
        c.leak < 0 ||
        c.leak > 1 ||
        !n(c.reserve) ||
        c.reserve < 0 ||
        !n(c.scrubbed) ||
        c.scrubbed < 0 ||
        !n(c.food) ||
        c.food < 0
      )
        throw Error("Habitat");
      for (const k of gas)
        if (
          !n(c.air[k]) ||
          c.air[k] < 0 ||
          !n(c.recovered[k]) ||
          c.recovered[k] < 0 ||
          !Number.isFinite(c.carry[k])
        )
          throw Error("Gas");
    }
    for (const s of g.sites) {
      if (
        !gas.includes(s.gasId) ||
        (["iceVent", "purify"].includes(s.kind) && s.gasId !== "co2") ||
        (s.kind === "rockVent" && s.gasId !== "n2") ||
        !s.routes ||
        Object.entries(s.routes).some(
          ([k, v]) =>
            !ids.includes(k) ||
            typeof v !== "string" ||
            ![
              "stock",
              "reserve",
              "outside",
              "habitat",
              ...g.cities.map((c: any) => c.id),
            ].includes(v),
        )
      )
        throw Error("Router");
    }
    for (const h of sky.history)
      if (typeof h.delta !== "string" || !/^-?\d+$/.test(h.delta))
        throw Error("Trace");
    const a = g.ind,
      template = ledger(g.w, 0);
    shape(a, template);
    if (
      a.stores.length !== g.cities.length ||
      !idx(a.mode, 4) ||
      !a.quotas ||
      typeof a.quotas !== "object"
    )
      throw Error("Ledger");
    function mix(m: any) {
      for (const k of ids) if (!n(m[k]) || m[k] < 0) throw Error("Mass");
    }
    for (const m of [
      a.air,
      a.trapped,
      a.habitat,
      a.imports,
      a.exports,
      a.injected,
      a.captured,
      a.consumed,
    ])
      mix(m);
    for (const [i, l] of a.stores.entries()) {
      shape(l, template.stores[0]);
      if (
        l.id !== "c" + i ||
        l.id !== g.cities[i].id ||
        l.battery < 0 ||
        !n(l.battery)
      )
        throw Error("Local");
      for (const m of [l.geo, l.stock, l.in, l.out, l.used]) mix(m);
      for (const h of l.history)
        shape(h, { t: 0, k: "", q: 1, src: "", dst: "" });
    }
    for (const s of g.sites) {
      const r = recipes[s.recipe];
      if (
        s.recipe
          ? !r || r.machine !== s.kind || !allowed(r, a.mode)
          : Object.values(recipes).some((r) => r.machine === s.kind)
      )
        throw Error("Recipe");
    }
    for (const t of [...a.ships, ...a.requests]) {
      if (
        !idx(t.city, g.cities.length) ||
        !idx(t.other, 3) ||
        t.other === g.w - 4 ||
        !ids.includes(t.k) ||
        !n(t.q) ||
        t.q <= 0 ||
        !n(t.due) ||
        typeof t.send !== "boolean"
      )
        throw Error("Route");
    }
    for (const x of a.ships)
      if (!n(x.price) || !n(x.cost) || !n(x.id) || x.cost < 0 || x.price < 0)
        throw Error("Cost");
    if (
      a.requests.some((x: any) => x.due <= g.t) ||
      sumStock(g, "water") * 3600 !== g.water
    )
      throw Error("Stock");
  }
  return g;
}
export function read(key: string, storage = localStorage) {
  for (const suffix of ["", ".bak"])
    try {
      return restore(storage.getItem(key + suffix)!);
    } catch {}
}
export function write(key: string, g: Game, storage = localStorage) {
  const prev = storage.getItem(key);
  if (prev) {
    let old: Game | undefined;
    try {
      old = restore(prev);
    } catch {}
    if (!old) throw Error("Preserve unreadable original");
    if (JSON.parse(prev).v < 5 && !storage.getItem(key + ".original"))
      storage.setItem(key + ".original", prev);
    storage.setItem(key + ".bak", prev);
  }
  storage.setItem(key, encode(g));
}
export function recover(key: string, storage = localStorage) {
  const prev = storage.getItem(key);
  if (!prev) return;
  try {
    return restore(prev);
  } catch {
    const b = storage.getItem(key + ".bak");
    if (b) {
      const game = restore(b);
      if (!storage.getItem(key + ".rejected"))
        storage.setItem(key + ".rejected", prev);
      else throw Error("Unreadable");
      storage.setItem(key, b);
      return game;
    }
    throw Error("Unreadable");
  }
}
