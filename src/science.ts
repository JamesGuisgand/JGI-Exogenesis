import { worlds, H, type Game } from "./data.ts";
export const oxygen = (pa: number) => pa * 0.21;
export function regional(g: Game) {
  let w = worlds[g.w];
  return (
    w.temp - (w.id === "earth" ? Math.max(0, g.bio / H / 10 - w.bio) * 0.04 : 0)
  );
}
export const celsiusToK = (c: number) => c + 273.15;
export const radiated = (k: number) => 5.670374419e-8 * k ** 4;
export const splitWater = (kg: number) => ({
  hydrogen: kg / 9,
  oxygen: (kg * 8) / 9,
});
// Thin spherical shell with uniform surface gravity. This is a mass equivalent,
// not an estimate of extractable resources or a change in gas composition.
export const shellMass = (pa: number, radius: number, gravity: number) =>
  (4 * Math.PI * radius ** 2 * pa) / gravity;
export function moxie(hours: number, units: number) {
  const oxygenKg = hours * units * 0.012;
  const coKg = (oxygenKg * 56) / 32;
  return { oxygenKg, coKg, feedKg: oxygenKg + coKg };
}
