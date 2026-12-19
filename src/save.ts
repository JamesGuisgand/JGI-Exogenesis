import { type Game, initial, worlds, profiles } from "./data.ts";
import { buildings } from "./buildings.ts";
import { tech } from "./tech.ts";
export function restore(raw: string): Game {
  const g = JSON.parse(raw);
  if (g.v === 0) {
    g.v = 1;
    g.rules = [];
    g.any = true;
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
    g.v !== 1 ||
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
      !idx(s.key, 11) ||
      !idx(s.level, 100000) ||
      s.high - s.low < 1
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
    if (!idx(r.key, 11)) throw Error("Rule");
  }
  for (const l of g.logs)
    if (!Array.isArray(l) || !n(l[0]) || typeof l[1] !== "string")
      throw Error("Log");
  for (const l of g.history)
    if (!Array.isArray(l) || l.length !== 12 || !l.every(Number.isFinite))
      throw Error("History");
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
    try {
      restore(prev);
      storage.setItem(key + ".bak", prev);
    } catch {}
  }
  storage.setItem(key, JSON.stringify(g));
}
