import React, { useState } from "react";
import {
  Wind,
  House,
  ChartNoAxesCombined,
  BookOpen,
  Orbit,
} from "lucide-react";
import { H, worlds, type Game } from "./data";
import {
  exterior,
  gas,
  formula,
  color,
  molar,
  kg,
  indoor,
  assess,
  lossRate,
  R,
} from "./atmosphere";
import { plan } from "./planner";
import { pumps } from "./life";
import { goods, recipes, allowed } from "./chemistry";
import { bodies, routeGas } from "./trade";
import { move } from "./ledger";
import { plantName } from "./buildings";
import { jump } from "./engine";
type Tr = (s: string) => string;
type Props = { g: Game; tr: Tr; act: (fn: () => void) => void };
const num = (n: number) =>
  !Number.isFinite(n)
    ? "∞"
    : n !== 0 && (Math.abs(n) < 0.001 || Math.abs(n) > 1e8)
      ? n.toExponential(4)
      : n.toLocaleString("fr-FR", { maximumFractionDigits: 4 });
const properties = [
  "Gaz tampon, peu réactif. Dilue l’O₂. Import ou séparation.|Inert buffer, dilutes oxygen. Import or separation.",
  "Comburant. Respiration, électrolyse, oxydes. Excès et déficit dangereux.|Oxidizer. Respiration, electrolysis and oxides. Excess and deficit matter.",
  "Active l’absorption infrarouge. Respiration, captage et Sabatier. Excès nocif.|Infrared absorber. Respiration, capture and Sabatier. Harmful in excess.",
  "Toxique et combustible. Coproduit de MOXIE à isoler.|Toxic combustible gas. Separate this MOXIE coproduct.",
  "Gaz noble inerte, diluant. Séparation ou import.|Inert noble gas. Separation or import.",
  "Très léger et combustible. Électrolyse et Sabatier. Perte thermique possible.|Light and combustible. Electrolysis and Sabatier. Potential thermal escape.",
  "Combustible, absorbe le rayonnement infrarouge. Issu du Sabatier.|Combustible infrared absorber. Sabatier product.",
  "Vapeur condensable, effet de serre. Changement de phase non résolu.|Condensable greenhouse gas. Phase changes not modelled.",
];
const refs = [
  [
    "NASA · Mars 2025",
    "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
  ],
  ["NIST · CODATA 2022", "https://physics.nist.gov/cgi-bin/cuu/Value?r="],
  [
    "NASA · MAVEN 2025",
    "https://science.nasa.gov/missions/maven/nasas-maven-makes-first-observation-of-atmospheric-sputtering-at-mars/",
  ],
  [
    "NASA · LADEE 2013",
    "https://science.nasa.gov/wp-content/uploads/2023/05/ladee-fact-sheet-20130129.pdf",
  ],
  [
    "NASA · STD 3001 vol. 2 · 2025",
    "https://www.nasa.gov/wp-content/uploads/2025/05/nasa-std-3001-vol-2.pdf",
  ],
  [
    "NASA · MOXIE 2023",
    "https://science.nasa.gov/resource/the-sound-of-moxie-at-work-on-mars/",
  ],
  ["Wordsworth et al. · 2019", "https://doi.org/10.1038/s41550-019-0813-0"],
  ["Jakosky & Edwards · 2018", "https://doi.org/10.1038/s41550-018-0529-6"],
];
const glossary: [string, string, string, number][] = [
  [
    "Pression globale|Global pressure",
    "Le poids des gaz est réparti sur la sphère. P ≈ Mg/4πR².|The gas weight is distributed over a sphere. P ≈ Mg/4πR².",
    "Le relief et les saisons modifient la mesure locale.|Topography and seasons change local readings.",
    0,
  ],
  [
    "Quantité de matière|Amount of substance",
    "Les moles comptent des particules. n = m/M.|Moles count particles. n = m/M.",
    "La masse doit utiliser la même unité que M.|Mass must use the same unit as M.",
    1,
  ],
  [
    "Masse molaire|Molar mass",
    "Une mole de CO₂ pèse ici 44 g. Une mole de H₂ pèse 2 g.|One mole of CO₂ weighs 44 g here. One mole of H₂ weighs 2 g.",
    "Les masses du jeu sont arrondies pour conserver les atomes.|Game masses are rounded to conserve atoms.",
    1,
  ],
  [
    "Loi de Dalton|Dalton’s law",
    "Les pressions partielles s’additionnent dans un mélange idéal.|Partial pressures add up in an ideal mixture.",
    "Les gaz ne sont pas parfaitement mélangés à toute altitude.|Gases are not well mixed at all altitudes.",
    0,
  ],
  [
    "Pression partielle|Partial pressure",
    "pᵢ = P nᵢ / Σn. Le même pourcentage peut donner une dose très différente.|pᵢ = P nᵢ / Σn. Equal percentages can mean different exposure.",
    "Les limites dépendent de la durée.|Exposure duration matters.",
    4,
  ],
  [
    "Gaz parfaits|Ideal gases",
    "PV = nRT. Doubler le volume à température fixe divise la pression par deux.|PV = nRT. Doubling volume at constant temperature halves pressure.",
    "Les écarts réels grandissent près de la condensation.|Real gases deviate near condensation.",
    1,
  ],
  [
    "Échappement|Escape",
    "Les particules énergétiques et le vent solaire emportent des gaz. MAVEN a observé la pulvérisation.|Energetic particles and solar wind remove gas. MAVEN observed sputtering.",
    "Les scénarios de pertes sont fictifs. Bouclier global non démontré.|Loss scenarios are fictional. Global shield unproven.",
    2,
  ],
  [
    "Exosphère|Exosphere",
    "Sur la Lune les collisions entre molécules sont rares.|Gas collisions are rare on the Moon.",
    "Une masse injectée ne prouve ni le mélange ni la rétention.|Adding mass does not ensure mixing or retention.",
    3,
  ],
  [
    "Hypoxie|Hypoxia",
    "Une pression d’oxygène insuffisante réduit son apport.|Low oxygen pressure limits oxygen uptake.",
    "Le modèle ne simule ni adaptation ni physiologie médicale.|No acclimation or medical model.",
    4,
  ],
  [
    "Effet de serre|Greenhouse effect",
    "Certains gaz absorbent et réémettent l’infrarouge.|Some gases absorb and emit infrared radiation.",
    "Aucun réchauffement chiffré sans modèle radiatif.|No warming calculated without a radiative model.",
    7,
  ],
  [
    "ISRU",
    "Utiliser les ressources locales. MOXIE a extrait de l’oxygène sur Mars.|Use local resources. MOXIE extracted oxygen on Mars.",
    "Le débit du jeu suppose une installation industrielle future.|Game throughput assumes future industry.",
    5,
  ],
  [
    "Séquestration|Sequestration",
    "Isoler le carbone réduit la quantité de gaz mobile.|Isolating carbon decreases the amount of mobile gas.",
    "Stockage idéal sans fuite ni coût de surveillance à long terme.|Ideal storage without leakage or long term monitoring cost.",
    7,
  ],
  [
    "Paraterraformation|Paraterraforming",
    "Un espace fermé limite la masse de gaz nécessaire.|An enclosure limits the necessary gas mass.",
    "Les essais sur aérogels ne démontrent pas un dôme planétaire.|Aerogel studies do not demonstrate a planetary dome.",
    6,
  ],
  [
    "Support de vie|Life support",
    "Ventiler, rétablir l’O₂ et épurer le CO₂.|Ventilate, replace O₂ and scrub CO₂.",
    "L’électricité, les réserves et la redondance limitent l’autonomie.|Power, reserves and redundancy limit autonomy.",
    4,
  ],
];
export function Routing({ g, tr, act, index }: Props & { index: number }) {
  const s = g.sites[index],
    proc = recipes[s.recipe],
    rate = pumps[s.kind];
  if (!g.sky || (!rate && !proc)) return null;
  const choices: Record<string, string[]> = {
    iceVent: ["co2"],
    rockVent: ["n2"],
    compressor: ["o2"],
    purify: ["co2"],
    vault: ["co2", "ch4"],
  };
  return (
    <article className="routes">
      <h3>
        <Wind />
        {tr("Circuit de matière|Material routing")}
      </h3>
      {rate ? (
        <>
          <label>
            {tr("Espèce|Species")}{" "}
            <select
              value={s.gasId}
              onChange={(e) => act(() => (s.gasId = e.target.value))}
            >
              {(choices[s.kind] ?? gas.filter((k) => k !== "water")).map(
                (k) => (
                  <option key={k} value={k}>
                    {formula[k]}
                  </option>
                ),
              )}
            </select>
          </label>
          <p>
            {num((rate * s.level) / 1000)} kg/h ·{" "}
            {tr("transfert idéal · modèle 2400|ideal transfer · 2400 model")}
          </p>
        </>
      ) : (
        Object.keys(proc.output).map((k) => (
          <label key={k}>
            {tr(goods[k][0])}
            <select
              aria-label={"Route " + k}
              value={s.routes[k] || "stock"}
              onChange={(e) => act(() => (s.routes[k] = e.target.value))}
            >
              <option value="stock">{tr("Stock local|Local stock")}</option>
              {gas.includes(k) && k !== "water" && (
                <option value="outside">Ω · {tr("Extérieur|Outside")}</option>
              )}
              {["o2", "n2", "ar"].includes(k) && (
                <option value="habitat">Habitat</option>
              )}
              {k === "o2" && (
                <option value="reserve">{tr("Secours|Backup")}</option>
              )}
              {g.cities.map(
                (c, i) =>
                  i !== s.city && (
                    <option key={i} value={c.id}>
                      {c.name}
                    </option>
                  ),
              )}
            </select>
          </label>
        ))
      )}
      <small>
        {tr(
          "Changer de circuit interrompt le lot en cours. Un débouché saturé bloque tous les coproduits.|Changing routes interrupts the current batch. A full destination blocks all coproducts.",
        )}
      </small>
    </article>
  );
}
export function Atlas({
  g,
  tr,
  act,
  city,
  select,
  open,
  inspect,
  initialPage,
}: Props & {
  city: number;
  select: (i: number) => void;
  open: (i: number) => void;
  inspect: (i: number) => void;
  initialPage: number;
}) {
  const a = g.sky!,
    ind = g.ind!,
    e = exterior(a),
    c = a.rooms[city],
    v = indoor(c),
    store = ind.stores[city],
    cfg = a.plan;
  const [page, show] = useState(initialPage),
    [unit, U] = useState(0),
    [key, K] = useState("o2"),
    [amount, A] = useState("1"),
    [message, M] = useState(""),
    [volume, V] = useState(1),
    [temp, T] = useState(293.15),
    [series, F] = useState(0);
  const q = Math.round(+amount * 1000),
    local = page === 1,
    m = local ? v : e,
    pool = local ? c.air : a.world;
  const t = assess(v, c.temp, !!c.support && c.vent),
    ext = assess(e, worlds[g.w].temp + 273.15);
  const pretty = (k: string) =>
    [
      num(m.fraction[k] * 100) + " %",
      num(m.fraction[k] * 1e6) + " ppm",
      !local && !e.valid ? "—" : num(m.partial[k]) + " Pa",
      num(kg(pool[k])) + " kg",
      num(m.moles[k]) + " mol",
    ][unit];
  const ring = gas
    .map(
      (k, i) =>
        color[i] +
        " " +
        gas.slice(0, i).reduce((x, id) => x + m.fraction[id] * 100, 0) +
        "% " +
        gas.slice(0, i + 1).reduce((x, id) => x + m.fraction[id] * 100, 0) +
        "%",
    )
    .join(",");
  const row = (name: string, value: React.ReactNode) => (
    <div className="fact">
      <small>{tr(name)}</small>
      <b>{value}</b>
    </div>
  );
  const field = (
    title: string,
    val: number,
    edit: (v: number) => void,
    max = 1e15,
    min = 0,
  ) => (
    <label>
      {tr(title)}
      <input
        type="number"
        step="any"
        min={min}
        max={max}
        value={val}
        onChange={(ev) => {
          const x = ev.target.valueAsNumber;
          if (Number.isFinite(x) && x >= min && x <= max) act(() => edit(x));
        }}
      />
    </label>
  );
  const pick = (
    <select
      aria-label="Gaz"
      value={key}
      onChange={(ev) => {
        K(ev.target.value);
        M("");
      }}
    >
      {gas.map((k) => (
        <option key={k} value={k}>
          {formula[k]}
        </option>
      ))}
    </select>
  );
  const result = page === 3 ? plan(g, city) : null;
  const hist = a.history.map(
      (h) => [kg(h.delta), h.p, h.o2 * 1e6, h.co2 * 1e6][series],
    ),
    lo = Math.min(...hist),
    hi = Math.max(...hist);
  const trMass = (x: string) => BigInt(x).toLocaleString("fr-FR") + " g";
  return (
    <div className="industrial atlas">
      <div className="segments">
        {[Wind, House, ChartNoAxesCombined, Orbit, BookOpen].map((Icon, i) => (
          <button
            key={i}
            className={page === i ? "active" : ""}
            onClick={(ev) => {
              show(i);
              M("");
              ev.currentTarget.closest(".modal")!.scrollTop = 0;
            }}
          >
            <Icon />
            {tr(
              [
                "Extérieur|Exterior",
                "Habitat",
                "Flux|Flows",
                "Projet|Plan",
                "Lexique|Glossary",
              ][i],
            )}
          </button>
        ))}
      </div>
      <div className="row context">
        <select
          aria-label="Habitat"
          value={city}
          onChange={(ev) => select(+ev.target.value)}
        >
          {g.cities.map((x, i) => (
            <option key={i} value={i}>
              {x.name}
            </option>
          ))}
        </select>
        <small className="amber">
          {tr(
            "Projection 2400 · halo indicatif|2400 projection · illustrative halo",
          )}{" "}
          · {tr(worlds[g.w].name)}
        </small>
        <button onClick={() => act(() => jump(g, H - (g.t % H)))}>
          + {tr("lot|batch")}
        </button>
      </div>
      {page < 2 && (
        <>
          <div className="airhero">
            <div
              className="donut"
              style={{
                background: m.n ? "conic-gradient(" + ring + ")" : "#263947",
              }}
            >
              <div>
                <b>{!local && !e.valid ? "—" : num(m.p / 1000)}</b>
                <small>kPa</small>
              </div>
            </div>
            <div>
              <small>
                {tr(
                  local
                    ? "RÉSEAU LOCAL|LOCAL NETWORK"
                    : "ATMOSPHÈRE · Ω|ATMOSPHERE · Ω",
                )}
              </small>
              <h2>
                {!local && !e.valid
                  ? tr("Exosphère|Exosphere")
                  : num(m.p) + " Pa"}
              </h2>
              <small>
                {local
                  ? num(c.volume) + " m³ · " + num(c.temp) + " K"
                  : num(kg(e.mass)) + " kg"}
              </small>
              <div className="good">
                {local
                  ? "O₂ · " + num(v.partial.o2) + " Pa"
                  : "Δ " + num(kg(e.delta)) + " kg"}
              </div>
              <small>
                {local
                  ? tr("Volume pressurisé|Pressurised volume")
                  : e.valid
                    ? "Δ " + num(e.dp) + " Pa"
                    : tr("Gaz artificiel uniquement|Artificial gas only")}
              </small>
            </div>
          </div>
          {!local && !e.valid && (
            <p className="amber">
              {tr(
                "Collisions rares. La masse ajoutée ne garantit ni pression uniforme ni rétention. Équivalent de poids par surface|Rare collisions. Added gas does not imply uniform pressure or retention. Weight per area",
              )}{" "}
              · {num(e.equivalent)} N/m²
            </p>
          )}
          {local && (
            <>
              <div className="row">
                <b>
                  {tr("Alerte|Alarm")} · {c.stress} h
                </b>
                <span className={t.flags.length ? "bad" : "good"}>
                  {t.flags.map(tr).join(" · ") || tr("Stable|Stable")}
                </span>
                {t.fire && <span className="bad">{tr("Feu ↑|Fire ↑")}</span>}
              </div>
              <p>
                {tr(
                  "Indicateurs de jeu uniquement. Un module supplémentaire augmente le volume avant le prochain appoint.|Game indicators only. A new module expands the volume before the next refill.",
                )}
              </p>
            </>
          )}
          <div className="row">
            <small>{tr("Composition molaire|Molar composition")}</small>
            <select
              aria-label="Unités"
              value={unit}
              onChange={(ev) => U(+ev.target.value)}
            >
              {["% mol", "ppm", "Pa", "kg", "mol"].map((u, i) => (
                <option key={i} value={i}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div className="gastable">
            {gas.map((k, i) => (
              <button
                className={key === k ? "active" : ""}
                key={k}
                onClick={() => K(k)}
              >
                <i style={{ background: color[i] }} />
                {formula[k]}
                <b>{pretty(k)}</b>
              </button>
            ))}
          </div>
          <article>
            <h3>
              {tr(goods[key][0])}
              {key === "water" ? " · " + tr("Vapeur|Vapour") : ""}{" "}
              <span>{molar[key]} g/mol</span>
            </h3>
            <small className="exact">
              {local ? num(c.air[key]) + " g" : trMass(a.world[key])}
            </small>
            <p>{tr(properties[gas.indexOf(key)])}</p>
            <small>
              {tr("Cᵥ idéal hors vibrations|Ideal Cᵥ excluding vibration")} ≈{" "}
              {num(
                R *
                  (key === "ar"
                    ? 1.5
                    : ["ch4", "water"].includes(key)
                      ? 3
                      : 2.5),
              )}{" "}
              J/(mol·K)
            </small>
            {!local && (
              <>
                {row("Captage|Captured", num(ind.captured[key] / 1000) + " kg")}
                {row(
                  "Injection volontaire|Deliberate injection",
                  num(ind.injected[key] / 1000) + " kg",
                )}
                {row("Échappement|Lost", num(kg(a.lost[key])) + " kg")}
              </>
            )}
            {row(
              "Stock local|Local stock",
              num(store.stock[key] / 1000) + " kg",
            )}
            <div className="row">
              <input
                aria-label="Masse en kg"
                type="number"
                step=".001"
                min="0"
                value={amount}
                onChange={(ev) => A(ev.target.value)}
              />{" "}
              kg
              <button
                className="primary"
                disabled={
                  !q ||
                  key === "water" ||
                  (local && !["o2", "n2"].includes(key))
                }
                onClick={() =>
                  act(() =>
                    M(
                      routeGas(g, city, key, q, local)
                        ? "Transfert effectué|Transferred"
                        : "Stock ou pression limite|Stock or pressure limit",
                    ),
                  )
                }
              >
                {tr(local ? "Alimenter|Supply" : "Injecter|Inject")}
              </button>
              <button onClick={() => open(4)}>
                {tr("Industrie|Industry")}
              </button>
            </div>
            {message && <small className="good">{tr(message)}</small>}
          </article>
          {local ? (
            <>
              <article>
                <h3>{tr("Support de vie|Life support")}</h3>
                {row("Places occupées|Occupied beds", c.crew)}
                {row("Support actif|Active support", c.support)}
                {row("Limite structurelle|Structural limit", c.limit + " Pa")}
                {row("Secours O₂|O₂ backup", num(c.reserve / 1000) + " kg")}
                {row("CO₂ filtré|Filtered CO₂", num(c.scrubbed / 1000) + " kg")}
                {row(
                  "Carbone alimentaire|Food carbon",
                  num(c.food / 1000) + " kg",
                )}
                <div className="row">
                  <button onClick={() => act(() => (c.vent = !c.vent))}>
                    Ventilation · {c.vent ? "ON" : "OFF"}
                  </button>
                  <button
                    disabled={store.stock.o2 < 1000 || c.reserve > 2499000}
                    onClick={() =>
                      act(() => {
                        move(g, store, "o2", -1000, store.id, "Backup");
                        c.reserve += 1000;
                      })
                    }
                  >
                    +1 kg O₂ → {tr("Secours|Backup")}
                  </button>
                </div>
                {field(
                  "Fuite · %/h|Leak · %/h",
                  c.leak * 100,
                  (x) => (c.leak = x / 100),
                  100,
                )}
                <small>
                  {tr(
                    "Le compresseur recharge les réserves. L’épurateur régénérable met le CO₂ filtré en stock.|The compressor refills reserves. Regeneration returns filtered CO₂ to inventory.",
                  )}
                </small>
              </article>
              <article>
                <h3>{tr("Expérience · sans effet|Lab · no game effect")}</h3>
                <label>
                  V × {volume}
                  <input
                    type="range"
                    min=".25"
                    max="4"
                    step=".05"
                    value={volume}
                    onChange={(ev) => V(+ev.target.value)}
                  />
                </label>
                <label>
                  T · {temp} K
                  <input
                    type="range"
                    min="180"
                    max="400"
                    value={temp}
                    onChange={(ev) => T(+ev.target.value)}
                  />
                </label>
                {row(
                  "PV = nRT",
                  num((v.n * R * temp) / (volume * c.volume)) + " Pa",
                )}
              </article>
            </>
          ) : (
            <>
              <article>
                <h3>{tr("Habitabilité · indices|Habitability indicators")}</h3>
                {row(
                  "Extérieur|Outside",
                  e.valid
                    ? ext.flags.map(tr).join(" · ") ||
                        tr("Compatible sous réserve|Conditional")
                    : tr("Exosphère|Exosphere"),
                )}
                {row("Habitat", t.flags.map(tr).join(" · ") || "OK")}
                {row(
                  "Biologie · indice|Biology · score",
                  num(g.bio / 36000000) + " %",
                )}
                {row(
                  "Autonomie O₂ de secours|Backup O₂ endurance",
                  c.crew ? num(c.reserve / (24 * c.crew)) + " h" : "—",
                )}
                <small>
                  {tr(
                    "Seuils ludiques. Le risque incendie dépend aussi des matériaux et de la pression.|Game thresholds. Fire risk also depends on material and pressure.",
                  )}
                </small>
              </article>
              <article>
                <h3>{tr("Scénario de perte|Loss scenario")}</h3>
                <select
                  value={a.loss}
                  onChange={(ev) => act(() => (a.loss = +ev.target.value))}
                >
                  {[
                    "Témoin · aucune|Control · none",
                    "Basse|Low",
                    "Centrale|Central",
                    "Haute|High",
                  ].map((x, i) => (
                    <option key={i} value={i}>
                      {tr(x)}
                    </option>
                  ))}
                </select>
                {field(
                  "Haute atmosphère · K|Upper atmosphere · K",
                  a.upperK,
                  (x) => (a.upperK = x),
                  10000,
                  1,
                )}
                {field(
                  "Activité solaire ×|Solar activity ×",
                  a.solar,
                  (x) => (a.solar = x),
                  100,
                )}
                <small className="spec">
                  {formula[key]} · {num(lossRate(a, key) * 100)} %/h ·{" "}
                  {tr(
                    "Scénario hypothétique, sans valeur prédictive|Hypothetical scenario, not predictive",
                  )}
                </small>
              </article>
            </>
          )}
        </>
      )}
      {page === 2 && (
        <>
          <select value={series} onChange={(ev) => F(+ev.target.value)}>
            {["Δ kg", "Pa", "O₂ ppm", "CO₂ ppm"].map((x, i) => (
              <option key={i} value={i}>
                {x}
              </option>
            ))}
          </select>
          <article>
            {hist.length > 1 ? (
              <>
                <svg viewBox="0 0 400 112">
                  <polyline
                    stroke="#65ead8"
                    fill="none"
                    strokeWidth="2"
                    points={hist
                      .map(
                        (x, i) =>
                          (i * 400) / (hist.length - 1) +
                          "," +
                          (103 - (94 * (x - lo)) / (hi - lo || 1)),
                      )
                      .join(" ")}
                  />
                </svg>
                <small>
                  {num(lo)} — {num(hi)} · {hist.length} × 6 h
                </small>
              </>
            ) : (
              tr("Deux relevés nécessaires · 12 h|Two samples required · 12 h")
            )}
          </article>
          <div className="row">
            {pick}
            <span>{tr("Échanges|Flows")} · kg</span>
          </div>
          {row(
            "Stock produit / consommé · dernier lot|Inventory in / out · last batch",
            num(store.in[key] / 1000) + " / " + num(store.out[key] / 1000),
          )}
          {row(
            "Imports / exports",
            num(ind.imports[key] / 1000) + " / " + num(ind.exports[key] / 1000),
          )}
          {row(
            "Captage / injection|Capture / injection",
            num(ind.captured[key] / 1000) +
              " / " +
              num(ind.injected[key] / 1000),
          )}
          {row(
            "Glace / roche / dissous|Ice / rock / dissolved",
            [a.ice[key], a.rock[key], a.dissolved[key]]
              .map((x) => num(x / 1000))
              .join(" / "),
          )}
          {row(
            "Séquestré / récupéré|Sequestered / recovered",
            num(a.sequestered[key] / 1000) +
              " / " +
              num(c.recovered[key] / 1000),
          )}
          {row("Perdu dans l’espace|Lost to space", num(kg(a.lost[key])))}
          <h3>
            {tr(
              "Journal · Ω extérieur · ∞ espace|Ledger · Ω exterior · ∞ space",
            )}
          </h3>
          {a.ledger
            .filter((h) => h.k === key)
            .slice(0, 20)
            .map((h, i) => (
              <div key={i}>
                {row(
                  num(h.t / H) + " h · " + h.from + " → " + h.to,
                  num(kg(h.q)) + " kg",
                )}
              </div>
            ))}
        </>
      )}
      {page === 3 && (
        <>
          <p>
            {tr(
              "Cible molaire normalisée. Les réglages du projet ne déclenchent aucune dépense.|Normalised molar target. Adjusting the project spends nothing.",
            )}
          </p>
          {field(
            "Pression cible · Pa|Target pressure · Pa",
            cfg.pa,
            (x) => (cfg.pa = x),
            1e8,
          )}
          <div className="targets">
            {gas.map((k) => (
              <div key={k}>
                {field(
                  formula[k],
                  cfg.ratio[k],
                  (x) => (cfg.ratio[k] = x),
                  100,
                )}
              </div>
            ))}
          </div>
          <div className="row">
            <select
              value={cfg.origin}
              onChange={(ev) => act(() => (cfg.origin = +ev.target.value))}
            >
              {bodies.map((x, i) => (
                <option key={i} value={i}>
                  {i === a.body ? tr("Local uniquement|Local only") : tr(x)}
                </option>
              ))}
            </select>
            <select
              value={cfg.recipe + "-" + cfg.gas}
              onChange={(ev) => {
                const [r, k] = ev.target.value.split("-");
                act(() => {
                  cfg.recipe = r;
                  cfg.gas = k;
                });
              }}
            >
              {Object.values(recipes)
                .filter((r) => allowed(r, ind.mode))
                .flatMap((r) =>
                  Object.keys(r.output)
                    .filter((k) => gas.includes(k) && k !== "water")
                    .map((k) => (
                      <option key={r.id + k} value={r.id + "-" + k}>
                        {tr(r.name)} → {formula[k]}
                      </option>
                    )),
                )}
            </select>
          </div>
          {field(
            "Installations|Plants",
            cfg.plants,
            (x) => (cfg.plants = Math.floor(x)),
          )}
          {field("Puissance · kW|Power · kW", cfg.kw, (x) => (cfg.kw = x))}
          {field("Budget · ₡", cfg.budget, (x) => (cfg.budget = x), 1e30)}
          {field(
            "Horizon · années|Horizon · years",
            cfg.years,
            (x) => (cfg.years = x),
            1e12,
          )}
          {result ? (
            <article>
              <h3>{tr("Bilan théorique|Theoretical balance")}</h3>
              {result.changes.map((x) => (
                <div key={x.k}>
                  {row(formula[x.k], (x.kg > 0 ? "+" : "") + num(x.kg) + " kg")}
                </div>
              ))}
              {row(
                "Ajout / retrait · kg|Add / remove · kg",
                num(result.add) + " / " + num(result.remove),
              )}
              {row(
                "Production idéale / bridée · kg/an|Ideal / constrained · kg/y",
                num(result.technical) + " / " + num(result.constrained),
              )}
              {row("Imports · kg", num(result.imports))}
              {row(
                "Durée idéale du produit · ans|Product ideal time · y",
                num(result.ideal),
              )}
              {row(
                "Durée minimale contrainte · ans|Constrained lower bound · y",
                num(result.duration),
              )}
              {row(
                "Pertes actuelles extrapolées · kg/an|Baseline loss · kg/y",
                num(result.loss),
              )}
              {row(
                "Énergie locale · kWh|Local energy · kWh",
                num(result.energy),
              )}
              {row("Coût plancher · ₡|Minimum cost · ₡", num(result.total))}
              <p className="bad">
                {[
                  result.unavailable
                    ? "Fournisseur incomplet|Missing supplier"
                    : "",
                  result.total > cfg.budget ? "Budget dépassé|Over budget" : "",
                  result.duration > cfg.years
                    ? "Horizon dépassé|Beyond horizon"
                    : "",
                  result.technical > result.constrained
                    ? "Puissance limitante|Power limited"
                    : "",
                ]
                  .filter(Boolean)
                  .map(tr)
                  .join(" · ")}
              </p>
              <small>
                {tr(
                  "Temps physiques idéalisés, hors météo, matières locales, montée en cadence et pertes futures. Le jeu accélère le fret. Capturer puis réinjecter du gaz ne livre aucune masse externe.|Idealised years ignoring weather, feed availability, ramp-up and future losses. Gameplay freight is accelerated. Recycling atmospheric gas adds no external mass.",
                )}
              </small>
            </article>
          ) : (
            <p>
              {tr(
                "Choisissez au moins un constituant.|Choose at least one gas.",
              )}
            </p>
          )}
        </>
      )}
      {page === 4 && (
        <>
          <p>
            <span className="observed">{tr("Référence|Reference")}</span> ·{" "}
            <span className="amber">
              {tr("Hypothèse 2400|2400 assumption")}
            </span>{" "}
            · <span className="spec">{tr("Spéculation|Speculation")}</span>
          </p>
          {glossary.map(([name, def, limit, i]) => (
            <details key={name}>
              <summary>{tr(name)}</summary>
              <p className="observed">{tr(def)}</p>
              <p className="amber">{tr(limit)}</p>
              <a href={refs[i][1]} target="_blank">
                {refs[i][0]} ↗
              </a>
            </details>
          ))}
          <p className="spec">
            {tr(
              "Industrie de grande échelle hypothétique. Un bouclier planétaire reste prospectif. Le tri par champ fictif est réservé à la science-fiction.|Large-scale industry is hypothetical. Planetary shielding remains speculative. Field sorting is fiction.",
            )}
          </p>
        </>
      )}
      <h3>
        {tr("Réseau local|Local network")} · {g.cities[city].name}
      </h3>
      <div className="row">
        {g.sites.map(
          (s, i) =>
            s.city === city && (
              <button key={i} onClick={() => inspect(i)}>
                {tr(plantName(s.id))} · {s.level}
              </button>
            ),
        )}
      </div>
      <button className="primary wide" onClick={() => open(2)}>
        + {tr("Construire|Build")}
      </button>
    </div>
  );
}
