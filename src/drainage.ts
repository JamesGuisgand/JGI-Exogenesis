import { elevation } from "./elevations.ts";
// Equal-angle samples, weighted by latitude before regionalisation.
export const heights = elevation.map((grid) =>
  Array.from({ length: 72 }, (_, id) => {
    let h = 0,
      area = 0;
    for (
      let y = Math.floor(id / 12) * 12;
      y < Math.floor(id / 12) * 12 + 12;
      y++
    ) {
      const weight = Math.sin((Math.PI * (y + 0.5)) / 72);
      for (let x = (id % 12) * 12; x < (id % 12) * 12 + 12; x++) {
        h += grid[y][x] * weight;
        area += weight;
      }
    }
    return Math.round(h / area);
  }),
);
type Basin = {
  id: number;
  alt: number;
  water: string;
  sea: boolean;
  lat: number;
  area: number;
};
const neighbours = Array.from({ length: 72 }, (_, i) => {
  const a: number[] = [];
  for (let j = -1; j <= 1; j++)
    for (let k = -1; k <= 1; k++) {
      const row = Math.floor(i / 12) + j;
      if (row >= 0 && row < 6 && (j || k))
        a.push(row * 12 + (((i % 12) + k + 12) % 12));
    }
  return a;
});
export function downhill(
  regions: Basin[],
  r: Basin,
  level: (x: any) => number,
) {
  let dest = r.id,
    slope = 0;
  const z = level(r);
  for (const i of neighbours[r.id]) {
    const n = regions[i],
      dy = r.lat === n.lat ? 0 : 1,
      dx = r.id % 12 === i % 12 ? 0 : Math.cos((r.lat + n.lat) / 2);
    const s = (z - level(n)) / Math.sqrt(dx * dx + dy);
    if (s > slope) {
      dest = i;
      slope = s;
    }
  }
  return dest;
}
export function drain<T extends Basin>(regions: T[], level: (x: T) => number) {
  const changes = regions.map(() => 0n);
  for (const r of regions) {
    if (r.sea || r.water === "0") continue;
    const dest = downhill(regions, r, level);
    if (dest === r.id) continue;
    const n = regions[dest],
      barrier = Math.max(0, level(n) - r.alt);
    const held = BigInt(
      Math.ceil(
        (barrier < 200 ? barrier ** 2 / 400 : barrier - 100) * r.area * 1e6,
      ),
    );
    const q = (BigInt(r.water) - held) / 10n;
    if (q > 0n) {
      changes[r.id] -= q;
      changes[dest] += q;
    }
  }
  regions.forEach((r, i) => {
    if (changes[i]) r.water = String(BigInt(r.water) + changes[i]);
  });
}
