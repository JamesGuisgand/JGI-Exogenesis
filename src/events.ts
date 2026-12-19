import { H, profiles, type Game, worlds } from "./data.ts";
export const incidents = [
  "Poussière martienne|Martian dust",
  "Éruption solaire|Solar flare",
  "Orage|Thunderstorm",
  "Inondation|Flood",
];
export function log(g: Game, msg: string) {
  g.logs.unshift([g.t, msg]);
  g.logs.length = Math.min(40, g.logs.length);
}
export function hazard(g: Game) {
  if (g.event) g.event--;
  if (g.t % (profiles[g.d].period * H) === 0) {
    g.event = 4;
    log(
      g,
      (incidents[g.w >= 4 ? g.w - 4 : g.w] ?? worlds[g.w].name) +
        " · −50 kW / 4 h",
    );
  }
}
export function resupply(g: Game) {
  const cycle = profiles[g.d].period * H * 2;
  if (g.t % cycle !== cycle / 4) return;
  if (g.water / H < 1200) {
    g.water += 600 * H;
    log(g, "Convoi de secours · +600 kg|Relief convoy · +600 kg");
  } else if (g.sites.some((s) => s.id === 4 && s.on)) {
    g.money += 420 * H;
    log(g, "Contrat minier · +420 ₡|Mining contract · +420 ₡");
  } else {
    g.money += 180 * H;
    log(g, "Mission de cartographie · +180 ₡|Survey mission · +180 ₡");
  }
}
