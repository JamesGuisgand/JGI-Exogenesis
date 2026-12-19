import React, { useState } from "react";
import {
  Factory,
  Package,
  Orbit,
  FlaskConical,
  ArrowRight,
  Zap,
  ChevronRight,
  ChartNoAxesCombined,
} from "lucide-react";
import { type Game, H, worlds } from "./data";
import {
  ids,
  goods,
  gases,
  recipes,
  batch,
  allowed,
  validity,
  maturity,
  costClass,
  sources,
  modes,
  total,
  type Mix,
} from "./chemistry";
import { keys, plantName } from "./buildings";
import { fixed, grid, value, draw, budget } from "./factory";
import { sumStock, capacity, capBattery, line, freightCap } from "./ledger";
import {
  quote,
  home,
  bodies,
  buy,
  cancel,
  supply,
  transfer,
  routeGas,
  quota,
  available,
} from "./trade";
import { kgPa, R as gasR } from "./atmosphere";
import { jump } from "./engine";
type Props = {
  g: Game;
  city: number;
  tr: (s: string) => string;
  act: (a: () => void) => void;
  select: (i: number) => void;
  inspect: (i: number) => void;
  open: (i: number) => void;
};
const n = (x: number) =>
  x.toLocaleString("fr-FR", { maximumFractionDigits: 3 });
const signed = (v: number) => (v > 0 ? "+" : "") + n(v);
const exp = (v: number) =>
  Number.isFinite(v)
    ? Math.abs(v) > 1e6 || (v !== 0 && Math.abs(v) < 0.001)
      ? v.toExponential(3)
      : n(v)
    : "∞";
const labels = [
  "Stocks|Inventory",
  "Ateliers|Plants",
  "Marché|Trade",
  "Labo|Lab",
  "Budget",
];
const panels = [Package, Factory, Orbit, FlaskConical, ChartNoAxesCombined];
export function Industry({ g, city, tr, act, select, inspect, open }: Props) {
  const a = g.ind!,
    l = a.stores[city],
    w = worlds[g.w],
    base = home(g),
    f = budget(g);
  const [page, set] = useState(0),
    [k, K] = useState("o2"),
    [other, O] = useState(base === 2 ? 0 : 2),
    [amount, A] = useState("10"),
    [send, Send] = useState(false),
    [repeat, R] = useState(false),
    [msg, M] = useState(""),
    [dest, D] = useState(0),
    [recipe, B] = useState(base === 1 ? "iron" : "moxie"),
    [kg, G] = useState("10"),
    [pressure, P] = useState("1"),
    [forecast, F] = useState(""),
    [all, All] = useState(false);
  const q = Math.round(Number(amount) * 1000),
    z = quote(g, city, other, k, q, send);
  const name = (key: string) => tr(goods[key][0]);
  function change(i: number) {
    document.querySelector(".works")?.scrollTo(0, 0);
    set(i);
    M("");
    F("");
  }
  function doIt(fn: () => boolean | string) {
    act(() => {
      const result = fn();
      M(
        typeof result === "string" && result
          ? result
          : result === false
            ? "Vérifier quantité et stockage|Check quantity and storage"
            : "Opération enregistrée|Operation recorded",
      );
    });
  }
  const product = (
    <select
      aria-label="Produit"
      value={k}
      onChange={(e) => {
        K(e.target.value);
        F("");
        M("");
      }}
    >
      {ids.map((id) => (
        <option key={id} value={id}>
          {name(id)}
        </option>
      ))}
    </select>
  );
  const quantity = (
    <label>
      kg{" "}
      <input
        type="number"
        aria-label="kg"
        min=".001"
        step=".001"
        value={amount}
        onChange={(e) => {
          A(e.target.value);
          M("");
        }}
      />
    </label>
  );
  const place = (
    <select
      value={other}
      aria-label="Monde"
      onChange={(e) => O(+e.target.value)}
    >
      {bodies.map(
        (v, i) =>
          i !== base && (
            <option key={i} value={i}>
              {tr(v)}
            </option>
          ),
      )}
    </select>
  );
  const mix = (m: Mix, factor = 0.001) =>
    Object.entries(m)
      .map(([id, q]) => exp(q * factor) + " " + name(id))
      .join(" + ");
  const row = (key: string, val: React.ReactNode) => (
    <div className="fact">
      <small>{tr(key)}</small>
      <b>{val}</b>
    </div>
  );
  const stores = all ? a.stores : [l];
  const rates = (id: string) => {
    const amount = stores.reduce((v, s) => v + s.stock[id], 0),
      plus = stores.reduce((v, s) => v + s.in[id], 0),
      minus = stores.reduce((v, s) => v + s.out[id], 0);
    const max = all
      ? a.stores.reduce((v, _, i) => v + capacity(g, i, id), 0)
      : capacity(g, city, id);
    return { amount, plus, minus, max, net: plus - minus };
  };
  const r = rates(k);
  const flow = Object.values(recipes).filter((x) => x.input[k] || x.output[k]);
  const proc = recipes[recipe],
    first = Object.keys(proc.input)[0];
  const factor = (Math.max(0, Number(kg)) * 1000) / proc.input[first],
    lot = batch(proc, 1, a.mode);
  const target = Math.max(0, +pressure) * kgPa(base);
  const room = g.sky!.rooms[city];
  const annual = ((quota(g) / 1000) * 365) / 30;
  const running = (a.stores.reduce((v, s) => v + s.in[k], 0) / 1000) * 8760;
  const oxMass = (+pressure * room.volume * 32) / (gasR * room.temp * 1000);
  const price = quote(g, city, other, k, 1000000, false);
  const center = a.stores[0];
  return (
    <div className="industrial">
      <div className="segments">
        {panels.map((Icon, i) => (
          <button
            key={i}
            className={page === i ? "active" : ""}
            onClick={() => change(i)}
          >
            <Icon />
            {tr(labels[i])}
          </button>
        ))}
      </div>
      <div className="row context">
        <select
          aria-label="Colonie"
          value={city}
          onChange={(e) => {
            select(+e.target.value);
            F("");
            M("");
          }}
        >
          {g.cities.map((c, i) => (
            <option value={i} key={i}>
              {c.name}
            </option>
          ))}
        </select>
        <small>
          {tr(w.name)} · {tr(modes[a.mode])}
        </small>
        <b>{n(Math.floor(g.money / H))} ₡</b>
      </div>
      <div className="row batch">
        <small>
          {tr("Prochain lot|Next batch")} · {Math.ceil((H - (g.t % H)) / 60000)}{" "}
          min · {g.paused ? tr("Pause|Paused") : "×" + g.speed}
        </small>
        <button
          onClick={() =>
            act(() => {
              jump(g, H - (g.t % H));
              M(g.reason || "Lot terminé|Batch complete");
              F("");
            })
          }
        >
          {tr("Avancer au lot|Advance to batch")} →
        </button>
      </div>
      {msg && (
        <p role="status" className="good">
          {tr(msg)}
        </p>
      )}
      {page === 0 && (
        <>
          <div className="overview">
            <div>
              <small>{tr("Production réseau|Grid generation")}</small>
              {grid(g).generation} kW
            </div>
            <div>
              <small>{tr("Dernière charge|Last load")}</small>
              {center.power} kW
            </div>
            <div>
              <small>{tr("Fret en vol|In transit")}</small>
              {a.ships.length}
            </div>
            <div>
              <small>{tr("Blocages|Blocked")}</small>
              <strong className={a.blocked ? "bad" : "good"}>
                {a.blocked}
              </strong>
            </div>
          </div>
          <div className="row">
            {product}
            <button
              className={all ? "active" : ""}
              onClick={() => {
                All(!all);
                F("");
              }}
            >
              {all
                ? tr("Planète entière|Planet total")
                : tr("Stock local|Local stock")}
            </button>
          </div>
          <article className="focus">
            <h3>
              <Package />
              {name(k)}{" "}
              <span>
                {n(r.amount / 1000)} / {n(r.max / 1000)} kg
              </span>
            </h3>
            <progress max={r.max} value={r.amount} />
            <div className="row">
              <b className="good">+{n(r.plus / 1000)}</b>
              <b className="bad">−{n(r.minus / 1000)}</b>
              <b>{signed(r.net / 1000)} kg/h</b>
              <small>
                {tr("Autonomie|Runway")}{" "}
                {r.net < 0 ? n(-r.amount / r.net) + " h" : "∞"}
              </small>
            </div>
            {flow.some((x) => x.input[k] && !x.source) && (
              <small>
                {tr("Consommateurs|Consumers")} ·{" "}
                {flow
                  .filter((x) => x.input[k] && !x.source)
                  .map((x) => tr(plantName(keys.indexOf(x.machine))))
                  .join(" · ")}
              </small>
            )}
            {flow.some((x) => x.output[k]) && (
              <small>
                {tr("Producteurs|Producers")} ·{" "}
                {flow
                  .filter((x) => x.output[k])
                  .map((x) => tr(plantName(keys.indexOf(x.machine))))
                  .join(" · ")}
              </small>
            )}
            <small>
              {tr(
                "Dernier lot horaire hors fret. Stocks mis à jour à l’heure pleine.|Last hourly batch excluding freight. Stocks update on the hour.",
              )}
            </small>
            {flow.map((x) => (
              <button
                className="chain"
                key={x.id}
                onClick={() => {
                  B(x.id);
                  change(3);
                }}
              >
                <div>
                  {Object.keys(x.input).map(name).join(" + ")}
                  <small>{tr(x.name)}</small>
                </div>
                <ArrowRight />
                <div>{Object.keys(x.output).map(name).join(" + ")}</div>
              </button>
            ))}
            <div className="row">
              <button
                onClick={() => {
                  const copy = structuredClone(g);
                  copy.until = 0;
                  copy.rules = [];
                  jump(copy, 24 * H);
                  F(
                    name(k) +
                      " · +24 h → " +
                      n(
                        (all
                          ? sumStock(copy, k)
                          : copy.ind!.stores[city].stock[k]) / 1000,
                      ) +
                      " kg",
                  );
                }}
              >
                {tr("Prévision|Forecast")} +24 h
              </button>
              <button onClick={() => change(2)}>
                {tr("Marché|Trade")} <ChevronRight />
              </button>
            </div>
            {forecast && <p className="good">{forecast}</p>}
          </article>
          {!all && (
            <details open>
              <summary>
                {tr("Affectation et transferts|Routing and transfers")}
              </summary>
              <div className="row">
                {quantity}
                {g.cities.length > 1 && (
                  <>
                    <select value={dest} onChange={(e) => D(+e.target.value)}>
                      {g.cities.map((v, i) => (
                        <option key={i} value={i}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={city === dest}
                      onClick={() => doIt(() => transfer(g, city, dest, k, q))}
                    >
                      {tr("Transférer|Transfer")}
                    </button>
                  </>
                )}
                {gases.includes(k) && (
                  <>
                    <button
                      onClick={() => doIt(() => routeGas(g, city, k, q, false))}
                    >
                      {tr("Injecter dehors|Release outside")}
                    </button>
                    {["o2", "n2"].includes(k) && (
                      <button
                        onClick={() =>
                          doIt(() => routeGas(g, city, k, q, true))
                        }
                      >
                        → Habitat
                      </button>
                    )}
                  </>
                )}
              </div>
              {gases.includes(k) && (
                <small>
                  {tr("Atmosphère intérieure|Indoor gas")}{" "}
                  {n(g.sky!.rooms[city].air[k] / 1000)} kg ·{" "}
                  {tr("Injecté|Released")} {n(a.injected[k] / 1000)} kg ·{" "}
                  {tr("Capté|Captured")} {n(a.captured[k] / 1000)} kg
                </small>
              )}
              <small>
                {tr("Importé|Imported")} {n(a.imports[k] / 1000)} kg ·{" "}
                {tr("Exporté|Exported")} {n(a.exports[k] / 1000)} kg
              </small>
              {l.history
                .filter((h) => h.k === k)
                .slice(0, 4)
                .map((h, i) => (
                  <small key={i}>
                    {n(h.t / H)} h · {h.src} → {h.dst} · {n(h.q / 1000)} kg
                  </small>
                ))}
            </details>
          )}
          <h3>{tr("Inventaire · kg|Inventory · kg")}</h3>
          {ids.map((id) => {
            const x = rates(id);
            return (
              <button
                className="stockrow"
                key={id}
                onClick={(e) => {
                  K(id);
                  F("");
                  e.currentTarget.closest(".modal")!.scrollTop = 0;
                }}
              >
                <div>
                  {name(id)}
                  <progress value={x.amount} max={x.max} />
                </div>
                <b>{n(x.amount / 1000)}</b>
                <small className={x.net < 0 ? "bad" : x.net ? "good" : ""}>
                  {signed(x.net / 1000)}/h
                </small>
              </button>
            );
          })}
        </>
      )}
      {page === 1 && (
        <>
          <div className="row">
            <b>
              <Zap /> {n(grid(g).generation)} kW
            </b>
            <small>
              {tr("Distribution")} ≤ {line(g)} kW
            </small>
            <button onClick={() => open(2)}>+ {tr("Construire|Build")}</button>
          </div>
          {row(
            "Batterie réseau|Grid battery",
            n(center.battery / 1000) + " / " + n(capBattery(g) / 1000) + " kWh",
          )}
          {row("Production cumulée|Generated", n(a.energy) + " kWh")}
          {row("Consommation cumulée|Consumed", n(a.spent) + " kWh")}
          {row(
            "Pertes / écrêtement|Loss / curtailment",
            n(center.loss / 1000) + " / " + n(center.discard / 1000) + " kWh",
          )}
          <p>
            {tr(
              "Priorité 0 servie en premier. Les valeurs indiquent le dernier lot terminé.|Priority 0 is served first. Values describe the last completed batch.",
            )}
          </p>
          {g.sites.map(
            (s, i) =>
              s.city === city && (
                <button className="stockrow" key={i} onClick={() => inspect(i)}>
                  <div>
                    {tr(plantName(s.id))}
                    <small>
                      P{s.priority} · {s.draw} kWh · {n(s.actual / 1000)} kg
                    </small>
                  </div>
                  <b className={s.status === "OK" ? "good" : "bad"}>
                    {s.on ? s.status : "OFF"}
                  </b>
                  <ChevronRight />
                </button>
              ),
          )}
          <article>
            {["reg", "ore", "ice"].map((x) => (
              <div key={x}>{row(name(x), n(l.geo[x] / 1000) + " kg")}</div>
            ))}
            <small>
              {tr("Gisements fictifs par secteur|Fictional sector deposits")}
            </small>
          </article>
        </>
      )}
      {page === 2 && (
        <>
          <div className="row">
            <button
              className={!send ? "active" : ""}
              onClick={() => Send(false)}
            >
              {tr("Importer|Import")}
            </button>
            <button className={send ? "active" : ""} onClick={() => Send(true)}>
              {tr("Exporter|Export")}
            </button>
            {place}
          </div>
          <article>
            <h3>
              {tr(bodies[z.origin])} → {tr(bodies[z.destination])}
            </h3>
            <div className="row">
              {product}
              {quantity}
            </div>
            {row("Stock local|Local stock", n(l.stock[k] / 1000) + " kg")}
            {row("Marchandises|Goods", n(z.price) + " ₡")}
            {row("Transport", n(z.freight) + " ₡")}
            {row(
              send ? "Net à terme|Net after arrival" : "Total",
              n(send ? z.price - z.freight : z.cost) + " ₡",
            )}
            {row("Masse / stockage|Mass / storage", n(q / 1000) + " kg")}
            {row(
              "Espace libre|Free storage",
              n(Math.max(0, capacity(g, city, k) - l.stock[k]) / 1000) + " kg",
            )}
            {row(
              "Énergie fret estimée|Estimated freight energy",
              n(((q / 1000) * z.hours) / 4) + " kWh",
            )}
            {row(
              "Lots × capacité|Loads × capacity",
              z.n + " × " + n(z.cap / 1000) + " kg",
            )}
            {row(
              "Délai · retard possible|ETA · delay risk",
              z.hours +
                "–" +
                (z.hours + 6 * Math.max(0, z.n - 1)) +
                " h · " +
                z.risk +
                " % (+12 h)",
            )}
            {row(
              "Quota restant · 30 j|Remaining quota · 30 d",
              n(available(g, other) / 1000) + " kg",
            )}
            <label>
              <input
                type="checkbox"
                checked={repeat}
                onChange={(e) => R(e.target.checked)}
              />{" "}
              {tr("Renouveler tous les 30 jours|Repeat every 30 days")}
            </label>
            <button
              className="primary wide"
              disabled={!!z.error}
              onClick={() =>
                doIt(() => buy(g, city, other, k, q, send, repeat))
              }
            >
              {tr(z.error || (send ? "Expédier|Dispatch" : "Commander|Order"))}
            </button>
            <small>
              {tr(
                "Le fret est débité au départ. La vente est réglée à réception. Annuler rembourse le prix payé, le créneau reste consommé.|Freight is paid at dispatch. Sales settle at arrival. Cancelling refunds payment but uses the slot.",
              )}
            </small>
          </article>
          <h3>
            {tr("En transit|In transit")} · {a.ships.length}
          </h3>
          {a.ships.map((x) => (
            <div key={x.id} className="row">
              <div>
                {name(x.k)} · {n(x.q / 1000)} kg
                <small>
                  {x.send ? "↑" : "↓"} {tr(bodies[x.other])} ·{" "}
                  {g.cities[x.city].name} ·{" "}
                  {x.due > g.t
                    ? n((x.due - g.t) / H) + " h"
                    : tr("Stockage saturé|Storage full")}{" "}
                  {x.late ? "+12 h" : ""}
                </small>
              </div>
              <button onClick={() => doIt(() => cancel(g, x.id))}>
                {tr("Annuler|Cancel")}
              </button>
            </div>
          ))}
          {a.requests.map((x, i) => (
            <button key={i} onClick={() => act(() => a.requests.splice(i, 1))}>
              ↻ {name(x.k)} · {n(x.q / 1000)} kg ×
            </button>
          ))}
        </>
      )}
      {page === 3 && (
        <>
          <select value={recipe} onChange={(e) => B(e.target.value)}>
            {Object.values(recipes).map((r) => (
              <option key={r.id} value={r.id}>
                {tr(r.name)}
              </option>
            ))}
          </select>
          <article className="focus">
            <h3>{tr(plantName(keys.indexOf(proc.machine)))}</h3>
            {proc.eq && (
              <p className="good">
                {proc.eq
                  .map((side) =>
                    Object.entries(side)
                      .map(
                        ([id, count]) =>
                          (count === 1 ? "" : count + " ") +
                          (
                            {
                              water: "H₂O",
                              co2: "CO₂",
                              o2: "O₂",
                              h2: "H₂",
                              c: "C",
                              co: "CO",
                              ch4: "CH₄",
                              oxide: "Fe₂O₃",
                              fe: "Fe",
                              alumina: "Al₂O₃",
                              al: "Al",
                              sand: "SiO₂",
                              si: "Si",
                            } as Record<string, string>
                          )[id],
                      )
                      .join(" + "),
                  )
                  .join(" → ")}
              </p>
            )}
            <b>
              {mix(proc.input)} → {mix(proc.output)} kg
            </b>
            <p>{tr(proc.notes)}</p>
            {row("Validité|Validity", tr(validity[proc.valid]))}
            {row(
              "2026 → 2400",
              tr(maturity[proc.now]) + " → " + tr(maturity[proc.future]),
            )}
            {row("Économie|Economics", tr(costClass[proc.cost]))}
            {row("Catalyseur|Catalyst", proc.catalyst)}
            {row(
              "Lot · conversion|Batch · conversion",
              proc.hours +
                " h · " +
                (a.mode === 0 ? 100 : proc.eff) +
                " % · " +
                proc.kw +
                " kWh",
            )}
            {!allowed(proc, a.mode) && (
              <p className="bad">
                {tr("Étude seulement dans ce mode|Study only in this mode")}
              </p>
            )}
            <small>
              {tr(
                "Énergie et coûts fictifs. Fraction non convertie conservée. Aucun effet sur la partie.|Assumed energy and costs. Unconverted feed retained. No game effects.",
              )}
            </small>
            <a href={sources[proc.ref]} target="_blank" rel="noreferrer">
              {tr("Source de contexte|Background source")} ↗
            </a>
            {proc.id === "carbon" && (
              <a href={sources.capture} target="_blank">
                　Xu et al. ↗
              </a>
            )}
          </article>
          <article>
            <h3>{tr("Bilan de matière|Mass balance")}</h3>
            <label>
              {name(first)} · kg{" "}
              <input
                type="number"
                min="0"
                value={kg}
                onChange={(e) => G(e.target.value)}
              />
            </label>
            <p>
              {mix(proc.input, factor / 1000)} kg →{" "}
              <b className="good">{mix(lot.output, factor / 1000)} kg</b>
            </p>
            {row(
              "Non converti|Unconverted",
              exp(((total(proc.input) - total(lot.input)) * factor) / 1000) +
                " kg",
            )}
            {row("Énergie|Energy", exp(factor * lot.energy) + " kWh")}
            {row(
              "Valeur brute des produits|Gross product value",
              exp(factor * value(lot.output)) + " ₡",
            )}
            {row(
              "Marge avant transport|Margin before freight",
              exp(
                factor *
                  (value(lot.output) -
                    (proc.source ? 0 : value(lot.input)) -
                    lot.energy * 0.05 -
                    fixed({ id: keys.indexOf(proc.machine), level: 1 }, g.d)),
              ) + " ₡",
            )}
            <small>
              {tr(
                "Proportions constantes, calcul continu. Un lot du jeu dure une heure.|Constant ratios, continuous estimate. One game batch lasts one hour.",
              )}
            </small>
          </article>
          <article>
            <h3>{tr("Projet atmosphérique|Atmospheric project")}</h3>
            <label>
              ΔP · Pa{" "}
              <input
                type="number"
                min="0"
                value={pressure}
                onChange={(e) => P(e.target.value)}
              />
            </label>
            <div className="row">
              {product}
              {place}
            </div>
            {row("4πR² ΔP / g", exp(target) + " kg")}
            {row(
              "Même ΔP dans le volume témoin · O₂|Same ΔP in reference habitat · O₂",
              exp(Math.max(0, oxMass)) + " kg",
            )}
            {gases.includes(k) ? (
              <>
                {row(
                  "Fret maximal dédié|Dedicated freight limit",
                  exp(annual) + " kg/a",
                )}
                {row(
                  "Masse extérieure suivie|Tracked external mass",
                  exp(Number(g.sky!.world[k]) / 1000) + " kg",
                )}
                {row(
                  "Production extrapolée|Projected production",
                  exp(running) + " kg/a",
                )}
                {row(
                  "Durée locale|Local duration",
                  exp(target / running) + " " + tr("ans|years"),
                )}
                {supply[other].includes(k) ? (
                  <>
                    {row(
                      "Durée du fret|Freight duration",
                      exp(target / annual) + " " + tr("ans|years"),
                    )}
                    {row(
                      "Coût / budget|Cost / budget",
                      exp((target * price.cost) / 1000) +
                        " / " +
                        exp(g.money / H) +
                        " ₡",
                    )}
                    {row(
                      "Énergie de transport|Transport energy",
                      exp((target * price.hours) / 4) + " kWh",
                    )}
                  </>
                ) : (
                  <p>{tr("Fournisseur incompatible|Incompatible supplier")}</p>
                )}
              </>
            ) : (
              <p>{tr("Sélectionnez un gaz.|Choose a gas.")}</p>
            )}
            <small>
              {tr(
                "Estimation idéale sans fuite, débit inchangé. Fret fictif à 6/24/36 kWh/kg. Recycler le CO₂ extérieur ne rajoute pas de masse. Aucun climat prédit.|Ideal no-loss estimate at current rates. Assumed freight 6/24/36 kWh/kg. Recycling exterior CO₂ adds no mass. No climate forecast.",
              )}
            </small>
          </article>
        </>
      )}
      {page === 4 && (
        <>
          {row("Aides + taxes|Grants + tax", n(f.fund + f.tax) + " ₡/h")}
          {row("Entretien|Maintenance", n(f.due) + " ₡/h")}
          {row(
            "Électricité · dernier lot|Power · last batch",
            n(center.power * 0.05) + " ₡",
          )}
          {row("Ventes livrées|Settled sales", n(a.trade) + " ₡")}
          <article>
            <h3>{tr("Marge par atelier|Plant margins")}</h3>
            <small>
              {tr(
                "Dernier lot au prix catalogue, moins matières, électricité et entretien. Hors fret et capital. Seule une vente apporte des crédits.|Last batch at list prices, less inputs, power and maintenance. Excludes freight and capital. Only sales realise revenue.",
              )}
            </small>
            {g.sites.map(
              (s, i) =>
                s.city === city && (
                  <div key={i}>
                    {row(plantName(s.id), signed(s.margin) + " ₡")}
                  </div>
                ),
            )}
          </article>
        </>
      )}
    </div>
  );
}
