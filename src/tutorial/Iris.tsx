import {Course} from "../Biosphere"
import React, { useState } from "react";
import {
  type Pilot,
  begin,
  steps,
  perform,
  chapters,
  hints,
  liquid,
  builds,
  rewind,
} from "./engine";
import { keys } from "../buildings";
import { order } from "../engine";
import { quote } from "../trade";
import { exterior, indoor } from "../atmosphere";
import { saturation } from "../climate";
import { grid, budget } from "../factory";
import { H, initial } from "../data";
import "./iris.css";
type Props = {
  g: Pilot;
  tr: (s: string) => string;
  open: (i: number) => void;
  act: (f: () => void) => void;
  start: (game: Pilot) => void;
  language: () => void;
};
export function Home({ g, tr, open, start, language }: Props) {
  const [course,training]=useState(false)
  if(course)return <div className="launch"><div className="launchBody"><Course tr={tr} exit={()=>training(false)}/></div></div>
  return (
    <div className="launch">
      <div className="launchBody">
        <div className="eyeline">JGI　/　EXOGENESIS　　 0.5.0 α</div>
        <h1>{tr("Premier contact|First contact")}</h1>
        <p>
          {tr(
            "Mars · 2400　/　Les pionniers d’Aurore|Mars · 2400　/　Pioneers of Aurora",
          )}
        </p>
        <button
          data-tutorial-id="start"
          onClick={() => start(begin())}
          className="launchHero"
        >
          <i className="orb" />
          <div>
            <b>{tr("Apprendre à jouer|Learn to play")}　→</b>
            <small>
              {tr(
                "10 missions avec IRIS · 15 à 45 min · sauvegarde séparée|10 missions with IRIS · 15–45 min · separate save",
              )}
            </small>
          </div>
        </button>
        <button className="wide cropChoice" data-course="start" onClick={()=>training(true)}>✦　{tr("Première récolte · mini-jeu IRIS|First harvest · IRIS mini-game")} →</button>
        <div className="launchLinks">
          {[
            [
              0,
              g.iris ? "Reprendre Aurore|Resume Aurora" : "Continuer|Continue",
            ],
            [6, "Nouvelle partie / Scénarios|New game / Scenarios"],
            [13, "Laboratoire climat|Climate lab"],
            [7, "Encyclopédie|Encyclopedia"],
            [6, "Sauvegardes|Saved games"],
            [8, "Réglages et licences|Settings & licenses"],
          ].map(([n, s], i) => (
            <button
              key={i}
              onClick={() => open(+n === 13 && !g.sky ? 7 : +n)}
              data-tutorial-id={"menu" + i}
            >
              {tr(String(s))}
            </button>
          ))}
        </div>
        <button
          data-tutorial-id="sandbox"
          onClick={() => {
            const game = initial(4, 0, Date.now(), 0);
            game.tech = [0, 1, 2, 3, 4];
            game.money = 1000000 * H;
            game.paused = true;
            game.cities[0].name = "Sandbox";
            start(game);
          }}
        >
          {tr(
            "Découverte · Mars, recherches débloquées|Sandbox · Mars, research unlocked",
          )}
        </button>
        <br />
        <br />
        <button onClick={language}>FR / EN</button>　
        <small>
          AGPL-3.0-only　·　
          {tr("Jeu local sans compte|Local play without an account")}
        </small>
      </div>
    </div>
  );
}
export function Iris({
  g,
  tr,
  act,
  open,
  start,
  language,
  gestures,
}: { gestures: number } & Props) {
  const [fold, F] = useState(false),
    [error, E] = useState(""),
    [t, T] = useState(10),
    [p, P] = useState(636),
    [review, R] = useState(false),
    [mass, M] = useState(1),
    [watts, W] = useState(250),
    [minutes, B] = useState(10),
    [band, A] = useState(100),
    [stop, End] = useState(18);
  const u = g.iris!,
    a = g.ind!,
    l = a.stores[0],
    stock = l.stock,
    s = steps[u.step],
    b = budget(g);
  const [n, id, text, label] = s || [10, "end", "", ""];
  const q = builds.includes(id)
    ? order(g, id === "loops" ? -1 : keys.indexOf(id), 0, -1, false)
    : null;
  const offer =
    id === "sell"
      ? quote(g, 0, 2, "ch4", 1000, true)
      : id === "buy"
        ? quote(g, 0, 2, "parts", 5000)
        : null;
  const doIt = (choice: number) =>
    act(() => {
      E("");
      R(false);
      if (!perform(g, id, choice, t, p, band, stop))
        E(
          id === "quiz"
            ? "10 kW × 2 h = ?"
            : id === "phase"
              ? "P > " + saturation(t + 273.15).toFixed(0) + " Pa · T ≥ 0,01 °C"
              : tr(
                  "Vérifiez énergie, crédits et stocks, ou reprenez le chapitre.|Check power, credits and stock or restart the chapter.",
                ),
        );
    });
  if (fold)
    return (
      <button className="irisMini" onClick={() => F(false)}>
        ◉ IRIS · {u.step}/27
      </button>
    );
  const cmds =
    id === "path"
      ? [label, "Industrie|Industry", "Planète|Planet"]
      : id === "quiz"
        ? [label, "5 kWh", "12 kW"]
        : id === "shed"
          ? [label, "Batterie|Battery"]
          : [label];
  return (
    <div className="irisBox" role="region" aria-label="IRIS">
      <div className="irisHead">
        <i className="orb" /> IRIS　/　
        {Math.min(10, n + 1)
          .toString()
          .padStart(2, "0")}{" "}
        · 10 <button onClick={language}>FR / EN</button>
        <button aria-label="Réduire IRIS" onClick={() => F(true)}>
          −
        </button>
      </div>
      <progress max={steps.length} value={u.step} />
      <h2>{tr(chapters[n] || "Bilan de mission|Mission summary")}</h2>
      {u.note && (
        <div className="irisNote" aria-live="polite">
          {tr(u.note)}
        </div>
      )}
      <div className="irisRead">
        {g.pop} {tr("hab.|people")} · {Math.floor(g.money / H)} ₡ ·{" "}
        {grid(g).generation} kW · {l.battery / 1000} kWh
        <br />
        {stock.water / 1000} kg H₂O · {stock.o2 / 1000} kg O₂ ·{" "}
        {(g.t / H).toFixed(1)} h
      </div>
      {s ? (
        <>
          <p>{tr(text)}</p>
          {id === "orbit" && (
            <div>
              {["Rotation", "Zoom", "Aurore"].map((m, i) => (
                <b key={i}>
                  {gestures & (1 << i) ? "✓" : "○"} {m}　
                </b>
              ))}
            </div>
          )}
          {q && (
            <small>
              ⚒　{q.cost} ₡ · {q.hours} h + 1 h ·{" "}
              {tr("avance incluse|time included")}
            </small>
          )}
          {n === 3 && (
            <div className="irisEq">
              <div className="reaction" aria-hidden="true">
                <span>🔴⚫🔴　🔴⚫🔴</span>
                <span>⚫🔴　⚫🔴　🔴🔴</span>
              </div>
              CO₂ {(exterior(g.sky!).fraction.co2 * 100).toFixed(1)}%　·　2 CO₂
              → 2 CO + O₂
              <br />
              CO {stock.co / 1000} kg · O₂{" "}
              {(indoor(g.sky!.rooms[0]).partial.o2 / 1000).toFixed(2)} kPa
            </div>
          )}
          {n === 4 && (
            <div className="irisEq">
              H₂ {stock.h2 / 1000} kg　·　CH₄ {stock.ch4 / 1000} kg
            </div>
          )}
          {offer && (
            <div>
              {tr("Marchandise|Goods")} {offer.price} ₡ · {tr("Fret|Freight")}{" "}
              {offer.freight} ₡ · {offer.hours} h
            </div>
          )}
          {id === "auto" && (
            <label>
              {tr("Écart de redémarrage|Restart gap")} {band} kg
              <input
                aria-label="Δ kg"
                type="range"
                min={10}
                max={500}
                step={10}
                value={band}
                onChange={(e) => A(+e.target.value)}
              />
            </label>
          )}
          {id === "absence" && (
            <label>
              {tr("Pause réelle sur copie|Wall pause on copy")}{" "}
              <select value={stop} onChange={(e) => End(+e.target.value)}>
                {[15, 16, 17, 18, 19, 20].map((v) => (
                  <option key={v} value={v}>
                    {v} h
                  </option>
                ))}
              </select>
            </label>
          )}
          {id === "phase" && (
            <details>
              <summary>
                {tr("Chauffer la glace à 0 °C|Heat ice at 0 °C")}
              </summary>
              <p>
                {tr(
                  "Fusion idéale à 1 atm sans pertes|Ideal melting at 1 atm without losses",
                )}
              </p>
              <label>
                {mass} kg
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={mass}
                  onChange={(e) => M(+e.target.value)}
                />
              </label>
              <label>
                {watts} W
                <input
                  type="range"
                  min={50}
                  max={2000}
                  value={watts}
                  onChange={(e) => W(+e.target.value)}
                />
              </label>
              <label>
                {minutes} min
                <input
                  type="range"
                  min={1}
                  max={60}
                  value={minutes}
                  onChange={(e) => B(+e.target.value)}
                />
              </label>
              <progress
                value={Math.min(1, (watts * minutes * 60) / (334000 * mass))}
                max={1}
              />
              {Math.min(mass, (watts * minutes * 60) / 334000).toFixed(2)} kg /{" "}
              {mass} kg
            </details>
          )}
          {id === "phase" && (
            <div className="phaseLab">
              <label>
                {t} °C{" "}
                <input
                  aria-label="°C"
                  type="range"
                  min={-50}
                  max={90}
                  value={t}
                  onChange={(e) => T(+e.target.value)}
                />
              </label>
              <label>
                {p} Pa{" "}
                <input
                  aria-label="Pa"
                  type="range"
                  min={0}
                  max={101325}
                  value={p}
                  onChange={(e) => P(+e.target.value)}
                />
              </label>
              <svg viewBox="0 0 280 84">
                <path
                  fill="#165569"
                  d={
                    "M100 0H280V84" +
                    Array.from(
                      { length: 91 },
                      (_, i) =>
                        " L" +
                        (280 - i * 2) +
                        " " +
                        (84 - (84 * saturation(363.15 - i)) / 101325),
                    ).join("") +
                    " Z"
                  }
                />
                <path d="M100 0V84" stroke="#799cac" />
                <circle
                  fill="#ffce71"
                  cx={(t + 50) * 2}
                  cy={84 - (84 * p) / 101325}
                  r={5}
                />
              </svg>
              {tr(
                liquid(t, p)
                  ? "Liquide|Liquid"
                  : p < saturation(t + 273.15)
                    ? "Vapeur|Vapour"
                    : "Glace|Ice",
              )}{" "}
              · {tr("pression de vapeur|vapor pressure")}{" "}
              {Math.round(saturation(t + 273.15))} Pa
            </div>
          )}
          {id === "path" && (
            <p>
              {tr(
                "Dômes pour protéger la population, industrie pour financer le fret ou planète pour un projet sur plusieurs générations.|Domes protect people, industry funds freight, planetary work spans generations.",
              )}
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          {u.hint > 0 && (
            <p className="tip">
              {tr(hints[n])}
              {u.hint === 3 ? " → " + tr(label) : ""}
            </p>
          )}
          <div className="irisActions">
            {cmds.map((m, i) => (
              <button
                key={id + i}
                data-tutorial-id={id + i}
                disabled={id === "orbit" && gestures !== 7}
                className={
                  (i === 0 && id !== "quiz" ? "primary " : "") +
                  (u.hint >= 2 && !i ? "spot" : "")
                }
                onClick={() => doIt(i)}
              >
                {tr(m)}
              </button>
            ))}
          </div>
          <div className="irisFoot">
            <button onClick={() => act(() => (u.hint = (u.hint + 1) % 4))}>
              💡 {u.hint}/3
            </button>
            <button
              onClick={() => {
                act(() => rewind(g));
                E("");
              }}
            >
              ↶ {tr("Rejouer|Retry")}
            </button>
            <button onClick={() => R(!review)}>•••</button>
          </div>
          {review && (
            <>
              <button onClick={() => doIt(-1)}>
                {tr(
                  "Confier la fin du chapitre à IRIS|Let IRIS finish chapter",
                )}
              </button>
              <button onClick={() => open(6)}>{tr("Sauvegardes|Saves")}</button>
              {steps
                .slice(0, u.step)
                .reverse()
                .map((x) => (
                  <p key={x[1]}>{tr(x[2])}</p>
                ))}
            </>
          )}
        </>
      ) : (
        <>
          <p>
            {tr(u.path)} · {10 - u.skipped.length}/10{" "}
            {tr("chapitres pilotés|chapters flown")} · {a.produced / 1000} kg O₂
            · {a.trade} ₡
          </p>
          <p>
            {tr("Revenus / dépenses par heure|Income / costs per hour")} ·{" "}
            {b.fund + b.tax} / {b.due} ₡
          </p>
          <p>
            {tr(
              "La colonie, ses stocks et les seuils sont conservés. Les avances guidées cessent. Économie facile, science simplifiée.|Keep the colony, supplies and rules. Guided skips end. Easy economy, simplified science.",
            )}
          </p>
          <button
            className="primary"
            data-tutorial-id="finish"
            onClick={() =>
              act(() => {
                delete g.iris;
                g.paused = false;
                g.wall = Date.now();
              })
            }
          >
            {tr("Continuer en partie libre|Continue in free play")}
          </button>
          <button onClick={() => start(begin())}>{tr("Rejouer|Replay")}</button>
          <button onClick={() => open(13)}>
            {tr("Laboratoire|Laboratory")}
          </button>
        </>
      )}
    </div>
  );
}
import { plantName } from "../buildings";
import { demand } from "../population";
export function Advisor({
  g,
  city,
  tr,
  inspect,
  expert,
}: {
  g: Pilot;
  city: number;
  tr: Props["tr"];
  inspect: (i: number) => void;
  expert: boolean;
}) {
  const l = g.ind!.stores[city],
    room = g.sky!.rooms[city];
  const problem = g.sites.findIndex(
    (s) =>
      s.city === city && s.on && !["OK", "—", "OFF", "…"].includes(s.status),
  );
  const issue = g.sites[problem],
    code = issue?.status || "";
  const solution =
    code === "kW"
      ? "Coupez un atelier ou ajoutez de la puissance.|Shed load or add generation."
      : code.startsWith("Max")
        ? "Vendez ou transférez le coproduit, ou augmentez le stockage.|Sell or move the byproduct, or increase storage."
        : code.includes("≋")
          ? "Vérifiez la nuit et la submersion. Essayez une digue ou la fission.|Check night and flooding. Try a levee or fission."
          : "Vérifiez les intrants et les réglages de sortie.|Check inputs and routing.";
  const water = demand(room?.crew || 0, 0),
    hours = water
      ? Math.floor(
          (l.stock.water + room.clean + room.drinking) / (1000 * water),
        )
      : null;
  return (
    <details className="advisor">
      <summary>
        ◉ IRIS · {issue ? tr(plantName(issue.id)) : tr("Autonomie|Endurance")}
      </summary>
      <p>
        {tr(
          "Eau sans production ni recyclage|Water without production or recycling",
        )}{" "}
        · {hours === null ? "—" : hours + " h"}
      </p>
      {issue && (
        <>
          <p>
            {code} · {tr(solution)}
          </p>
          <button onClick={() => inspect(problem)}>
            {tr("Inspecter|Inspect")} →
          </button>
        </>
      )}
      {expert && (
        <p>
          {l.power} kW · {l.stock.water} g H₂O ·{" "}
          {indoor(room).partial.o2.toFixed(2)} Pa O₂ ·{" "}
          {exterior(g.sky!).mass.toString()} g Ω
        </p>
      )}
    </details>
  );
}
