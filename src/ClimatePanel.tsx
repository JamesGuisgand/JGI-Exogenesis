import { downhill, heights } from "./drainage";
import React, { useState, useEffect, useRef } from "react";
import { type Game } from "./data";
import { mean, level, seed, region } from "./climate";
import { forecast } from "./forecast";
import ForecastWorker from "./projection.worker?worker&inline";
import { discharge, titles } from "./missions";
export const steps = [
  "",
  "Construisez une digue dans chaque ville avant 36 h. Restez sous 295 K.",
  "Construisez un dôme thermique et maintenez 200 kg d’eau sous pression pendant 24 h.",
  "Activez immédiatement le réacteur dans Colonies. Maintenez le support 336 h.",
  "Comparez les stratégies, validez l’étude et maintenez le lac sous dôme pendant 120 h.",
];
const fmt = (x: number) =>
  Math.abs(x) > 1e6 ? x.toExponential(3) : x.toFixed(2);
export function ClimatePanel({
  g,
  act,
  city,
}: {
  g: Game;
  act: (fn: () => void) => void;
  city: number;
}) {
  const c = g.climate!,
    p = c.project,
    r = c.regions[c.focus],
    advanced = g.ind!.mode !== 2;
  const [days, D] = useState(1),
    [target, T] = useState(p.target || 100),
    [results, R] = useState<ReturnType<typeof forecast>[]>([]),
    [busy, B] = useState(false),
    [view, V] = useState(-1);
  const worker = useRef<Worker | null>(null);
  useEffect(() => () => worker.current?.terminate(), []);
  const start = () => {
    const game = structuredClone(g);
    const done = (x: typeof results) => {
      R(x);
      B(false);
      worker.current?.terminate();
    };
    const fallback = () =>
      done(
        (advanced ? [0, 1, -1] : [0]).map((s) =>
          forecast(game, days, s, target),
        ),
      );
    B(true);
    V(-1);
    try {
      const w = (worker.current = new ForecastWorker());
      w.onmessage = (e) => done(e.data);
      w.onerror = fallback;
      w.postMessage({ game, days, target });
    } catch {
      fallback();
    }
  };
  const regions =
    view === -2 ? seed(g.w - 4).regions : results[view]?.regions || c.regions;
  return (
    <div className="climate">
      <h3>CLIMATE GENESIS　/　{fmt(mean(g))} K</h3>
      {c.scenario > 0 && (
        <article>
          <b>{titles[c.scenario]}</b>
          <p>
            {steps[c.scenario]} · {c.stable} h stables
          </p>
        </article>
      )}
      <div className="chart4">
        {regions.map((x) => (
          <button
            key={x.id}
            aria-label={"R" + x.id}
            style={{
              background:
                "hsl(" +
                Math.max(0, Math.min(240, (315 - x.temp) * 2)) +
                ",64%,42%)",
              outline: x.id === c.focus ? "2px solid white" : "",
            }}
            onClick={() => act(() => (c.focus = x.id))}
          >
            {Math.round(x.temp)}
          </button>
        ))}
      </div>
      <p>
        Température en K · nord en haut ·{" "}
        {r.alt === heights[g.w - 4][r.id]
          ? ["MOLA", "LOLA", "ETOPO"][g.w - 4]
          : "relief V0.4"}{" "}
        · 24 h par bilan
      </p>
      <button onClick={() => V(-2)}>Initial</button>{" "}
      <button onClick={() => V(-1)}>Actuel</button>{" "}
      {results.map((x, i) => (
        <button onClick={() => V(i)} key={i}>
          {["Témoin", "Miroir", "Écran"][i]}
        </button>
      ))}
      <p>
        Carte ·{" "}
        {view === -2
          ? "initiale"
          : view === -1
            ? "actuelle"
            : "projection " + (view + 1)}
        　/　Détails actuels
      </p>
      <article>
        <h3>
          R{r.id} · {Math.round((r.lat * 180) / Math.PI)}° N ·{" "}
          {Math.round((r.lon * 180) / Math.PI)}° E
        </h3>
        <button onClick={() => act(() => (c.focus = region(g, city).id))}>
          {g.cities[city].name} ↗
        </button>
        <p>
          {fmt(r.temp)} K · {fmt(r.temp - 273.15)} °C · sol {r.alt} m ·{" "}
          {fmt(r.area / 1e6)} km²
        </p>
        <p>
          {c.history.length === 0
            ? "Bilan solaire disponible après 24 h. "
            : ""}{" "}
          Drainage → R{downhill(c.regions, r, level)} · Soleil {fmt(r.sun)} W/m²
          · α {fmt(r.alpha)} · bilan {fmt(r.flux)} W/m² · chaleur latente{" "}
          {fmt(r.latent / 1e6)} MJ/m²
        </p>
        <p>
          {r.sea ? "Mer" : "Bassin"} {fmt(level(r))} m · humidité{" "}
          {fmt(100 * r.humidity)} %
        </p>
        <p>
          Eau {fmt(Number(r.water) / 1000)} kg · glace{" "}
          {fmt(Number(r.ice) / 1000)} kg · banquise{" "}
          {fmt(Number(r.float) / 1000)} kg · nappe{" "}
          {fmt(Number(r.ground) / 1000)} kg
        </p>
        <p>
          Réseau {g.cities[city].name} · {fmt(g.sky!.rooms[city]?.temp || 0)} K
          · lac sous dôme {(c.pond[city] || 0) / 1000} kg
          <br />
          <button
            disabled={busy || g.ind!.stores[city].stock.water < 100000}
            onClick={() =>
              act(() => {
                discharge(g, city, 100000);
                c.focus = region(g, city).id;
              })
            }
          >
            Déverser 100 kg du stock en R{region(g, city).id}
          </button>
        </p>
      </article>
      <article>
        <h3>Laboratoire prédictif</h3>
        <label>
          Horizon{" "}
          <select
            disabled={busy}
            value={days}
            onChange={(e) => {
              D(+e.target.value);
              R([]);
              V(-1);
            }}
          >
            {[1, 30, 365, 3650, 36500, 365000, 3650000].map((d) => (
              <option key={d} value={d}>
                {d < 365 ? d + " j" : d / 365 + " ans"}
              </option>
            ))}
          </select>
        </label>
        {advanced && (
          <label>
            {" "}
            Surface km²{" "}
            <input
              disabled={busy}
              type="number"
              min={1}
              max={100000}
              value={target}
              onChange={(e) => {
                T(Math.min(100000, Math.max(1, Math.floor(+e.target.value))));
                R([]);
                V(-1);
              }}
            />
          </label>
        )}
        <p>
          {days > 365
            ? "Extrapolation hors domaine · 10 dernières années depuis l’état actuel, période antérieure omise, infrastructures fixes, sans économie."
            : "Copie isolée avec règles de pause. Le témoin conserve le projet existant."}
        </p>
        <button className="primary predict" onClick={start} disabled={busy}>
          {busy ? "Calcul…" : "Comparer"}
        </button>
        {results.map((x, i) => (
          <p key={i}>
            <b>{["Témoin", "Miroir", "Écran"][i]}</b> · {x.local.toFixed(7)} K
            région · {fmt(x.avg)} K globe · {fmt(x.pa)} Pa · niveau{" "}
            {fmt(x.water)} m{" "}
            {days <= 365 &&
              " · " +
                fmt(x.budget) +
                " ₡ · " +
                x.energy +
                " kWh · " +
                fmt(x.hours) +
                " h"}
          </p>
        ))}
        {results.length > 0 && c.scenario === 4 && (
          <button onClick={() => act(() => (c.study = true))}>
            Valider l’étude
          </button>
        )}
      </article>
      {advanced ? (
        <article>
          <h3>Orbite · hypothèse 2400</h3>
          <p>
            1 km²/h à 400 ₡/km² + 1 ₡/km²/h. Contrat logistique inclus. Film de
            10 t/km², efficacité 75 %. Projet neuf en R{c.focus} · {target * 10}{" "}
            t · {fmt(target * r.sun * 0.75)} MW incidents utiles ·{" "}
            {target * 400} ₡.
          </p>
          {p.target === 0 ? (
            [1, -1].map((s) => (
              <button
                key={s}
                onClick={() =>
                  act(() =>
                    Object.assign(p, {
                      sign: s,
                      target,
                      region: c.focus,
                      on: true,
                    }),
                  )
                }
              >
                {s === 1 ? "Miroir" : "Occulteur"}
              </button>
            ))
          ) : (
            <>
              <p>
                {p.sign === 1 ? "Miroir" : "Écran"} R{p.region} · {p.built}/
                {p.target} km²
              </p>
              <button onClick={() => act(() => (p.on = !p.on))}>
                {p.on ? "Suspendre" : "Reprendre"}
              </button>
              <button
                onClick={() =>
                  act(() => {
                    p.target = target;
                    p.built = Math.min(p.built, target);
                  })
                }
              >
                Redimensionner
              </button>
              <button
                onClick={() =>
                  act(() =>
                    Object.assign(p, { built: 0, target: 0, on: false }),
                  )
                }
              >
                Démanteler
              </button>
            </>
          )}
        </article>
      ) : (
        <p>Profil démontré · mégastructures orbitales exclues.</p>
      )}
      {[
        [
          "Albédo et rayonnement",
          "La glace renvoie davantage de lumière.",
          "Flux absorbé S(1−α). Inertie CΔT = flux net × durée. NASA CERES.",
        ],
        [
          "Serre et pression partielle",
          "Les gaz modifient les pertes infrarouges.",
          "Pi = xi P. Flux sortant σT⁴/(1+τ), opacité ajustée, sans spectres. GIEC AR6, ch. 7.",
        ],
        [
          "Point triple et sublimation",
          "Sous 612 Pa, le réchauffement ne garantit aucun lac.",
          "Énergie LΔm. Fusion 334 kJ/kg. Saturation sur glace selon Murphy et Koop (2005).",
        ],
        [
          "Paraterraformation",
          "Un dôme protège un volume limité. Un isolant seul ne fournit ni air ni eau.",
          "PV = nRT. Le lac clos est un stock dédié. Le chauffage du jeu est forfaitaire.",
        ],
        [
          "Géo-ingénierie",
          "Les miroirs redistribuent le flux solaire.",
          "ΔF = ±0,75 S A/aire. Contrat fictif, pointage et orbite non résolus.",
        ],
      ].map(([t, s, m]) => (
        <details key={t}>
          <summary>{t}</summary>
          <p>{s}</p>
          <details>
            <summary>Modèle et limites</summary>
            <p>{m}</p>
          </details>
        </details>
      ))}
    </div>
  );
}
