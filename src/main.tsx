import {Biosphere} from "./Biosphere"
import { Home, Iris, Advisor } from "./tutorial/Iris";
import type { Pilot } from "./tutorial/engine";
import { ClimatePanel, steps } from "./ClimatePanel";
import { mission, titles } from "./missions";
import { mean, level } from "./climate";
import { pumps } from "./life";
import { Atlas, Routing } from "./Atlas";
import { airOffset } from "./data";
import { exterior, indoor } from "./atmosphere";
import AdvanceWorker from "./advance.worker?worker&inline";
import { Industry } from "./Industry";
import { Factory } from "lucide-react";
import { keys, plantName } from "./buildings";
import {
  modes,
  allowed,
  recipes,
  ids,
  maturity,
  sources,
  costClass,
  validity,
} from "./chemistry";
import { draw, fixed } from "./factory";
import { recover, encode } from "./save";
import { warehouse } from "./ledger";
import { Lab } from "./Lab";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Orbit,
  Wallet,
  Users,
  Zap,
  Droplets,
  Pause,
  Play,
  Timer,
  Settings,
  Globe2,
  Building2,
  Hammer,
  FlaskConical,
  ChartNoAxesCombined,
  BookOpen,
  FolderOpen,
  ChevronRight,
  Plus,
  Check,
  Sun,
  House,
  Waves,
  Wind,
  Pickaxe,
  Leaf,
  Mountain,
  Recycle,
  Battery,
  Target,
  Activity,
  X,
  Thermometer,
  Gauge,
  ArrowUpRight,
  Clock3,
  Power,
  Info,
  Radio,
} from "lucide-react";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./ui.css";
import Globe from "./Globe";
import {
  worlds,
  initial,
  profiles,
  start,
  metrics,
  H,
  type Game,
} from "./data";
import { sync, jump, order, values, goals, settle } from "./engine";
import { tech } from "./tech";
import { buildings as b } from "./buildings";
import { flux, pay } from "./economy";
import { restore, read, write } from "./save";
import { log } from "./events";
import { celsiusToK } from "./science";
const nav = [
  "Planète|Planet",
  "Colonies",
  "Construction|Build",
  "Recherche|Research",
  "Économie|Economy",
  "Temps|Time",
  "Archives|Saves",
  "Encyclopédie|Encyclopedia",
  "Réglages|Settings",
  "Installation",
  "Rapport|Report",
  "Statistiques|Statistics",
  "Atmosphère|Atmosphere",
  "Climat|Climate",
  "Biosphère|Biosphere",
];
const icons = [
  Globe2,
  Building2,
  Hammer,
  FlaskConical,
  ChartNoAxesCombined,
  Timer,
  FolderOpen,
  BookOpen,
  Settings,
];
const pics = [
  Sun,
  House,
  Waves,
  Wind,
  Pickaxe,
  Leaf,
  Mountain,
  Recycle,
  Battery,
];
const key = (i: number) => "jgi.exo." + i;
let slot = Number(localStorage.getItem("exo.slot") || 0);
let warning = "";
let g: Pilot;
try {
  g = recover(key(slot)) ?? initial(4);
} catch {
  slot = nextSlot();
  g = initial(4);
  warning =
    "Original illisible conservé · nouvelle partie|Unreadable original preserved · new game";
}
let report: number[] = [],
  gap = 0;
function catchUp() {
  const a = values(g),
    t = g.t,
    was = g.paused,
    now = Date.now();
  gap = now - g.wall;
  sync(g, now);
  report = [g.t - t, ...values(g).map((x, i) => x - a[i])];
  return (gap > 60000 && !was) || (!!g.reason && !was);
}
const bigGap = () => !g.paused && (Date.now() - g.wall) * g.speed > 720 * H;
let working = false;
const first = !bigGap() && catchUp();
const fmt = (x: number) =>
  x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
const signed = (x: number) => (x > 0 ? "+" : "") + fmt(x);
const stamp = (x: number) =>
  new Date(x).toISOString().slice(0, 16).replace("T", " ");
const clock = (s: number) => stamp(start(g.w) + s);
function App() {
  const [detail, Detail] = useState(
      Number(localStorage.getItem("exo.detail") ?? 1),
    ),
    [advisor, ShowAdvisor] = useState(
      localStorage.getItem("exo.tips") !== "off",
    );
  const [home, HomeSet] = useState(localStorage.getItem("exo.slot") === null),
    [gestures, G] = useState(0);
  const props = {
    g,
    tr: (s: string) => tr(s),
    act,
    language: () => {
      localStorage.setItem("exo.lang", en ? "fr" : "en");
      lang(!en);
    },
    open: (i: number) => {
      HomeSet(false);
      open(i);
    },
    start: (next: Pilot) => {
      G(0);
      HomeSet(false);
      switchTo(nextSlot(), next);
    },
  };

  const [, render] = useState(0),
    [en, lang] = useState(localStorage.getItem("exo.lang") === "en"),
    [tab, T] = useState(first ? 10 : 0),
    [city, C] = useState(0),
    [index, I] = useState(0),
    [mode, Mode] = useState(1),
    [world, W] = useState(4),
    [diff, D] = useState(0),
    [metric, K] = useState(2),
    [low, Q] = useState(false),
    [kelvin, U] = useState(false),
    [err, E] = useState(warning),
    [preview, P] = useState(""),
    [stat, S] = useState(0);
  const tr = (s: string) => s.split("|")[+en] ?? s.split("|")[0];
  function background(ms = 0) {
    if (working) return;
    const before = values(g),
      t = g.t,
      now = Date.now(),
      elapsed = now - g.wall;
    const finish = (state: Game) => {
      g = state;
      working = false;
      if (ms)
        P(
          "+" +
            fmt((g.t - t) / H) +
            " h · " +
            tr(g.reason || "Avance terminée|Advance complete"),
        );
      else {
        gap = elapsed;
        report = [g.t - t, ...values(g).map((v, i) => v - before[i])];
        open(10);
      }
      save();
      paint();
    };
    working = true;
    paint();
    const fallback = () => {
      if (ms) jump(g, ms);
      else sync(g, now);
      finish(g);
    };
    try {
      const worker = new AdvanceWorker();
      worker.onmessage = (e) => {
        worker.terminate();
        finish(e.data);
      };
      worker.onerror = (e) => {
        e.preventDefault();
        worker.terminate();
        fallback();
      };
      worker.postMessage({ game: g, ms, now });
    } catch {
      fallback();
    }
  }
  function save() {
    try {
      write(key(slot), g);
      localStorage.setItem("exo.slot", String(slot));
    } catch {
      E(
        "Stockage indisponible. Exportez votre partie.|Storage unavailable. Export your save.",
      );
    }
  }
  function paint() {
    render((i) => i + 1);
  }
  const [airPage, AirPage] = useState(0);
  function atmosphere(p = 0) {
    AirPage(p);
    open(12);
  }
  function open(i: number) {
    P("");
    T(i);
    paint();
  }
  function act(action: () => void) {
    if (working) return;
    const wasPlaying = !g.paused;
    sync(g, Date.now());
    if (wasPlaying && g.paused) {
      save();
      paint();
      return;
    }
    action();
    settle(g);
    save();
    paint();
  }
  useEffect(() => {
    save();
    if (bigGap()) background();
    const tick = () => {
      if (working) return;
      if (bigGap() && !document.hidden) return background();
      if (!document.hidden) {
        const p = g.paused;
        if (!p && Date.now() - g.wall > 60000) {
          if (catchUp()) open(10);
        } else sync(g, Date.now());
        if (!p && g.paused) save();
        paint();
      }
    };
    const interval = setInterval(tick, 1000),
      autosave = setInterval(() => {
        if (!document.hidden) save();
      }, 10000);
    function hide() {
      if (working) return;
      sync(g, Date.now());
      save();
    }
    function change() {
      if (working) return;
      if (!document.hidden && bigGap()) return background();
      if (document.hidden) hide();
      else {
        if (catchUp()) open(10);
        save();
        paint();
      }
    }
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", change);
    return () => {
      clearInterval(interval);
      clearInterval(autosave);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", change);
    };
  }, []);
  const f = flux(g),
    v = values(g),
    w = worlds[g.w],
    c = g.cities[city],
    s = g.sites[index];
  const names = g.ind
    ? ["Population", "O₂ produit|O₂ made", "Ventes|Sales", "Colonies"]
    : [
        "Population",
        "Pression intérieure|Indoor pressure",
        "Écosystème|Ecosystem",
        "Colonies",
      ];
  const items = g.sites
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.city === city);
  function entry(a: (typeof items)[number]) {
    const Icon = pics[a.id] ?? Factory;
    return (
      <button
        key={a.i}
        className="entry"
        onClick={() => {
          I(a.i);
          open(9);
        }}
      >
        <em>
          <Icon />
        </em>
        <div>
          {tr(g.ind ? plantName(a.id) : b[a.id][0])}
          <small>
            {tr("Niv.|Lv.")} {a.level}
            {" · "}
            <span className={a.on ? "good" : "bad"}>
              {a.on
                ? g.ind
                  ? a.status
                  : tr("En service|Online")
                : tr("Arrêt|Off")}
            </span>
          </small>
        </div>
        <ChevronRight />
      </button>
    );
  }
  function switchTo(i: number, next: Game) {
    if (i === slot) {
      open(0);
      return;
    }
    save();
    slot = i;
    g = next;
    S(0);
    K(2);
    C(0);
    I(0);
    open(catchUp() ? 10 : 0);
    save();
  }
  function build(id: number, u = -1) {
    const r = id < 0,
      i = r ? ~id : id,
      q = order(g, id, city, u, false),
      name = r ? tech[i][0] : g.ind ? plantName(i) : b[i][0];
    const machine = Object.values(recipes).find(
      (x) => x.machine === keys[i] && allowed(x, g.ind?.mode ?? 1),
    );
    return (
      <article key={id}>
        <b>{tr(name)}</b>
        <p>
          {tr(
            r
              ? tech[i][2]
              : g.ind && i === 1
                ? "Volume sous pression · voir Atmosphère pour les fuites et la ventilation.|Pressurised volume · see Atmosphere for leaks and ventilation."
                : g.ind && i === 3
                  ? "1 kg O₂ + 3 kg N₂ → habitat · PV = nRT"
                  : g.ind && machine
                    ? machine.notes
                    : b[i][8],
          )}
        </p>
        {g.ind && !r && (
          <small>
            {signed(machine ? -machine.kw : b[i][3])} kW · −
            {fixed({ id: i, level: 1 }, g.d)} ₡/h · {b[i][6]}{" "}
            {tr("places|beds")}
            {(pumps[keys[i]] ||
              keys[i] === "catcher" ||
              keys[i] === "scrubber") && (
              <p className="amber">
                {tr(
                  "Projection 2400 · transfert idéal, débit maximal par niveau. Échelle industrielle extraterrestre hypothétique.|2400 projection · ideal transfer, maximum rate per level. Off-world industrial scale is hypothetical.",
                )}
              </p>
            )}
          </small>
        )}
        {g.ind && r && (
          <details>
            <summary>{tr("Fiche scientifique|Research notes")}</summary>
            <p>
              {tr(validity[[0, 0, 1, 1, 0][i]])} · 2026{" "}
              {tr(maturity[[4, 4, 2, 1, 4][i]])} → 2400 {tr(maturity[5])} ·{" "}
              {tr(costClass[[1, 2, 2, 3, 1][i]])}
            </p>
            <small>
              {tr(
                "Le programme débloque des installations. Énergie facturée en production. Coût de recherche fictif.|Research unlocks facilities. Power is billed during operation. Assumed research cost.",
              )}
            </small>
            <a
              target="_blank"
              href={sources[["isru", "mineral", "aero", "lunar", "solar"][i]]}
            >
              Source ↗
            </a>
          </details>
        )}
        {!g.ind && !r && (
          <small>
            {signed(b[i][3])} kW　{signed(b[i][4])} kg/h　{signed(b[i][5])}{" "}
            ₡/h　{b[i][6]} {tr("places|beds")}
            {(pumps[keys[i]] ||
              keys[i] === "catcher" ||
              keys[i] === "scrubber") && (
              <p className="amber">
                {tr(
                  "Projection 2400 · transfert idéal, débit maximal par niveau. Échelle industrielle extraterrestre hypothétique.|2400 projection · ideal transfer, maximum rate per level. Off-world industrial scale is hypothetical.",
                )}
              </p>
            )}
          </small>
        )}
        <div className="row">
          <strong>
            {fmt(q.cost)} ₡ · {q.hours} h
          </strong>
          <button
            disabled={!!q.error}
            onClick={() => {
              const copy = structuredClone(g);
              order(copy, id, city, u);
              copy.rules = [];
              copy.until = 0;
              jump(copy, 24 * H);
              P(
                tr(name) +
                  " · +24 h → " +
                  fmt(copy.money / H) +
                  " ₡ · " +
                  flux(copy).power +
                  " kW · " +
                  fmt(copy.water / H) +
                  " kg",
              );
            }}
          >
            {tr("Prévoir|Forecast")}
          </button>
          <button
            className="primary"
            disabled={!!q.error}
            onClick={() =>
              act(() => {
                order(g, id, city, u);
                P("");
              })
            }
          >
            {r && g.tech.includes(i)
              ? "✓"
              : q.error
                ? tr(q.error)
                : tr(
                    r
                      ? "Étudier|Study"
                      : u >= 0
                        ? "Améliorer|Upgrade"
                        : "Construire|Build",
                  )}
          </button>
        </div>
        {preview.startsWith(tr(name) + " ·") && (
          <p className="good">{preview}</p>
        )}
      </article>
    );
  }
  function options(all = true) {
    return metrics.map(
      (m, i) =>
        (g.ind
          ? all || i >= airOffset || i < 5 || (i >= 14 && i < 14 + ids.length)
          : i < 11 && (all || i < 5)) && (
          <option key={i} value={i}>
            {tr(m)}
          </option>
        ),
    );
  }
  function fast(ms: number) {
    if (!Number.isFinite(ms) || ms <= 0 || ms > 366 * 24 * H)
      return E(
        "Choisir une échéance dans les 366 prochains jours.|Choose a date within the next 366 days.",
      );
    act(() => {
      const t = g.t;
      if (ms >= 720 * H) return background(ms);
      jump(g, ms);
      P(
        "+" +
          fmt((g.t - t) / H) +
          " h · " +
          (g.reason ? tr(g.reason) : tr("Avance terminée|Advance complete")),
      );
    });
  }
  const hist = g.history.map((row) => row[stat + 1]).concat(v[stat]),
    min = Math.min(...hist),
    max = Math.max(...hist);
  const desc = [
    "Dotation + taxes + ventes − entretien|Grant + tax + sales − maintenance",
    "Production − habitants − industrie|Production − residents − industry",
    "Mélange importé · plafond 100 kPa|Imported mix · limit 100 kPa",
    "Serres − poussières minières|Greenhouses − mine dust",
    "Migration horaire selon les places, l’eau et le courant|Hourly migration based on capacity, water and power",
    "Production − consommation − incidents|Generation − demand − incidents",
    "",
    "",
    "",
    "21 % de la pression intérieure|21% of indoor pressure",
    "Indice thermique local fictif|Fictional local thermal index",
  ];
  const time = clock(g.t);
  const nOxygen = (g: Game) => fmt(g.ind!.stores[city].stock.o2 / 1000);
  return (
    <>
      {home && <Home {...props} />}
      {g.iris && tab === 0 && !home && (
        <Iris key={slot} gestures={gestures} {...props} />
      )}
      {working && (
        <div className="shade" style={{ zIndex: 100 }}>
          <article role="status">{tr("Calcul en cours…|Simulating…")}</article>
        </div>
      )}
      <header>
        <button className="brand" onClick={() => HomeSet(true)}>
          <Orbit />
          <div>
            EXOGENESIS
            <small>JGI / FIRST CONTACT</small>
          </div>
        </button>
        <section>
          {[Wallet, Users, Zap, Droplets].map((Icon, i) => (
            <button
              key={i}
              onClick={() => {
                S([0, 4, 5, 1][i]);
                open(11);
              }}
            >
              <Icon />
              <div>
                <small>
                  {tr(
                    [
                      "Crédits|Credits",
                      "Population",
                      "Énergie|Energy",
                      "Eau|Water",
                    ][i],
                  )}
                </small>
                {
                  [
                    fmt(Math.floor(v[0])) + " ₡",
                    g.pop,
                    signed(f.power) + " kW",
                    fmt(Math.floor(v[1])) + " kg",
                  ][i]
                }
              </div>
            </button>
          ))}
        </section>
        <div className="row ticker">
          <button onClick={() => open(5)}>
            <Clock3 />
            {time.slice(8, 10)}/{time.slice(5, 7)}/{time.slice(0, 4)}
            {" · "}
            {time.slice(11)}
            <strong>×{g.speed}</strong>
          </button>
          <button
            className="primary"
            title={tr("Pause / Reprise|Pause / Resume")}
            onClick={() =>
              act(() => {
                g.paused = !g.paused;
                g.reason = "";
                g.wall = Date.now();
              })
            }
          >
            {g.paused ? <Play /> : <Pause />}
          </button>
          <button aria-label="Settings" onClick={() => open(8)}>
            <Settings />
          </button>
        </div>
      </header>
      <main>
        <Globe
          gesture={(bit) => {
            if (g.iris?.step === 0) G((prev) => prev | bit);
          }}
          key={slot}
          inspect={(i) => {
            act(() => (g.climate!.focus = i));
            open(13);
          }}
          g={g}
          city={city}
          low={low}
          tr={tr}
          select={(i) => {
            C(i);
            if (g.iris?.step === 0) {
              G((prev) => prev | 4);
              return;
            }
            open(1);
          }}
        />
        <aside className="left">
          <button className="eyebrow" onClick={() => open(6)}>
            <Radio />
            {tr("Système solaire|Solar system")}　/　0
            {[4, 3, 3, 3, 4, 3, 3][g.w] || 1}
          </button>
          <h1>{tr(w.name)}</h1>
          <div className="subtitle">
            {tr(w.mission)}　·　{tr(profiles[g.d].name)}
          </div>
          <div className="panel">
            <h3>
              <Activity />
              {tr("Environnement|Environment")}
            </h3>
            {g.ind && <button className="wide cropChoice" data-bio="open" onClick={()=>open(14)}><Leaf/>{tr("Biosphère|Biosphere")}</button>}
            {g.climate && (
              <button className="wide weatherOpen" onClick={() => open(13)}>
                ◈　{tr("Climat|Climate")} · {mean(g).toFixed(1)} K
              </button>
            )}
            {g.sky && (
              <button className="wide airOpen" onClick={() => atmosphere()}>
                <Wind />
                {tr("Atmosphère|Atmosphere")} ·{" "}
                {g.w === 5
                  ? tr("Exosphère|Exosphere")
                  : fmt(exterior(g.sky).p) + " Pa"}
              </button>
            )}
            {[Thermometer, Gauge, Wind, Leaf]
              .slice(0, detail === 0 ? 3 : 4)
              .map((Icon, i) => (
                <button
                  className="line"
                  key={i}
                  onClick={() => {
                    if (g.sky && (i === 1 || i === 2)) return atmosphere(1);
                    S([10, 2, 9, 3][i]);
                    open(11);
                  }}
                >
                  <Icon />
                  {tr(
                    [
                      "Température|Temperature",
                      "Pression habitat|Habitat pressure",
                      "O₂ habitat",
                      "Écosystème|Ecosystem",
                    ][i],
                  )}
                  <b>
                    {
                      [
                        fmt(kelvin ? celsiusToK(v[10]) : v[10]) +
                          (kelvin ? " K" : " °C"),
                        fmt(
                          (g.sky ? indoor(g.sky.rooms[city]).p : v[2]) / 1000,
                        ) + " kPa",
                        fmt(
                          (g.sky
                            ? indoor(g.sky.rooms[city]).partial.o2
                            : v[9]) / 1000,
                        ) + " kPa",
                        fmt(v[3]) + " %",
                      ][i]
                    }
                  </b>
                </button>
              ))}
            {advisor && g.sky && !g.iris && (
              <Advisor
                g={g}
                city={city}
                tr={tr}
                expert={detail === 2}
                inspect={(i) => {
                  I(i);
                  open(9);
                }}
              />
            )}
          </div>
          <div className="panel">
            <h3>
              <Target />
              {g.won ? tr("Victoire !|Victory!") : tr("Objectifs|Objectives")}
              <span>{goals(g).filter(([a, b]) => a >= b).length} / 4</span>
            </h3>
            {goals(g).map(([a, b], i) => (
              <div key={i} className="goal">
                {g.climate?.scenario
                  ? [
                      "Durée (h)",
                      g.climate.scenario === 1
                        ? "Digues"
                        : g.climate.scenario === 3
                          ? "O₂ kg"
                          : "Lac kg",
                      g.climate.scenario === 4 ? "Étude" : "Budget",
                      "Stabilité (h)",
                    ][i]
                  : tr(names[i])}
                <span>
                  {a >= b ? "✓ " : ""}
                  {fmt(Math.floor(a))} / {fmt(b)}
                  {g.climate?.scenario
                    ? ""
                    : i === 1
                      ? g.ind
                        ? " kg"
                        : " Pa"
                      : i === 2
                        ? g.ind
                          ? " ₡"
                          : " %"
                        : ""}
                </span>
                <progress max={b} value={a} />
              </div>
            ))}
          </div>
        </aside>
        <aside className="right">
          <div className="panel">
            <h3>
              <Building2 />
              {tr("Colonie active|Active colony")}
              <button onClick={() => open(1)}>
                <ArrowUpRight />
              </button>
            </h3>
            <button className={"base " + w.id} onClick={() => open(1)}>
              <b>{c.name}</b>
              <small>{items.length} installations</small>
              <span className="dome" />
            </button>
            {(g.ind
              ? items.filter((a) => a.recipe).slice(0, 3)
              : items.slice(0, 4)
            ).map(entry)}
            {g.ind && (
              <button className="wide industryOpen" onClick={() => open(4)}>
                <Factory />
                {tr("Industrie|Industry")} ·{" "}
                {g.ind.blocked ? g.ind.blocked + " ⚠" : nOxygen(g) + " kg O₂"}
              </button>
            )}
            <button className="primary wide" onClick={() => open(2)}>
              <Plus />
              {tr("Construire|Build")}
            </button>
          </div>
          <div className="panel">
            <h3>
              <FlaskConical />
              {tr("Recherche|Research")}
              <span>
                {g.tech.length} / {tech.length}
              </span>
            </h3>
            <button className="wide" onClick={() => open(3)}>
              {tr(
                g.jobs.some((j) => j.id < 0)
                  ? "Suivre les travaux|Track progress"
                  : "Arbre technologique|Technology tree",
              )}
              <ChevronRight />
            </button>
          </div>
        </aside>
      </main>
      <div className="notice">
        {[
          err,
          tab === 0 ? g.reason : "",
          tab === 0 && g.paused ? "En pause|Paused" : "",
          tab === 0 && g.won ? "Victoire !|Victory!" : "",
          tab === 0 && g.event ? "Incident · −50 kW" : "",
          tab === 0 && f.power < 0 ? "Déficit électrique|Power shortage" : "",
          tab === 0 && !g.water ? "Eau épuisée|No water" : "",
        ]
          .filter(Boolean)
          .map((m, i) => (
            <button
              key={i}
              onClick={() => {
                E("");
                open(5);
              }}
            >
              {tr(m)}
            </button>
          ))}
      </div>
      <nav>
        {icons.slice(0, 8).map((Icon, i) => (
          <button
            className={tab === i ? "active" : ""}
            key={i}
            onClick={() => open(i)}
          >
            {g.ind && i === 4 ? <Factory /> : <Icon />}
            {tr(g.ind && i === 4 ? "Industrie|Industry" : nav[i])}
          </button>
        ))}
      </nav>
      {tab > 0 && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open(0);
          }}
        >
          <div
            role="dialog"
            className={
              "modal " + ((tab === 4 || tab === 12) && g.ind ? "works" : "")
            }
            key={tab}
          >
            <div className="title">
              <h2>
                {tr(tab === 4 && g.ind ? "Industrie|Industry" : nav[tab])}
              </h2>
              <button aria-label="Close" onClick={() => open(0)}>
                <X />
              </button>
            </div>
            {tab===14 && g.ind && <Biosphere g={g} tr={tr} act={act} open={open}/>}
            {tab === 13 && g.climate && (
              <ClimatePanel tr={tr} g={g} act={act} city={city} />
            )}
            {tab === 12 && g.sky && (
              <Atlas
                g={g}
                tr={tr}
                act={act}
                city={city}
                select={C}
                open={open}
                inspect={(i) => {
                  I(i);
                  open(9);
                }}
                initialPage={airPage}
              />
            )}
            {g.sky && [3, 7, 9, 11].includes(tab) && (
              <button onClick={() => atmosphere(4)}>
                <Wind />
                {tr("Lexique atmosphérique|Atmospheric glossary")}
              </button>
            )}
            {g.sky && tab === 1 && (
              <button onClick={() => atmosphere(1)}>
                <Wind />
                {tr("Atmosphère intérieure|Indoor atmosphere")} ·{" "}
                {g.cities[city].name}
              </button>
            )}
            {g.jobs.length > 0 && [1, 2, 3, 5, 9].includes(tab) && (
              <article>
                {g.jobs.map((j, i) => (
                  <p key={i}>
                    ◷　{tr(j.id < 0 ? tech[~j.id][0] : b[j.id][0])} ·{" "}
                    {fmt((j.end - g.t) / H)} h
                  </p>
                ))}
                <button
                  onClick={() =>
                    fast(Math.min(...g.jobs.map((j) => j.end)) - g.t)
                  }
                >
                  {tr("Fin du prochain projet|Next completion")}
                </button>
              </article>
            )}
            {tab === 1 && (
              <>
                <div className="row">
                  {g.cities.map((a, i) => (
                    <button
                      className={city === i ? "primary" : ""}
                      key={i}
                      onClick={() => C(i)}
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
                <p>
                  {tr(
                    g.ind
                      ? "Stocks locaux · réseau électrique commun|Local inventories · shared power"
                      : "Réseau partagé|Shared network",
                  )}{" "}
                  · {g.pop} / {f.cap} {tr("habitants|residents")}
                </p>
                {items.map(entry)}
                <button className="primary wide" onClick={() => open(2)}>
                  + {tr("Construire|Build")}
                </button>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const name = String(
                      new FormData(e.currentTarget).get("name"),
                    ).trim();
                    act(() => {
                      if (name && pay(g, 2500)) {
                        C(g.cities.length);
                        g.ind?.stores.push(warehouse(g.cities.length));
                        g.cities.push({
                          id: "c" + g.cities.length,
                          name,
                          lon:
                            g.climate?.regions[g.climate.focus].lon ??
                            (g.cities.length * 1.03) % 6,
                          lat:
                            g.climate?.regions[g.climate.focus].lat ??
                            Math.sin(g.cities.length * 4) * 0.68,
                        });
                        log(g, "⌂ " + name);
                      }
                    });
                  }}
                >
                  {g.climate && (
                    <p>
                      R{g.climate.focus} · altitude{" "}
                      {g.climate.regions[g.climate.focus].alt} m · niveau{" "}
                      {level(g.climate.regions[g.climate.focus]).toFixed(2)} m ·
                      marge avant submersion{" "}
                      {(
                        (g.climate.regions[g.climate.focus].sea
                          ? 2
                          : g.climate.regions[g.climate.focus].alt + 30) -
                        level(g.climate.regions[g.climate.focus])
                      ).toFixed(2)}{" "}
                      m
                    </p>
                  )}
                  <input
                    required
                    name="name"
                    placeholder={tr("Nouvelle colonie|New colony")}
                    maxLength={22}
                  />
                  <button disabled={v[0] < 2500}>
                    {tr("Fonder|Found")} · 2 500 ₡
                  </button>
                </form>
              </>
            )}
            {tab === 2 && (
              <>
                <p>
                  {c.name} · {fmt(v[0])} ₡
                </p>
                {b.slice(0, g.ind ? b.length : 9).map((_, i) => build(i))}
              </>
            )}
            {tab === 3 && tech.map((_, i) => build(~i))}
            {tab === 4 && g.ind && (
              <Industry
                g={g}
                city={city}
                tr={tr}
                act={act}
                select={C}
                inspect={(i) => {
                  I(i);
                  open(9);
                }}
                open={open}
              />
            )}
            {tab === 4 && !g.ind && (
              <>
                <h3>{signed(f.rates[0])} ₡ / h</h3>
                {[f.fund, f.tax, f.sales, -f.due].map((a, i) => (
                  <p key={i}>
                    {tr(
                      [
                        "Dotation|Grant",
                        "Impôts|Taxes",
                        "Ventes|Sales",
                        "Entretien|Maintenance",
                      ][i],
                    )}
                    <span>{signed(a)} ₡/h</span>
                  </p>
                ))}
                <p>
                  {tr(
                    "Prix hypothétiques. À solde nul, le soutien public couvre les charges.|Hypothetical prices. Public aid covers deficits at zero balance.",
                  )}
                </p>
                <button
                  onClick={() => {
                    S(0);
                    open(11);
                  }}
                >
                  {tr("Historique|History")}
                </button>
                <button
                  className="wide"
                  disabled={v[0] < 600}
                  onClick={() =>
                    act(() => {
                      if (pay(g, 600)) g.water += 500 * H;
                    })
                  }
                >
                  {tr("Importer|Import")} 500 kg H₂O · 600 ₡
                </button>
              </>
            )}
            {tab === 5 && (
              <>
                <h3>
                  {time} UTC ·{" "}
                  {g.paused ? tr(g.reason || "Pause|Paused") : "×" + g.speed}
                </h3>
                <div className="row">
                  <button
                    className="primary"
                    onClick={() =>
                      act(() => {
                        g.paused = !g.paused;
                        g.reason = "";
                        g.wall = Date.now();
                      })
                    }
                  >
                    {g.paused ? tr("Reprendre|Resume") : "Pause"}
                  </button>
                  {[1, 60, 600, 3600].map((x) => (
                    <button
                      key={x}
                      className={x === g.speed ? "active" : ""}
                      onClick={() => act(() => (g.speed = x))}
                    >
                      ×{x}
                    </button>
                  ))}
                </div>
                <article>
                  <b>{tr("Avance rapide|Fast forward")}</b>
                  <div className="row">
                    {[1, 24, 720, 8760].map((x, i) => (
                      <button key={i} onClick={() => fast(x * H)}>
                        +{" "}
                        {tr(["1 h", "1 j|1 d", "30 j|30 d", "365 j|365 d"][i])}
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        fast(
                          profiles[g.d].period * H -
                            (g.t % (profiles[g.d].period * H)),
                        )
                      }
                    >
                      {tr("Prochain incident|Next incident")}
                    </button>
                    {g.ind?.ships.some((x) => x.due > g.t) && (
                      <button
                        onClick={() =>
                          fast(
                            Math.min(
                              ...g
                                .ind!.ships.filter((x) => x.due > g.t)
                                .map((x) => x.due),
                            ) - g.t,
                          )
                        }
                      >
                        {tr("Prochaine livraison|Next delivery")}
                      </button>
                    )}
                  </div>
                  {preview && <p className="good">{preview}</p>}
                </article>
                {[false, true].map((real, i) => (
                  <article key={i}>
                    <b>
                      {tr(
                        real
                          ? "Pause réelle · heure locale|Real pause · local time"
                          : "Calendrier simulé · UTC|Simulated calendar · UTC",
                      )}
                    </b>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = String(
                            new FormData(e.currentTarget).get("date"),
                          ),
                          t =
                            Date.parse(val + (real ? "" : "Z")) -
                            (real ? 0 : start(g.w));
                        if (
                          !Number.isFinite(t) ||
                          t <= (real ? Date.now() : g.t)
                        )
                          return E("Date future requise|Future date required");
                        if (
                          (e.nativeEvent as SubmitEvent).submitter?.id === "go"
                        )
                          fast(t - g.t);
                        else
                          act(() => {
                            if (real) g.deadline = t;
                            else g.until = t;
                          });
                      }}
                    >
                      <input
                        type="datetime-local"
                        name="date"
                        required
                        step="1"
                      />
                      <button>Pause</button>
                      {!real && (
                        <button id="go">{tr("Avancer|Advance")}</button>
                      )}
                    </form>
                    {!!(real ? g.deadline : g.until) && (
                      <button
                        onClick={() =>
                          act(() => {
                            if (real) g.deadline = 0;
                            else g.until = 0;
                          })
                        }
                      >
                        {real
                          ? new Date(g.deadline).toLocaleString()
                          : clock(g.until)}{" "}
                        ×
                      </button>
                    )}
                  </article>
                ))}
                <article>
                  <b>{tr("Pause conditionnelle|Conditional pause")}</b>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const d = new FormData(e.currentTarget);
                      if (g.rules.length >= 30) return E("Maximum 30");
                      act(() =>
                        g.rules.push({
                          key: metric,
                          colony:
                            metric >= airOffset ? g.cities[city].id : undefined,
                          above: d.get("op") === "1",
                          target: Number(d.get("target") ?? 1),
                        }),
                      );
                    }}
                  >
                    {metric >= airOffset && (
                      <small>
                        {g.cities[city].name} ·{" "}
                        {tr("fin de lot horaire|hourly batch end")}
                      </small>
                    )}
                    <select value={metric} onChange={(e) => K(+e.target.value)}>
                      {options()}
                    </select>
                    {metric < 6 || (metric > 8 && metric !== 11) ? (
                      <>
                        <select name="op">
                          <option value="1">≥</option>
                          <option value="0">≤</option>
                        </select>
                        <input
                          name="target"
                          type="number"
                          step="any"
                          required
                          style={{ width: 110 }}
                        />
                      </>
                    ) : (
                      <input type="hidden" name="op" value="1" />
                    )}
                    <button>+</button>
                  </form>
                  {g.rules.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => act(() => g.rules.splice(i, 1))}
                    >
                      {r.colony &&
                        g.cities.find((c) => c.id === r.colony)?.name + " · "}
                      {tr(metrics[r.key])} {r.above ? "≥" : "≤"} {r.target} ×
                    </button>
                  ))}
                  {g.rules.length > 0 && (
                    <div className="row">
                      <button onClick={() => act(() => (g.any = !g.any))}>
                        {tr(g.any ? "OU|OR" : "ET|AND")}
                      </button>
                      <button onClick={() => fast(365 * 24 * H)}>
                        {tr(
                          "Jusqu’au seuil · max 365 j|Until threshold · max 365 d",
                        )}
                      </button>
                    </div>
                  )}
                </article>
                <p>
                  {tr(
                    "Les seuils sont inclusifs et consommés au déclenchement. Les avances explicites fonctionnent aussi en pause.|Thresholds are inclusive and cleared when triggered. Manual jumps also work when paused.",
                  )}
                </p>
                <h3>{tr("Journal|Log")}</h3>
                {g.logs.map(([t, m], i) => (
                  <p key={i}>
                    {clock(t)} · {tr(m)}
                  </p>
                ))}
              </>
            )}
            {tab === 6 && (
              <>
                <h3>{tr("Mes parties|My saves")}</h3>
                <small>
                  {tr(
                    "2400 · Industrie. ◷ Archives historiques en économie V0.1. Les anciennes sauvegardes gardent leur calendrier.|2400 · Industry. ◷ Classic V0.1 economy. Earlier saves retain their calendar.",
                  )}
                </small>
                {Array.from({ length: localStorage.length }, (_, i) =>
                  localStorage.key(i)!,
                )
                  .filter((k) => /^jgi\.exo\.\d+$/.test(k))
                  .map((k) => {
                    const i = +k.split(".")[2],
                      a = read(k);
                    return (
                      a && (
                        <button
                          key={k}
                          className={"wide " + (i === slot ? "active" : "")}
                          onClick={() => switchTo(i, a)}
                        >
                          #{i + 1}　{tr(worlds[a.w].mission)}　·　{a.pop}　
                          <Users />
                        </button>
                      )
                    );
                  })}
                <article>
                  <h3>{tr("Nouvelle partie|New game")}</h3>
                  {[4, 5, 6, 0, 1, 2, 3].map((i) => {
                    const a = worlds[i];
                    return (
                      <button
                        key={i}
                        className={"wide " + (world === i ? "active" : "")}
                        onClick={() => W(i)}
                      >
                        {i < 4 ? "◷ " : ""}
                        {tr(a.name)}　·　{a.year}　/　{tr(a.mission)}
                      </button>
                    );
                  })}
                  <div className="row">
                    {profiles.map((a, i) => (
                      <button
                        className={i === diff ? "active" : ""}
                        key={i}
                        onClick={() => D(i)}
                      >
                        {tr(a.name)}
                      </button>
                    ))}
                  </div>
                  {world >= 4 ? (
                    <>
                      <h3>{tr("Niveau scientifique|Science profile")}</h3>
                      <div className="row">
                        {modes.map((v, i) => (
                          <button
                            key={i}
                            className={i === mode ? "active" : ""}
                            onClick={() => Mode(i)}
                          >
                            {tr(v)}
                          </button>
                        ))}
                      </div>
                      <p>
                        {tr(
                          "Simplifié suppose une conversion totale. Démontré exige une réaction observée en laboratoire. Les débits de 2400 sont fictifs dans tous les cas. La fiction débloque le tri par champ.|Simplified assumes full conversion. Demonstrated requires a laboratory reaction. All 2400 rates are fictional. Fiction unlocks field sorting.",
                        )}
                      </p>
                    </>
                  ) : (
                    <p>
                      {tr(
                        "Scénario historique · économie V0.1|Historical scenario · V0.1 economy",
                      )}
                    </p>
                  )}
                  <button
                    className="primary wide"
                    onClick={() =>
                      switchTo(
                        nextSlot(),
                        initial(world, diff, Date.now(), mode),
                      )
                    }
                  >
                    {tr("Démarrer|Start")}
                  </button>
                  <h3>Climate Genesis · 2400</h3>
                  {titles.slice(1).map((t, i) => (
                    <div key={i}>
                      <button
                        className="wide"
                        onClick={() =>
                          switchTo(nextSlot(), mission(i + 1, diff, mode))
                        }
                      >
                        {tr(["Terre|Earth", "Mars", "Lune|Moon", "Mars"][i])} ·{" "}
                        {tr(t)}
                      </button>
                      <p>{tr(steps[i + 1])}</p>
                    </div>
                  ))}
                </article>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.download = "exo-" + slot + ".json";
                    a.href = URL.createObjectURL(
                      new Blob([encode(g)], {
                        type: "application/json",
                      }),
                    );
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                  }}
                >
                  {tr("Exporter|Export")} JSON
                </button>
                <p>
                  {tr(
                    "Importer dans une nouvelle partie|Import into a new slot",
                  )}
                </p>
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    try {
                      const file = e.target.files![0];
                      if (file.size > 5000000) throw Error();
                      const raw = await file.text(),
                        loaded = restore(raw),
                        i = nextSlot();
                      if (JSON.parse(raw).v < 5)
                        localStorage.setItem(key(i) + ".original", raw);
                      switchTo(i, loaded);
                    } catch {
                      E("Sauvegarde invalide|Invalid save");
                    }
                  }}
                />
              </>
            )}
            {tab === 7 && (
              <>
                <h3>
                  {tr(w.name)} · {w.g} m/s² · {w.temp} °C · ≈{" "}
                  {g.w === 5 ? "—" : fmt(g.sky ? exterior(g.sky).p : w.pa)} Pa
                </h3>
                <p>
                  {tr(
                    "Moyennes arrondies. Relief et cartes fictifs. La Lune possède une exosphère négligeable à cette échelle. Le scénario 2090 est hypothétique.|Rounded averages. Fictional maps. The lunar exosphere is negligible here. The 2090 scenario is hypothetical.",
                  )}
                </p>
                <p>
                  {tr(
                    "La pression locale est celle des refuges. Un mélange à 21 % d’oxygène ne garantit pas la sécurité. La mobilisation du CO₂ martien connu ne permet pas une terraformation globale avec les techniques actuelles.|Local pressure describes shelters. A 21% oxygen mix does not guarantee safety. Known Martian CO₂ cannot deliver global terraforming with current techniques.",
                  )}
                </p>
                <a
                  href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/"
                  target="_blank"
                >
                  NASA · Planetary Fact Sheet ↗
                </a>
                　
                <a
                  href="https://science.nasa.gov/resource/the-sound-of-moxie-at-work-on-mars/"
                  target="_blank"
                >
                  MOXIE ↗
                </a>
                　
                <a
                  href="https://doi.org/10.1038/s41550-018-0529-6"
                  target="_blank"
                >
                  Jakosky & Edwards ↗
                </a>
                {g.ind && (
                  <button className="primary wide" onClick={() => open(4)}>
                    {tr(
                      "Recettes et calculs → Industrie / Labo|Recipes and calculators → Industry / Lab",
                    )}
                  </button>
                )}
                <Lab tr={tr} />
                <h3>
                  {tr(
                    "Installations · hypothèses de jeu|Facilities · gameplay assumptions",
                  )}
                </h3>
                {b.slice(0, g.ind ? b.length : 9).map((a, i) => (
                  <article key={i}>
                    <b>{tr(g.ind ? plantName(i) : a[0])}</b>
                    <p>
                      {tr(
                        g.ind && i === 1
                          ? "Ventilation et appoint selon les stocks. Fuites réglables.|Ventilation and refill depend on inventory. Adjustable leakage."
                          : g.ind && i === 3
                            ? "O₂ + N₂ → Habitat"
                            : g.ind && i === 4
                              ? "Minerai → stock|Ore → storage"
                              : g.ind && i === 2
                                ? "Glace locale → eau|Local ice → water"
                                : a[8],
                      )}
                    </p>
                    <small>
                      {signed(a[3])} kW ·{" "}
                      {signed(
                        g.ind && pumps[keys[i]]
                          ? pumps[keys[i]] / 1000
                          : g.ind && keys[i] === "catcher"
                            ? 2
                            : g.ind && keys[i] === "scrubber"
                              ? 5
                              : g.ind && i === 2
                                ? 15
                                : g.ind && i === 4
                                  ? 0
                                  : a[4],
                      )}{" "}
                      kg/h ·{" "}
                      {signed(g.ind ? -fixed({ id: i, level: 1 }, g.d) : a[5])}{" "}
                      ₡/h
                    </small>
                  </article>
                ))}
              </>
            )}
            {tab === 8 && (
              <>
                <button
                  className="wide"
                  onClick={() => {
                    localStorage.setItem("exo.lang", en ? "fr" : "en");
                    lang(!en);
                  }}
                >
                  Français / English　·　{en ? "EN" : "FR"}
                </button>
                <h3>Interface</h3>
                {["Découverte|Discovery", "Standard", "Expert"].map((x, i) => (
                  <button
                    key={i}
                    className={detail === i ? "active" : ""}
                    onClick={() => {
                      localStorage.setItem("exo.detail", String(i));
                      Detail(i);
                    }}
                  >
                    {tr(x)}
                  </button>
                ))}
                <button
                  className="wide"
                  onClick={() => {
                    localStorage.setItem("exo.tips", advisor ? "off" : "on");
                    ShowAdvisor(!advisor);
                  }}
                >
                  IRIS · {advisor ? "ON" : "OFF"}
                </button>
                <button className="wide" onClick={() => Q(!low)}>
                  {tr("Résolution|Resolution")} · {low ? 340 : 720} px
                </button>
                <button className="wide" onClick={() => U(!kelvin)}>
                  °C / K　·　{kelvin ? "K" : "°C"}
                </button>
                <p>JGI Exogenesis · 0.5.0 α · AGPL-3.0</p>
                <p>
                  {tr(
                    "Glissez pour tourner, pincez pour zoomer. Les stocks de chaque colonie sont distincts. Une heure de jeu dure une minute à ×60. Ouvrez Archives pour changer de planète.|Drag to rotate and pinch to zoom. Colonies have separate stores. One game hour lasts one minute at ×60. Open Saves to change planets.",
                  )}
                </p>
                <button onClick={() => open(7)}>{tr(nav[7])}</button>
                <details>
                  <summary>Licences</summary>
                  <pre
                    style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                  >
                    {Object.values(
                      import.meta.glob("../licenses/*.txt", {
                        eager: true,
                        query: "?raw",
                        import: "default",
                      }),
                    ).join("\n")}
                  </pre>
                </details>
              </>
            )}
            {tab === 9 && (
              <>
                <div className="row">
                  <b>
                    {c.name} · {tr("Niv.|Lv.")} {s.level}
                  </b>
                  <button
                    onClick={() =>
                      act(() => {
                        s.auto = false;
                        s.on = !s.on;
                      })
                    }
                  >
                    <Power />
                    {tr(s.on ? "Désactiver|Disable" : "Activer|Enable")}
                  </button>
                </div>
                {g.ind && (
                  <article>
                    <label>
                      {tr("Priorité|Priority")}{" "}
                      <select
                        value={s.priority}
                        onChange={(e) =>
                          act(() => (s.priority = +e.target.value))
                        }
                      >
                        {[
                          "0 · Vital",
                          "1 · Support",
                          "2 · Industrie|2 · Industry",
                          "3 · Annexe|3 · Optional",
                        ].map((m, i) => (
                          <option value={i} key={i}>
                            {tr(m)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {s.recipe && (
                      <select
                        value={s.recipe}
                        onChange={(e) => act(() => (s.recipe = e.target.value))}
                      >
                        {Object.values(recipes)
                          .filter(
                            (r) =>
                              r.machine === s.kind && allowed(r, g.ind!.mode),
                          )
                          .map((r) => (
                            <option key={r.id} value={r.id}>
                              {tr(r.name)}
                            </option>
                          ))}
                      </select>
                    )}
                    <p>
                      {s.status} · {s.draw} / {draw(s)} kWh ·{" "}
                      {fmt(s.actual / 1000)} kg
                    </p>
                    <button onClick={() => open(4)}>
                      {tr("Industrie|Industry")}
                    </button>
                  </article>
                )}
                {g.sky && <Routing g={g} tr={tr} act={act} index={index} />}
                {build(s.id, index)}
                <article>
                  <h3>{tr("Automatisation|Automation")}</h3>
                  {g.ind && (
                    <small>
                      {tr(
                        "Les seuils Habitat et les stocks suivent la ville du site. Ω désigne l’extérieur. Mesure en fin de lot horaire.|Habitat and inventory thresholds use the site city. Ω denotes outside. Hourly sampling.",
                      )}
                    </small>
                  )}
                  <p>
                    {tr(
                      "Marche au seuil bas, arrêt au seuil haut. Inverser pour les consommateurs.|Start at low threshold, stop at high threshold. Reverse for consumers.",
                    )}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const d = new FormData(e.currentTarget),
                        low = Number(d.get("low")),
                        high = Number(d.get("high"));
                      if (
                        Number(d.get("key")) >= airOffset
                          ? high <= low
                          : high - low < 1
                      )
                        return E(
                          "Vérifiez les seuils · Min < Max|Check thresholds · Min < Max",
                        );
                      act(() =>
                        Object.assign(s, {
                          low,
                          high,
                          key: Number(d.get("key")),
                          invert: d.has("reverse"),
                          auto: true,
                        }),
                      );
                    }}
                  >
                    <select name="key" defaultValue={s.key}>
                      {options(false)}
                    </select>
                    <label>
                      Min{" "}
                      <input
                        name="low"
                        type="number"
                        step="any"
                        required
                        defaultValue={s.low}
                      />
                    </label>
                    <label>
                      Max{" "}
                      <input
                        name="high"
                        type="number"
                        step="any"
                        required
                        defaultValue={s.high}
                      />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        name="reverse"
                        defaultChecked={s.invert}
                      />
                      {tr("Inverser|Reverse")}
                    </label>
                    <button>{tr("Appliquer|Apply")}</button>
                  </form>
                  {s.auto && (
                    <button
                      className="good"
                      onClick={() => act(() => (s.auto = false))}
                    >
                      Auto · {tr(metrics[s.key])} {s.low} / {s.high} ×
                    </button>
                  )}
                </article>
              </>
            )}
            {tab === 10 && (
              <>
                <p>
                  {tr("Absence|Away")} · {fmt(gap / H)} h
                </p>
                <p>
                  {tr("Temps simulé|Simulated time")} · {fmt(report[0] / H)} h
                </p>
                <h3>{tr(g.reason || "Reprise|Resumed")}</h3>
                {report.slice(1, 6).map((a, i) => (
                  <p key={i}>
                    {tr(metrics[i])}
                    <span>{signed(a)}</span>
                  </p>
                ))}
                {g.ind &&
                  ids.map((k, i) =>
                    report[15 + i] ? (
                      <p key={k}>
                        {tr(metrics[14 + i])}
                        <span>{signed(report[15 + i])}</span>
                      </p>
                    ) : null,
                  )}
                {g.logs
                  .filter(([t]) => t >= g.t - report[0])
                  .map(([t, m], i) => (
                    <p key={i}>
                      {clock(t)} · {tr(m)}
                    </p>
                  ))}
                <button onClick={() => open(5)}>{tr(nav[5])}</button>
              </>
            )}
            {tab === 11 && (
              <>
                <select value={stat} onChange={(e) => S(+e.target.value)}>
                  {options()}
                </select>
                <h2>
                  {fmt(v[stat])}{" "}
                  {stat < 4 && (
                    <small>
                      {signed(f.rates[stat] / (stat === 3 ? 10 : 1))} / h ·{" "}
                      {tr("flux brut|gross flow")}
                    </small>
                  )}
                </h2>
                <p>
                  {tr(
                    (g.ind && stat === 2
                      ? "Habitat 1 · PV = nRT"
                      : g.ind && stat === 3
                        ? "Serres alimentées|Powered greenhouses"
                        : g.ind && stat === 9
                          ? "Habitat 1 · pO₂ = nO₂ RT/V"
                          : stat >= airOffset
                            ? "Ω ou habitat 1 · pas horaire|Ω or habitat 1 · hourly"
                            : desc[stat]) ??
                      "Industrie · total|Industry · total",
                  )}
                </p>
                <article>
                  {tr("Historique · pas de 6 h|History · 6 h intervals")}
                  <p>
                    {fmt(min)} — {fmt(max)}
                  </p>
                  {hist.length > 1 ? (
                    <svg viewBox="0 0 400 126">
                      <polyline
                        points={hist
                          .map(
                            (a, i) =>
                              (i * 400) / (hist.length - 1) +
                              "," +
                              (118 - (110 * (a - min)) / (max - min || 1)),
                          )
                          .join(" ")}
                        stroke="#59e6d3"
                        fill="none"
                        strokeWidth="2"
                      />
                    </svg>
                  ) : (
                    <p>
                      {tr(
                        "Premier relevé après 6 h simulées.|First sample after 6 simulated hours.",
                      )}
                    </p>
                  )}
                </article>
                <button onClick={() => open(5)}>{tr(nav[5])}</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
function nextSlot() {
  let i = 0;
  while (i === slot || localStorage.getItem(key(i))) i++;
  return i;
}
createRoot(document.getElementById("root")!).render(<App />);
if (
  import.meta.env.PROD &&
  location.protocol !== "file:" &&
  "serviceWorker" in navigator &&
  !("Capacitor" in window)
)
  navigator.serviceWorker.register("./sw.js");
