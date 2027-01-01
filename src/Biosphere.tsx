import React, { useState } from "react";
import { type Game, H } from "./data";
import { duration, harvest, yieldGrams } from "./farm";
import { exercise, play } from "./harvest";
import { restore, encode } from "./save";
import { ensure } from "./atmosphere";
import { compareFood } from "./foodPlan";
import { order } from "./engine";

import "./farm.css";
type Tr = (s: string) => string;
const kg = (n: number) => (n / 1000).toFixed(2) + " kg";
function Readout({ g, i, tr }: { g: Game; i: number; tr: Tr }) {
  const r = ensure(g).rooms[i],
    b = r.bed,
    l = g.ind!.stores[i],
    n = r.crew;
  const days = n
    ? ((Math.floor(l.stock.food / 30) * 12 + r.food) / (9 * n * 24)).toFixed(1)
    : "—";
  return (
    <div className="farmMeters">
      {[
        ["Autonomie brute|Gross supply", days + tr(" j| d")],
        ["Nourriture|Food", kg(l.stock.food)],
        [
          "Batterie|Battery",
          Math.floor(g.ind!.stores[0].battery / 1000) + " kWh",
        ],
        ["CO₂ filtré|Filtered CO₂", kg(r.scrubbed)],
        ["Culture|Crop", kg(b.lots * 30)],
        ["O₂ stocké|Stored O₂", kg(l.stock.o2)],
      ].map(([label, v]) => (
        <div key={label}>
          <small>{tr(label)}</small>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
const tasks = [
  [
    "Le convoi arrivera au jour 12. Quel stock sera épuisé avant son arrivée ?|The cargo arrives on day 12. What runs out first?",
    "Les rations|Food",
    "La batterie|Battery",
    "120 habitants consomment 2,7 kg par heure. Les panneaux rechargent la batterie.|120 residents need 2.7 kg per hour. Solar panels recharge the battery.",
  ],
  [
    "Active la serre. Son filtre récupérera le CO₂ expiré dès la fin de la première heure. Choisis une source complémentaire.|Start the greenhouse. Its filter recovers exhaled CO₂ after the first hour. Choose an extra source.",
    "Filtre seul|Filter only",
    "Collecteur + filtre|Collector + filter",
    "Les deux options sont viables. Le collecteur consomme plus de courant.|Both work. The collector uses extra power.",
  ],
  [
    "Les filtres ont capté du carbone. Quelle ressource envoyer à la serre avec l’eau ?|The filters captured carbon. Which input goes with water?",
    "Utiliser le CO₂ · +2 h|Use CO₂ · +2 h",
    "Utiliser l’O₂|Use O₂",
    "La serre fixe le carbone du CO₂ et stocke l’oxygène produit.|Plants fix carbon from CO₂ and store the oxygen produced.",
  ],
  [
    "Panne des panneaux. La batterie prend le relais. Programme un arrêt dès sa première baisse pour réparer le réseau.|Solar outage. Battery online. Pause at the first drop to repair the grid.",
    "Seuil batterie · −1 kWh|Battery threshold · −1 kWh",
    "Attendre 6 heures|Wait 6 hours",
    "Le réseau exige 108 kW. La réserve ne couvrira pas six heures.|The grid needs 108 kW. Storage will not last six hours.",
  ],
  [
    "Réseau rétabli. Termine les 8 heures productives, récolte et sers le repas suivant.|Grid restored. Complete eight productive hours, harvest and serve the next meal.",
    "Récolter et servir|Harvest and serve",
    "",
    "Les résidus restent en stock. Seule la fraction comestible rejoint les rations.|Residue stays in storage. Only the edible part goes into food.",
  ],
  [
    "Dernière décision avant le jour 12. Cultiver sur place ou couper la serre et payer un fret de secours ?|Last decision before day 12. Grow locally or stop the greenhouse and pay for emergency freight?",
    "Récoltes automatiques|Auto harvest",
    "Importer 220 kg|Import 220 kg",
    "Le fret arrive avec un délai. La serre dépend du réseau électrique.|Freight takes time. The greenhouse needs grid power.",
  ],
];
const key = "exo.firstCrop.v5";
function resume() {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "null");
    if (x && Number.isInteger(x.step) && x.step >= 0 && x.step <= 6)
      return { g: restore(x.raw), step: Number(x.step) };
  } catch {}
  return { g: exercise(), step: 0 };
}
export function Course({ tr, exit }: { tr: Tr; exit: () => void }) {
  const [{ g, step }, set] = useState(resume),
    [hint, show] = useState(false);
  const b = g.sky!.rooms[0].bed,
    a = g.ind!,
    q = tasks[step];
  function pick(choice: number) {
    const next = step === 6 ? exercise() : structuredClone(g);
    if (step !== 6 && !play(next, step, choice)) {
      show(true);
      return;
    }
    const n = (step + 1) % 7;
    localStorage.setItem(key, JSON.stringify({ step: n, raw: encode(next) }));
    show(false);
    set({ g: next, step: n });
  }
  return (
    <div className="cropSchool">
      <div className="eyeline">IRIS　/　MARS　·　{g.t / H} h　/　288 h</div>
      <h2>{tr("Première récolte|First harvest")}</h2>
      <progress max={6} value={step} />
      <Readout g={g} i={0} tr={tr} />
      {q ? (
        <>
          <p aria-live="polite">
            {step + 1}/6　{tr(q[0])}
          </p>
          {[1, 2].map(
            (n) =>
              q[n] && (
                <button
                  key={n}
                  className="wide cropChoice"
                  data-pick={n}
                  onClick={() => pick(n - 1)}
                >
                  {tr(q[n])}
                </button>
              ),
          )}
          {hint ? (
            <p className="good">{tr(q[3])}</p>
          ) : (
            <button onClick={() => show(true)}>{tr("Indice|Hint")}</button>
          )}
        </>
      ) : (
        <>
          <h3 className="good">
            {tr(
              "✓ Convoi reçu · aucun repas manqué|✓ Cargo arrived · no missed meals",
            )}
          </h3>
          <p>
            {tr("Récolté|Harvested")} {kg(b.harvested)} ·{" "}
            {tr("Importé|Imported")} {kg(a.imports.food)} ·{" "}
            {tr("Éclairage|Lighting")} {b.wh / 1000} kWh
          </p>
          <button onClick={() => pick(0)}>{tr("Rejouer|Replay")}</button>
        </>
      )}
      <button onClick={exit}>{tr("Retour à l’accueil|Home")}</button>
    </div>
  );
}
export function Biosphere({
  g,
  tr,
  act,
  open,
}: {
  g: Game;
  tr: Tr;
  act: (f: () => void) => void;
  open: (i: number) => void;
}) {
  const [idx, select] = useState(0),
    [msg, notify] = useState("");
  const i = Math.min(idx, g.cities.length - 1),
    r = ensure(g).rooms[i],
    b = r.bed,
    l = g.ind!.stores[i];
  const plants = g.sites.filter((s) => s.city === i && s.kind === "green");
  const id = !g.tech.includes(0) ? -1 : !g.tech.includes(2) ? -3 : 5,
    z = order(g, id, i, -1, false);
  const [results, update] = useState<ReturnType<typeof compareFood>[]>([]);
  const ready = b.age >= duration(b);
  return (
    <div className="cropSchool">
      <select
        aria-label="Colony"
        value={i}
        onChange={(e) => {
          select(+e.target.value);
          update([]);
          notify("");
        }}
      >
        {g.cities.map((c, j) => (
          <option value={j} key={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <Readout g={g} i={i} tr={tr} />
      <small>
        {r.crew}{" "}
        {tr(
          "résidents · réserve carbonée incluse, hors arrivages et production|residents · carbon reserve included, excluding shipments and production",
        )}
      </small>
      {b.hunger > 0 && (
        <p className="bad">
          {tr("Pénurie alimentaire|Food shortage")} · {b.hunger} h
        </p>
      )}
      <h3>
        {tr("Serres|Greenhouses")} · {plants.length}　{b.age}/{duration(b)} h
      </h3>
      <progress max={duration(b)} value={b.age} />
      <p>
        {tr("Eau|Water")} {kg(l.stock.water)} · {tr("Nutriments|Nutrients")}{" "}
        {kg(l.stock.nut)} · {r.temp.toFixed(1)} K
      </p>
      {plants.map((s, j) => (
        <button key={j} onClick={() => act(() => (s.on = !s.on))}>
          #{j + 1} {s.on ? s.status : "OFF"} · {s.draw} kW　
          {tr(s.on ? "Arrêter|Stop" : "Activer|Start")}
        </button>
      ))}
      {plants.length > 0 && (
        <>
          <p>
            {tr("Dernière heure|Last hour")} · −{b.rate * 44} g CO₂　+
            {b.rate * 32} g O₂　+{b.rate * 30} g {tr("biomasse|biomass")}
          </p>
          <button
            disabled={!!b.lots}
            onClick={() => act(() => (b.slow = !b.slow))}
          >
            {tr(
              b.slow
                ? "Longue · 16 h · 87,5 %|Slow · 16 h · 87.5%"
                : "Rapide · 8 h · 75 %|Fast · 8 h · 75%",
            )}{" "}
            ⇄
          </button>
          <button onClick={() => act(() => (b.auto = !b.auto))}>
            Auto · {b.auto ? "ON" : "OFF"}
          </button>
          <button
            disabled={!ready}
            onClick={() =>
              act(() =>
                notify(harvest(g, i) ? "✓" : "Stockage saturé|Storage full"),
              )
            }
          >
            {tr("Récolter|Harvest")} · {kg(yieldGrams(b))}
          </button>
        </>
      )}
      <button onClick={() => act(() => (b.serve = !b.serve))}>
        {tr(
          b.serve
            ? "Priorité aux rations|Use food first"
            : "Priorité au carbone de secours|Use reserve first",
        )}{" "}
        ⇄
      </button>
      <p>
        {tr("Récolté|Harvested")} {kg(b.harvested)} · {tr("Distribué|Served")}{" "}
        {kg(b.served)} · {tr("Résidus traités|Processed residues")}{" "}
        {kg(b.processed)}
      </p>
      <button onClick={() => act(() => notify(order(g, id, i).error || "✓"))}>
        {tr(
          id === -1
            ? "Rechercher les circuits|Research loops"
            : id === -3
              ? "Rechercher les biomes|Research biomes"
              : "Construire une serre|Build greenhouse",
        )}{" "}
        · {z.cost} ₡ · {z.hours} h
      </button>
      <button onClick={() => open(5)}>
        {tr("Temps et seuils|Time and rules")}
      </button>
      <button onClick={() => open(4)}>{tr("Commerce|Trade")}</button>
      <p role="status">{tr(msg)}</p>
      <details>
        <summary>{tr("Laboratoire · 7 jours|Lab · 7 days")}</summary>
        <p>
          {tr(
            "Photo au clic, sans dépense. Fret depuis la Terre, 100 kg. Les options serre activent les installations existantes. Énergie et budget globaux.|Snapshot only, no payment. Freight from Earth, 100 kg. Greenhouse options enable existing units. Global energy and budget.",
          )}
        </p>
        <button
          onClick={() => update([0, 1, 2, 3].map((p) => compareFood(g, i, p)))}
        >
          {tr("Comparer|Compare")}
        </button>
        {results.map((v, j) => (
          <p key={j}>
            <b>
              {tr(
                [
                  "Actuel|Current",
                  "Fret seul|Freight only",
                  "Serres|Greenhouses",
                  "Mixte|Mixed",
                ][j],
              )}
            </b>{" "}
            ·{" "}
            {v.reason ? (
              tr(v.reason)
            ) : (
              <>
                {Math.floor(v.hours)} h · {kg(v.stock)} + {kg(v.transit)}{" "}
                {tr("en vol|in flight")} · {v.missed} h{" "}
                {tr("de pénurie|shortage")} · {v.energy} kWh · Δ{" "}
                {Math.round(-v.cost)} ₡
              </>
            )}
          </p>
        ))}
      </details>
      <details>
        <summary>{tr("Comment produire ?|How to grow?")}</summary>
        <p>
          {tr(
            "Utilise le CO₂ des filtres puis du stock. Importe les nutriments ou transfère-les. Libère de la place pour l’O₂. Un recycleur actif traite les résidus. Les serres partagent une culture par ville.|Uses filtered CO₂ then stock. Import or transfer nutrients. Keep space for oxygen. Powered recyclers process residues. Greenhouses share one crop per city.",
          )}
        </p>
        <p>
          44 g CO₂ + 18 g H₂O → 30 g CH₂O + 32 g O₂ ·{" "}
          {tr(
            "Cycles fictifs de 2400. Équivalent sec, nutrition simplifiée.|Fictional cycles for 2400. Dry equivalent, simplified nutrition.",
          )}
        </p>
      </details>
    </div>
  );
}
