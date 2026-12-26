import { type Game, initial, H, site, metricKeys } from "../data.ts";
import { keys } from "../buildings.ts";
import { jump, sync, order, settle } from "../engine.ts";
import { encode, restore } from "../save.ts";
import { buy, routeGas } from "../trade.ts";
import { indoor, exterior, kgPa } from "../atmosphere.ts";
import { forecast } from "../forecast.ts";
import { saturation } from "../climate.ts";
export type Progress = {
  step: number;
  hint: number;
  checkpoint: string;
  note: string;
  skipped: number[];
  path: string;
};
export type Pilot = Game & { iris?: Progress };
export const chapters = [
  "Prise de commandement|Take command",
  "Que la lumière soit|Let there be light",
  "Sous la glace|Beneath the ice",
  "Respirer sur Mars|Breathing on Mars",
  "Fabriquer du carburant|Making fuel",
  "Le premier contrat|First contract",
  "Tempête rouge|Red storm",
  "En votre absence|While away",
  "Le premier lac|First lake",
  "Transformer un monde|Transform a world",
];
export const hints = [
  "Le globe tourne au doigt. Utilisez + puis touchez le repère Aurore.|Drag the planet, zoom with + and tap Aurore.",
  "La puissance en kW multipliée par la durée en heures donne les kWh.|Multiply power in kW by hours for kWh.",
  "La mine fond la glace en un seul procédé. Regardez le stock après une heure.|The mine also melts the ice. Check the stock after one hour.",
  "Le CO reste dans les cuves. Seul O₂ doit rejoindre la cabine.|Keep CO in storage. Only send O₂ into the cabin.",
  "Produisez H₂ avant le méthane. Les deux usines doivent rester alimentées.|Make H₂ before methane and power both plants.",
  "Les produits partent immédiatement. La vente est créditée à destination.|Exports leave now. Payment arrives on delivery.",
  "Coupez les charges industrielles ou utilisez la batterie. Gardez les habitats actifs.|Shed industrial loads or use storage. Keep habitats on.",
  "Le seuil haut arrête la mine. Le seuil bas la redémarre.|High stock stops the mine. Low stock restarts it.",
  "Essayez 15 °C et 50 000 Pa. Sous la pression de vapeur, l’eau bout.|Try 15 °C and 50,000 Pa. Water boils below its vapor pressure.",
  "Un petit flux reste mesurable en masse même quand la pression affichée ne change pas.|Mass can change while displayed pressure stays fixed.",
];
export const steps: [number, string, string, string][] = [
  [
    0,
    "orbit",
    "Bienvenue à Aurore. Faites tourner Mars, zoomez puis sélectionnez la colonie.|Welcome to Aurore. Rotate Mars, zoom and select the colony.",
    "Explorer Mars|Explore Mars",
  ],
  [
    0,
    "clock",
    "Le temps est arrêté. Reprenez pendant une heure simulée puis revenez en pause.|Time is frozen. Resume for one simulated hour and pause again.",
    "Avancer de 1 h|Advance 1 h",
  ],
  [
    1,
    "solar",
    "Le prochain atelier demande de la puissance. Déployez un second parc solaire.|The next factory needs power. Add a second solar farm.",
    "Parc solaire|Solar farm",
  ],
  [
    1,
    "battery",
    "Stockez le surplus pour la nuit. La charge et la décharge ont des pertes.|Save surplus for night. Charging and discharge lose energy.",
    "Batterie|Battery",
  ],
  [
    1,
    "quiz",
    "Une pompe de 10 kW tourne deux heures. Quelle énergie faut-il fournir ?|A 10 kW pump runs for two hours. How much energy does it use?",
    "20 kWh",
  ],
  [
    2,
    "water",
    "Glace → extraction et fusion → eau. Sans courant, aucune eau ne sort de la mine.|Ice → extraction and melting → water. Without power the mine stops.",
    "Mine de glace|Ice mine",
  ],
  [
    2,
    "sample",
    "Comparez le stock avant et après deux heures de consommation et de production.|Compare stocks before and after two hours of production and consumption.",
    "Mesurer 2 h|Measure 2 h",
  ],
  [
    3,
    "collector",
    "Le CO₂ domine dehors. Capturez-le pour en faire une matière première.|CO₂ dominates outside. Capture it as feedstock.",
    "Collecteur CO₂|CO₂ collector",
  ],
  [
    3,
    "moxie",
    "Deux molécules de CO₂ donnent deux CO et un O₂. Le CO est toxique et reste en cuve.|Two CO₂ molecules yield two CO and one O₂. Toxic CO stays in storage.",
    "Usine MOXIE|MOXIE plant",
  ],
  [
    3,
    "oxygen",
    "Envoyez 1 kg d’oxygène à l’habitat puis contrôlez sa pression partielle.|Send 1 kg of oxygen into the habitat and check its partial pressure.",
    "Alimenter la cabine|Supply cabin",
  ],
  [
    4,
    "loops",
    "Recherchez les circuits fermés pour récupérer l’eau de réaction.|Research closed loops to recover reaction water.",
    "Circuits fermés|Closed loops",
  ],
  [
    4,
    "electro",
    "Séparez l’eau avec de l’électricité. 2 H₂O → 2 H₂ + O₂.|Split water with electricity. 2 H₂O → 2 H₂ + O₂.",
    "Électrolyseur|Electrolyser",
  ],
  [
    4,
    "sabatier",
    "CO₂ + 4 H₂ → CH₄ + 2 H₂O. Vérifiez le premier lot de méthane.|CO₂ + 4 H₂ → CH₄ + 2 H₂O. Check the first methane batch.",
    "Sabatier",
  ],
  [
    5,
    "sell",
    "Vendez 1 kg de méthane à la Terre. Le transport est payé au départ.|Sell 1 kg of methane to Earth. Freight is paid at departure.",
    "Exporter|Export",
  ],
  [
    5,
    "buy",
    "Commandez 5 kg de pièces depuis la Terre. Aucun stock avant livraison.|Order 5 kg of parts from Earth. No stock before delivery.",
    "Commander|Order",
  ],
  [
    5,
    "delivery",
    "Le fret est en route. Avancez jusqu’à la dernière livraison.|Cargo is travelling. Advance to the last delivery.",
    "Réceptionner|Receive",
  ],
  [
    6,
    "storm",
    "Tempête de poussière pendant quatre heures. Un parc passe en sécurité et la lumière baisse.|Four hours of dust. One array shuts down and sunlight drops.",
    "Déclencher la crise|Start emergency",
  ],
  [
    6,
    "shed",
    "Sauvez la cabine. Choisissez entre délestage industriel et réserve électrique.|Keep the cabin running. Choose load shedding or battery backup.",
    "Délester|Shed load",
  ],
  [
    7,
    "auto",
    "Automatisez la mine autour du stock actuel avec un écart entre arrêt et reprise.|Automate the mine around current stock with a restart gap.",
    "Activer les seuils|Set thresholds",
  ],
  [
    7,
    "timer",
    "Réglez une pause dans deux heures de jeu et tentez d’avancer d’un jour.|Set a pause two game hours ahead and try advancing a day.",
    "Tester la date|Test calendar",
  ],
  [
    7,
    "absence",
    "Sur une copie à vitesse réelle, programmez une pause depuis 14 h puis revenez trois jours plus tard.|On a copy at real speed, set a deadline from 14:00 and return three days later.",
    "Simuler l’absence|Simulate absence",
  ],
  [
    8,
    "phase",
    "Réglez température et pression pour obtenir de l’eau liquide stable. Une température positive ne suffit pas.|Adjust pressure and temperature for stable liquid. Warmth alone is insufficient.",
    "Valider le liquide|Check liquid",
  ],
  [
    8,
    "dome",
    "Isolez un bassin alimenté par les stocks. Le dôme demande 25 kW et une cabine pressurisée.|Enclose a pool supplied from stock. It needs 25 kW and cabin pressure.",
    "Dôme thermique|Thermal dome",
  ],
  [
    8,
    "lake",
    "Maintenez au moins 200 kg dans le bassin contrôlé.|Maintain at least 200 kg in the controlled pond.",
    "Observer 24 h|Observe 24 h",
  ],
  [
    9,
    "inject",
    "Injectez 1 kg d’oxygène dehors. Comparez au besoin pour gagner un pascal.|Inject 1 kg of oxygen outside. Compare with the mass for one pascal.",
    "Injecter|Inject",
  ],
  [
    9,
    "mirror",
    "Comparez un miroir de 10 000 km² à une région témoin pendant 30 jours sur deux copies.|Compare a 10,000 km² mirror with a control over 30 days on two copies.",
    "Comparer|Compare",
  ],
  [
    9,
    "path",
    "Choisissez votre stratégie. Ce choix inscrit une orientation au journal, sans bloquer les autres.|Choose a strategy. It is logged without locking the alternatives.",
    "Dômes|Domes",
  ],
];
export function begin(wall = Date.now()): Pilot {
  const g: Pilot = initial(4, 0, wall, 0);
  g.paused = true;
  g.cities[0].name = "Aurore";
  g.sites = [site(0, 0, 0), site(1, 0, 0)];
  g.iris = {
    step: 0,
    hint: 0,
    checkpoint: "",
    note: "",
    skipped: [],
    path: "",
  };
  checkpoint(g);
  return g;
}
function checkpoint(g: Pilot) {
  g.iris!.checkpoint = encode({
    ...g,
    iris: { ...g.iris!, checkpoint: "" },
  } as Pilot);
}
export function rewind(g: Pilot) {
  const cp = g.iris!.checkpoint,
    h = restore(cp) as Pilot;
  if (!h.iris || h.w !== 4) throw Error("IRIS");
  h.iris.checkpoint = cp;
  h.wall = Date.now();
  Object.assign(g, h);
}
export function liquid(t: number, p: number) {
  return t >= 0.01 && t <= 99 && p >= Math.max(611.657, saturation(t + 273.15));
}
export const builds = [
  "solar",
  "battery",
  "water",
  "collector",
  "moxie",
  "loops",
  "electro",
  "sabatier",
  "dome",
];
export function perform(
  g: Pilot,
  id: string,
  choice = 0,
  t = -10,
  p = 636,
  band = 100,
  stop = 18,
) {
  const u = g.iris!,
    current = steps[u.step];
  if (!current || current[1] !== id) return false;
  const a = g.ind!,
    l = a.stores[0],
    stock = l.stock,
    find = (k: string) => g.sites.find((s) => s.kind === k)!,
    hour = (h: number) => jump(g, h * H);
  g.paused = true;
  const before = stock.water,
    credits = g.money;
  let msg = "";
  if (choice === -1) {
    const h = structuredClone(g);
    while (steps[h.iris!.step]?.[0] === current[0])
      if (!perform(h, steps[h.iris!.step][1], 0, 15, 50000)) return false;
    h.iris!.skipped.push(current[0]);
    checkpoint(h);
    Object.assign(g, h);
    return true;
  } else if (builds.includes(id)) {
    const i = id === "loops" ? -1 : keys.indexOf(id);
    if (
      i < 0
        ? !g.tech.includes(0)
        : g.sites.filter((s) => s.kind === id).length < (id === "solar" ? 2 : 1)
    ) {
      const j = g.jobs.find((j) => j.id === i);
      if (j) jump(g, j.end - g.t);
      else {
        const q = order(g, i);
        if (q.error) {
          u.note = q.error;
          return false;
        }
        hour(q.hours);
      }
    }
    if (i >= 0) find(id).on = true;
    hour(1);
    if (
      (id === "sabatier" && !stock.ch4) ||
      (id === "moxie" && !stock.co) ||
      (id === "electro" && !stock.h2) ||
      (id === "battery" && !l.battery) ||
      (id === "collector" && !stock.co2) ||
      (id === "water" && !l.in.water)
    )
      return false;
  } else
    switch (id) {
      case "clock":
        hour(1);
        break;
      case "quiz":
        if (choice !== 0) return false;
        break;
      case "sample":
        hour(2);
        if (stock.water <= before) return false;
        break;
      case "oxygen":
        if (!routeGas(g, 0, "o2", 1000, true)) return false;
        msg = "O₂ " + indoor(g.sky!.rooms[0]).partial.o2.toFixed(1) + " Pa";
        break;
      case "sell":
      case "buy": {
        const send = id === "sell",
          err = buy(g, 0, 2, send ? "ch4" : "parts", send ? 1000 : 5000, send);
        if (err) {
          u.note = err;
          return false;
        }
        break;
      }
      case "delivery":
        if (a.ships.length)
          jump(g, Math.max(...a.ships.map((x) => x.due)) - g.t);
        if (!a.imports.parts || !a.exports.ch4) return false;
        msg = "✓ " + a.imports.parts / 1000 + " kg · +" + a.trade + " ₡";
        break;
      case "storm":
        g.event = 4;
        find("solar").on = false;
        break;
      case "shed": {
        const off = g.sites.filter(
          (s) =>
            s.on &&
            ["electro", "moxie", "sabatier", "collector"].includes(s.kind),
        );
        if (!choice) off.forEach((s) => (s.on = false));
        const stored = l.battery;
        hour(4);
        off.forEach((s) => (s.on = true));
        find("solar").on = true;
        if (find("hab").status !== "OK") return false;
        msg = "✓ HAB · Δ " + (l.battery - stored) / 1000 + " kWh";
        break;
      }
      case "auto":
        if (!find("water")) return false;
        Object.assign(find("water"), {
          auto: true,
          key: metricKeys.indexOf("kg.water"),
          low: Math.max(0, stock.water / 1000 - band),
          high: Math.max(band, stock.water / 1000),
        });
        settle(g);
        msg = find("water").low + " ↔ " + find("water").high + " kg";
        break;
      case "timer": {
        const end = g.t + 2 * H;
        g.until = end;
        hour(24);
        if (g.t !== end) return false;
        msg = "✓ +2 h";
        break;
      }
      case "absence": {
        const h = structuredClone(g);
        h.wall = 14 * H;
        h.deadline = stop * H;
        h.speed = 1;
        h.paused = false;
        sync(h, 86 * H);
        if (h.t !== g.t + (stop - 14) * H || !h.paused) return false;
        msg = "14:00 → " + stop + ":00 · +" + (stop - 14) + " h / 72 h";
        break;
      }
      case "phase":
        if (!liquid(t, p)) return false;
        break;
      case "lake":
        hour(24);
        if (!(g.climate!.pond[0] >= 200000)) return false;
        msg = "✓ " + g.climate!.pond[0] / 1000 + " kg";
        break;
      case "inject":
        if (!routeGas(g, 0, "o2", 1000, false)) return false;
        msg = "1 Pa ≈ " + kgPa(0).toExponential(3) + " kg";
        break;
      case "mirror": {
        const x = forecast(g, 30, 0, 0),
          y = forecast(g, 30, 1, 10000);
        msg =
          "Δ " +
          (y.local - x.local).toExponential(4) +
          " K · " +
          (y.budget - x.budget).toFixed(0) +
          " ₡";
        break;
      }
      case "path":
        u.path = ["Dômes|Domes", "Industrie|Industry", "Planète|Planet"][
          choice
        ];
        g.logs.unshift([g.t, u.path]);
        g.logs.length = Math.min(40, g.logs.length);
        break;
    }
  u.note =
    msg ||
    "✓ " +
      ((stock.water - before) / 1000).toFixed(1) +
      " kg H₂O · " +
      ((g.money - credits) / H).toFixed(1) +
      " ₡";
  u.hint = 0;
  u.step++;
  if (steps[u.step]?.[0] !== current[0]) checkpoint(g);
  return true;
}
