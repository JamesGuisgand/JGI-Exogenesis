import type { Game } from "./data.ts";
import { capacity, move } from "./ledger.ts";
import { ensure, trace } from "./atmosphere.ts";

// One crop bed per habitat, lit by all its powered greenhouse units.
export function bed() {
  return {
    lots: 0,
    age: 0,
    slow: false,
    auto: true,
    serve: false,
    harvested: 0,
    served: 0,
    hunger: 0,
    missed: 0,
    rate: 0,
    wh: 0,
    processed: 0,
  };
}
export const duration = (b: ReturnType<typeof bed>) => (b.slow ? 16 : 8);
export const yieldGrams = (b: ReturnType<typeof bed>) =>
  30 * Math.floor(b.lots * (b.slow ? 0.875 : 0.75));
function transfer(g: Game, i: number, k: string, q: number) {
  const l = g.ind!.stores[i],
    name = l.id + ".farm";
  move(g, l, k, q, q > 0 ? name : l.id, q > 0 ? l.id : name);
  if (q > 0) l.in[k] += q;
  else {
    l.out[k] -= q;
    g.ind!.consumed[k] -= q;
  }
}
export function harvest(g: Game, i: number) {
  const b = ensure(g).rooms[i].bed,
    l = g.ind!.stores[i],
    food = yieldGrams(b),
    res = b.lots * 30 - food;
  if (b.age < duration(b) || !b.lots) return false;
  for (const [k, q] of Object.entries({ food, bio: res, nut: b.lots }))
    if (l.stock[k] + q > capacity(g, i, k)) return false;
  if (food) transfer(g, i, "food", food);
  if (res) transfer(g, i, "bio", res);
  transfer(g, i, "nut", b.lots);
  b.harvested += food;
  b.lots = b.age = 0;
  return true;
}
export function grow(g: Game, i: number, level: number) {
  const a = ensure(g),
    r = a.rooms[i],
    b = r.bed,
    l = g.ind!.stores[i],
    s = l.stock;
  if (b.age >= duration(b)) return "✓ / kg";
  if (r.temp < 278 || r.temp > 310 || r.isolated) return "K / Habitat";
  const limits = [
    Math.floor((r.scrubbed + s.co2) / 44),
    Math.floor(s.water / 18),
    s.nut,
    Math.floor((capacity(g, i, "o2") - s.o2) / 32),
  ];
  const n = Math.max(0, Math.min(12 * level, ...limits));
  if (!n)
    return ["− CO₂", "− H₂O", "− Nut", "+ O₂"][
      limits.indexOf(Math.min(...limits))
    ];
  const recovered = Math.min(44 * n, r.scrubbed);
  r.scrubbed -= recovered;
  if (recovered)
    trace(a, g.t, l.id + ".filter", l.id + ".farm", "co2", recovered);
  if (recovered < 44 * n) transfer(g, i, "co2", recovered - 44 * n);
  transfer(g, i, "water", -18 * n);
  transfer(g, i, "nut", -n);
  transfer(g, i, "o2", 32 * n);
  b.lots += n;
  b.rate += n;
  b.wh += 28000 * level;
  return "";
}
export function finishCrop(g: Game, i: number) {
  const r = ensure(g).rooms[i],
    b = r.bed,
    l = g.ind!.stores[i];
  if (b.rate) b.age++;
  if (b.auto && b.age >= duration(b)) harvest(g, i);
  // Mineralise residues in a powered recycler; idle immature plants respire.
  const idle = !b.rate && b.lots > 0 && b.age < duration(b);
  const n = idle
    ? 1
    : Math.min(
        Math.floor(l.stock.bio / 30),
        12 *
          g.sites
            .filter(
              (s) => s.city === i && s.kind === "recycle" && s.status === "OK",
            )
            .reduce((v, s) => v + s.level, 0),
      );
  const count = Math.max(
    0,
    Math.min(
      n,
      Math.floor(l.stock.o2 / 32),
      Math.floor((capacity(g, i, "water") - l.stock.water) / 18),
      Math.floor((capacity(g, i, "co2") - l.stock.co2) / 44),
    ),
  );
  if (!count) return;
  if (idle) {
    if (l.stock.nut >= capacity(g, i, "nut")) return;
    transfer(g, i, "nut", 1);
    if (!--b.lots) b.age = 0;
  } else {
    transfer(g, i, "bio", -30 * count);
    b.processed += 30 * count;
  }
  transfer(g, i, "o2", -32 * count);
  transfer(g, i, "water", 18 * count);
  transfer(g, i, "co2", 44 * count);
}
export function meals(g: Game, i: number) {
  const r = ensure(g).rooms[i],
    b = r.bed,
    l = g.ind!.stores[i];
  // 30 g CH2O = 12 g dietary C + 18 g water. Reuse existing respiration.
  const want = Math.min(9 * r.crew, 9 * Math.floor(r.air.o2 / 24));
  const n = Math.min(
    Math.floor(l.stock.food / 30),
    Math.ceil(Math.max(0, want - (b.serve ? r.food % 12 : r.food)) / 12),
  );
  if (n) {
    move(g, l, "food", -30 * n, l.id, l.id + ".hab");
    l.out.food += 30 * n;
    g.ind!.consumed.food += 30 * n;
    r.food += 12 * n;
    r.waste += 18 * n;
    b.served += 30 * n;
  }
  if (r.food < 9 * r.crew) b.missed++;
  b.hunger = r.food < 9 * r.crew ? b.hunger + 1 : Math.max(0, b.hunger - 1);
}
