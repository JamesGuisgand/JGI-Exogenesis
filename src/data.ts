import { seed } from "./climate.ts";
import { airKeys, airNames, globalState } from "./atmosphere.ts";
import { extra, ledger, type Ledger } from "./ledger.ts";
import { ids, goods } from "./chemistry.ts";
import { keys } from "./buildings.ts";
export const worlds = [
  {
    id: "mars",
    name: "Mars",
    g: 3.7,
    temp: -65,
    pa: 600,
    base: "Aurore",
    year: 2042,
    mission: "Horizon rouge|Red horizon",
    bio: 0,
  },
  {
    id: "moon",
    name: "Lune|Moon",
    g: 1.6,
    temp: -20,
    pa: 0,
    base: "Séléné",
    year: 2036,
    mission: "Refuge polaire|Polar sanctuary",
    bio: 0,
  },
  {
    id: "earth",
    name: "Terre|Earth",
    g: 9.8,
    temp: 15,
    pa: 100000,
    base: "Atlas",
    year: 2026,
    mission: "Terre vivante|Living Earth",
    bio: 42,
  },
  {
    id: "earth",
    name: "Terre|Earth",
    g: 9.8,
    temp: 19,
    pa: 100000,
    base: "Boréal",
    year: 2090,
    mission: "Après la montée des eaux|After the flood",
    bio: 17,
  },
];
worlds.push(
  ...[
    "Forges de Tharsis|Tharsis foundries",
    "Comptoir polaire|Polar outpost",
    "Pacte orbital|Orbital pact",
  ].map((mission, i) => ({
    ...worlds[i],
    year: 2400,
    mission,
    base: ["Aster", "Selene", "Kepler"][i],
  })),
);
export const profiles = [
  { name: "Facile|Easy", capital: 12500, duration: 1, subsidy: 48, period: 72 },
  {
    name: "Normale|Normal",
    capital: 9600,
    duration: 2,
    subsidy: 25,
    period: 48,
  },
  {
    name: "Extrême|Extreme",
    capital: 8200,
    duration: 4,
    subsidy: 16,
    period: 36,
  },
];
export const metrics = [
  "Crédits|Credits",
  "Eau · kg|Water · kg",
  "Pression intérieure · Pa|Indoor pressure · Pa",
  "Écosystème · %|Ecosystem · %",
  "Population",
  "Puissance nette · kW|Net power · kW",
  "Travaux terminés|Construction complete",
  "Recherche terminée|Research complete",
  "Incident",
  "O₂ intérieur · Pa|Indoor O₂ · Pa",
  "Température régionale · °C|Regional temperature · °C",
];
metrics.push(
  "Livraison|Delivery",
  "Chaîne interrompue|Blocked line",
  "Charges · ₡/h|Expenses · ₡/h",
  ...ids.map((k) =>
    goods[k][0]
      .split("|")
      .map((x) => x + " · kg")
      .join("|"),
  ),
  ...ids.map((k) =>
    goods[k][0]
      .split("|")
      .map((x) => x + " · %")
      .join("|"),
  ),
);
export const metricKeys = [
  "credits",
  "water",
  "cabin.pressure",
  "bio",
  "people",
  "power",
  "build",
  "research",
  "hazard",
  "cabin.o2",
  "temperature",
  "delivery",
  "blocked",
  "maintenance",
  ...ids.map((k) => "kg." + k),
  ...ids.map((k) => "fill." + k),
];
export const airOffset = metricKeys.length;
metricKeys.push(...airKeys);
metrics.push(...airNames);
export const H = 3600000;
export const start = (w: number) => Date.UTC(worlds[w].year, 0, 1);
export function initial(w = 0, d = 0, wall = Date.now(), mode = 1) {
  const earth = worlds[w].id === "earth";
  return {
    v: w >= 4 ? 4 : 2, climate:w>=4?seed(w-4):null,
    sky: w >= 4 ? globalState(w - 4) : null,
    ind: (w >= 4 ? ledger(w, mode) : null) as Ledger | null,
    w,
    d,
    wall,
    t: 0,
    speed: 60,
    paused: false,
    reason: "",
    deadline: 0,
    until: 0,
    any: true,
    rules: [] as {
      key: number;
      above: boolean;
      target: number;
      colony?: string;
    }[],
    money: profiles[d].capital * H * (w >= 4 ? 3 : 1),
    water: 2400 * H,
    p: (earth ? 100000 : 54000) * H,
    bio: worlds[w].bio * 10 * H,
    pop: 84,
    cities: [{ id: "c0", name: worlds[w].base, lon: -0.3, lat: 0.17 }],
    tech: (w === 5 ? [1] : []) as number[],
    sites: (w < 4
      ? [0, 1, 2]
      : [
          0,
          1,
          2,
          0,
          ...(w === 5 ? (mode === 2 ? [9, 15] : [9, 11, 19]) : [10, 16]),
          12,
        ]
    ).map((id) => site(id, 0, mode)),
    jobs: [] as { end: number; id: number; city: number; upgrade: number }[],
    event: 0,
    logs: [] as [number, string][],
    history: [] as number[][],
    won: false,
  };
}
export const site = (id: number, city: number, mode = 1) => ({
  ...extra(id, mode),
  id,
  city,
  level: 1,
  on: true,
  auto: false,
  key: 1,
  low: 500,
  high: 2000,
  invert: false,
});
export type Game = ReturnType<typeof initial>;
