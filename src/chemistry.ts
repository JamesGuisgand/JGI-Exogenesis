// Grammes par lot. Prix hypothétiques en crédits par kg.
export type Mix = Record<string, number>;
export const goods: Record<string, [string, number]> = {
  water: ["Eau|Water", 3],
  o2: ["Oxygène|Oxygen", 9],
  h2: ["Hydrogène|Hydrogen", 36],
  co2: ["Dioxyde de carbone|Carbon dioxide", 2],
  co: ["Monoxyde de carbone|Carbon monoxide", 4],
  n2: ["Azote|Nitrogen", 7],
  ar: ["Argon", 15],
  ch4: ["Méthane|Methane", 22],
  reg: ["Régolithe|Regolith", 1],
  ore: ["Minerai|Ore", 3],
  fe: ["Fer|Iron", 12],
  al: ["Aluminium", 19],
  si: ["Silicium|Silicon", 15],
  c: ["Carbone|Carbon", 11],
  steel: ["Acier|Steel", 20],
  glass: ["Verre|Glass", 14],
  blocks: ["Matériaux|Materials", 8],
  poly: ["Polymères|Polymers", 16],
  chip: ["Électronique|Electronics", 170],
  parts: ["Pièces|Parts", 55],
  food: ["Nourriture|Food", 12],
  nut: ["Nutriments|Nutrients", 18],
  bio: ["Biomasse|Biomass", 6],
  fert: ["Engrais|Fertilizer", 10],
  oxide: ["Hématite modèle|Model hematite", 5],
  sand: ["Silice|Silica", 4],
  slag: ["Résidus|Tailings", 0],
  ice: ["Glace|Ice", 2],
  alumina: ["Alumine|Alumina", 8],
};
export const ids = Object.keys(goods);
export const gases = ["o2", "h2", "co2", "co", "n2", "ar", "ch4"];
export const atoms: Record<string, Mix> = {
  water: { H: 2, O: 1 },
  ice: { H: 2, O: 1 },
  o2: { O: 2 },
  h2: { H: 2 },
  co2: { C: 1, O: 2 },
  co: { C: 1, O: 1 },
  ch4: { C: 1, H: 4 },
  oxide: { Fe: 2, O: 3 },
  fe: { Fe: 1 },
  c: { C: 1 },
  sand: { Si: 1, O: 2 },
  si: { Si: 1 },
  alumina: { Al: 2, O: 3 },
  al: { Al: 1 },
};
const weights: Mix = { H: 1, C: 12, O: 16, Fe: 56, Al: 27, Si: 28 };
export const total = (a: Mix) => Object.values(a).reduce((x, y) => x + y, 0);
export function elements(side: Mix) {
  const out: Mix = {};
  for (const [k, n] of Object.entries(side)) {
    if (!atoms[k] || !Number.isSafeInteger(n) || n <= 0)
      throw Error("Species " + k);
    for (const [a, count] of Object.entries(atoms[k]))
      out[a] = (out[a] || 0) + count * n;
  }
  return out;
}
export function balance(a: Mix, b: Mix) {
  const x = elements(a),
    y = elements(b);
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)]))
    if (x[k] !== y[k]) throw Error("Unbalanced " + k);
}
function grams(side: Mix, moles: number) {
  return Object.fromEntries(
    Object.entries(side).map(([k, n]) => [
      k,
      moles *
        n *
        Object.entries(atoms[k]).reduce(
          (acc, [a, q]) => acc + q * weights[a],
          0,
        ),
    ]),
  );
}
export const sources: Record<string, string> = {
  moxie:
    "https://science.nasa.gov/resource/the-sound-of-moxie-at-work-on-mars/",
  carbon: "https://doi.org/10.1016/j.electacta.2015.12.202",
  capture: "https://doi.org/10.1149/1945-7111/adfb33",
  isru: "https://techport.nasa.gov/projects/93847",
  mineral:
    "https://www.esa.int/Space_in_Member_States/United_Kingdom/Oxygen_and_metal_powder_extracted_from_moonrocks",
  lunar:
    "https://science.nasa.gov/solar-system/moon/nasas-lro-lunar-ice-deposits-are-widespread/",
  solar:
    "https://www.nasa.gov/wp-content/uploads/2024/12/acr24-mars-surface-power-decision.pdf",
  mars: "https://doi.org/10.1038/s41550-018-0529-6",
  wafer:
    "https://www.esa.int/Enabling_Support/Preparing_for_the_Future/Discovery_and_Preparation/Electronics_from_Moondust_turning_lunar_regolith_into_printable_circuits",
  aero: "https://doi.org/10.1038/s41550-019-0813-0",
};
export const validity = [
  "Établi|Established",
  "Plausible",
  "Controversé|Disputed",
  "Spéculatif|Speculative",
  "Science-fiction",
];
export const maturity = [
  "Théorie|Theory",
  "Laboratoire|Lab",
  "Démonstrateur|Demonstrator",
  "Prototype",
  "Industriel|Industrial",
  "Grande échelle|Large scale",
];
export const costClass = [
  "Accessible",
  "Coûteux|Costly",
  "Très coûteux|Very costly",
  "Industrie avancée|Advanced industry",
  "Planétaire|Planetary",
  "Interplanétaire|Interplanetary",
];
export const modes = [
  "Simplifié|Simplified",
  "Prospectif β|Prospective β",
  "Démontré β|Demonstrated β",
  "Science-fiction",
];
export type Recipe = {
  id: string;
  name: string;
  machine: string;
  input: Mix;
  output: Mix;
  kw: number;
  eff: number;
  hours: number;
  valid: number;
  now: number;
  future: number;
  cost: number;
  ref: string;
  notes: string;
  catalyst: string;
  eq?: [Mix, Mix];
  source?: "geo" | "air";
};
export const recipes: Record<string, Recipe> = {};
function register(
  id: string,
  name: string,
  machine: string,
  a: Mix,
  b: Mix,
  kw: number,
  ref: string,
  notes: string,
  now = 4,
  valid = 0,
  moles = 0,
  source?: Recipe["source"],
  catalyst = "—",
) {
  if (moles) balance(a, b);
  const input = moles ? grams(a, moles) : a,
    output = moles ? grams(b, moles) : b;
  if (
    total(input) !== total(output) ||
    Object.keys({ ...input, ...output }).some((k) => !goods[k])
  )
    throw Error("Mass / ID " + id);
  recipes[id] = {
    id,
    name,
    machine,
    input,
    output,
    kw,
    ref,
    notes,
    now,
    valid,
    source,
    catalyst,
    hours: 1,
    eff: moles ? 90 : 100,
    eq: moles ? [a, b] : undefined,
    future: valid >= 3 ? 3 : 5,
    cost: kw >= 90 ? 3 : kw >= 50 ? 2 : kw >= 20 ? 1 : 0,
  };
}
register(
  "melt",
  "Fusion de glace|Ice melting",
  "water",
  { ice: 15000 },
  { water: 15000 },
  18,
  "lunar",
  "Extraction et fusion. Gisement local hypothétique.|Mining and melting. Assumed local deposit.",
  2,
  0,
  0,
  "geo",
);
register(
  "dig",
  "Extraction|Mining",
  "mine",
  { ore: 15000 },
  { ore: 15000 },
  45,
  "mineral",
  "Gisement fini, teneur fictive.|Finite deposit with assumed grade.",
  4,
  0,
  0,
  "geo",
);
register(
  "dust",
  "Excavation|Excavation",
  "quarry",
  { reg: 20000 },
  { reg: 20000 },
  25,
  "mineral",
  "Excavation mécanique, usure non modélisée.|Mechanical digging, wear omitted.",
  2,
  0,
  0,
  "geo",
);
register(
  "capture",
  "Capture de CO₂|CO₂ capture",
  "collector",
  { co2: 12000 },
  { co2: 12000 },
  26,
  "capture",
  "Concentration puis compression. Débit fictif, pas de capture lunaire.|Concentration and compression. Assumed throughput, no lunar capture.",
  2,
  0,
  0,
  "air",
);
register(
  "sort",
  "Tri du régolithe|Regolith sorting",
  "separator",
  { reg: 20000 },
  { sand: 8000, oxide: 4000, alumina: 4000, slag: 4000 },
  24,
  "mineral",
  "Mélange modèle en fractions massiques 40/20/20/20. Les minéraux réels sont plus complexes.|Model blend 40/20/20/20 by mass. Actual mineralogy is more complex.",
  1,
  1,
);
register(
  "wash",
  "Concentration|Concentration",
  "separator",
  { ore: 15000 },
  { oxide: 8000, slag: 7000 },
  22,
  "mineral",
  "Lavage mécanique d’un minerai modèle.|Mechanical sorting of model ore.",
);
register(
  "water",
  "Électrolyse de l’eau|Water electrolysis",
  "electro",
  { water: 2 },
  { h2: 2, o2: 1 },
  26,
  "isru",
  "Séparation électrique. Les gaz doivent rester séparés.|Electrical splitting. Gas streams need separation.",
  5,
  0,
  100,
);
register(
  "moxie",
  "MOXIE",
  "moxie",
  { co2: 2 },
  { co: 2, o2: 1 },
  46,
  "moxie",
  "Électrolyse à oxyde solide. CO toxique stocké. Le démonstrateur a atteint 12 g/h, le débit du jeu est extrapolé.|Solid oxide electrolysis. Toxic CO stored. Demonstrated peak 12 g/h, game scale extrapolated.",
  2,
  0,
  100,
);
register(
  "carbon",
  "Carbone solide|Solid carbon",
  "converter",
  { co2: 1 },
  { c: 1, o2: 1 },
  55,
  "carbon",
  "Sels fondus. La voie idéale ignore le CO coproduit dans certains essais. Corrosion et dépôt restent à maîtriser.|Molten salts. Ideal route omitting CO observed in some trials. Corrosion and deposits remain challenges.",
  1,
  0,
  100,
);
register(
  "sab",
  "Sabatier",
  "sabatier",
  { co2: 1, h2: 4 },
  { ch4: 1, water: 2 },
  12,
  "isru",
  "Réaction exothermique. Compression et refroidissement consomment du courant.|Exothermic reaction. Compression and cooling draw power.",
  3,
  0,
  100,
  undefined,
  "Ni",
);
register(
  "iron",
  "Réduction des oxydes|Oxide reduction",
  "refinery",
  { oxide: 2 },
  { fe: 4, o2: 3 },
  95,
  "mineral",
  "Oxyde pur modèle. Les essais sur simulant livrent des alliages, la séparation parfaite est une hypothèse.|Pure model oxide. Simulant tests yield alloys, perfect separation is assumed.",
  1,
  1,
  20,
);
register(
  "al",
  "Alumine → Al",
  "refinery",
  { alumina: 2 },
  { al: 4, o2: 3 },
  94,
  "mineral",
  "Anodes inertes idéalisées, sans consommation de carbone.|Idealised inert anodes without carbon use.",
  1,
  1,
  20,
);
register(
  "si",
  "Silice → Si|Silica → Si",
  "refinery",
  { sand: 1 },
  { si: 1, o2: 1 },
  90,
  "mineral",
  "Électrolyse idéale. Pureté électronique non garantie.|Idealised electrolysis. Electronic grade not assured.",
  1,
  1,
  50,
);
register(
  "steel",
  "Alliage Fe–C|Fe–C alloy",
  "foundry",
  { fe: 3960, c: 40 },
  { steel: 4000 },
  36,
  "mineral",
  "Acier modèle à 1 % de carbone en masse. Pas de pertes de coulée.|Model steel with 1% carbon by mass. No casting loss.",
);
register(
  "glass",
  "Vitrification",
  "kiln",
  { sand: 6000 },
  { glass: 6000 },
  28,
  "mineral",
  "Fusion de silice pure, sans additifs.|Pure fused silica without additives.",
);
register(
  "brick",
  "Frittage|Sintering",
  "kiln",
  { reg: 8000 },
  { blocks: 8000 },
  21,
  "mineral",
  "Compactage et chauffage du régolithe.|Regolith compaction and heating.",
  2,
);
register(
  "parts",
  "Usinage|Machining",
  "workshop",
  { steel: 4000 },
  { parts: 3500, slag: 500 },
  16,
  "mineral",
  "Les copeaux sont comptabilisés.|Chips are accounted for.",
);
register(
  "chip",
  "Assemblage|Assembly",
  "electronics",
  { si: 500, al: 250, poly: 250 },
  { chip: 800, slag: 200 },
  34,
  "wafer",
  "Assemblage agrégé. Dopants et contrôle de pureté omis.|Lumped assembly. Dopants and purity control omitted.",
  1,
  1,
);
register(
  "arc",
  "Raffinage à champ fictif|Fictional field refining",
  "refinery",
  { ore: 15000 },
  { oxide: 8000, slag: 7000 },
  5,
  "mineral",
  "Dispositif inventé pour le mode fiction. Le bilan de tri reste identique.|Fiction-only device. Sorting mass balance still applies.",
  0,
  4,
);
export function allowed(r: Recipe, mode: number) {
  return (
    mode === 3 ||
    (r.valid <= 1 && (mode !== 2 || (r.now >= 1 && r.valid === 0)))
  );
}
export function batch(r: Recipe, level = 1, mode = 1) {
  const scale = (side: Mix) =>
    Object.fromEntries(
      Object.entries(side).map(([k, v]) => [
        k,
        (v * (mode === 0 ? 100 : r.eff) * level) / 100,
      ]),
    );
  return {
    input: scale(r.input),
    output: scale(r.output),
    energy: r.kw * r.hours * level,
  };
}
