import { targets, projectHour } from "./missions.ts";
import { climateDay, region } from "./climate.ts";
import { airOffset } from "./data.ts";
import { airValues, indoor, ensure, refresh } from "./atmosphere.ts";
import { lifeHour } from "./life.ts";
import { qualify } from "./batches.ts";
import { processHour, telemetry } from "./factory.ts";
import { deliver, nextDue } from "./trade.ts";
import { levels } from "./ledger.ts";
import { keys } from "./buildings.ts";
import { recipes, allowed, ids } from "./chemistry.ts";
import { type Game, H, profiles, site, worlds } from "./data.ts";
import { buildings as b } from "./buildings.ts";
import { tech } from "./tech.ts";
import { flux, pay } from "./economy.ts";
import { migrate } from "./population.ts";
import { hazard, log, resupply } from "./events.ts";
import { regional, oxygen } from "./science.ts";
export const values = (g: Game) => [
  g.money / H,
  g.water / H,
  g.p / H,
  g.bio / H / 10,
  g.pop,
  flux(g).power,
  +g.logs.some(([t, m]) => t === g.t && m.startsWith("⚒")),
  +g.logs.some(([t, m]) => t === g.t && m.startsWith("⚗")),
  +!!g.event,
  g.ind ? indoor(ensure(g).rooms[0]).partial.o2 : oxygen(g.p / H),
  g.climate ? region(g).temp - 273.15 : regional(g),
  ...(g.ind ? telemetry(g) : []),
  ...(g.sky ? airValues(g) : []),
];
export function goals(g: Game) {
  if (g.climate?.scenario) return targets(g);
  if (g.ind)
    return [
      [g.pop, 150],
      [g.ind.produced / 1000, 100],
      [g.ind.trade, 500],
      [g.cities.length, 2],
    ];
  return [
    [g.pop, g.w === 1 ? 150 : 200],
    [g.p / H, g.w === 1 ? 70000 : 80000],
    [g.bio / H / 10, g.w >= 2 ? 85 : 35],
    [g.cities.length, 2],
  ];
}
export function order(g: Game, id: number, city = 0, u = -1, commit = true) {
  const r = id < 0,
    i = r ? ~id : id,
    pr = r ? tech[i][1] : b[i][7];
  const cost = Math.ceil(
      (r ? 900 + i * 250 : b[i][1]) * (g.ind ? [1, 1.15, 1.4][g.d] : 1),
    ),
    hours = Math.ceil(
      ((r ? 5 + i * 2 : b[i][2]) * profiles[g.d].duration) /
        (r && g.ind ? 1 + levels(g, "lab") * 0.25 : 1),
    );
  const choices = Object.values(recipes).filter((x) => x.machine === keys[i]);
  const error =
    !r &&
    ((!g.ind && id >= 9) ||
      (g.ind &&
        choices.length &&
        !choices.some((x) => allowed(x, g.ind!.mode))))
      ? "Mode"
      : !r && g.w === 5 && keys[i] === "collector"
        ? "Exosphère|Exosphere"
        : g.jobs.length >= 500 ||
            (!r &&
              u < 0 &&
              g.sites.length +
                g.jobs.filter((j) => j.id >= 0 && j.upgrade < 0).length >=
                500)
          ? "Limite technique|Technical limit"
          : pr >= 0 && !g.tech.includes(pr)
            ? tech[Number(pr)][0]
            : r && (g.tech.includes(i) || g.jobs.some((j) => j.id === id))
              ? "Déjà lancé|Already started"
              : u >= 0 && g.jobs.some((j) => j.upgrade === u)
                ? "En cours|In progress"
                : g.money < cost * H
                  ? "Fonds insuffisants|Insufficient funds"
                  : "";
  if (commit && !error && pay(g, cost))
    g.jobs.push({ id, city, upgrade: u, end: g.t + hours * H });
  return { error, cost, hours };
}
function complete(g: Game) {
  for (const j of g.jobs.filter((j) => j.end <= g.t)) {
    if (j.id < 0) {
      g.tech.push(~j.id);
      log(g, "⚗ " + tech[~j.id][0]);
    } else {
      if (j.upgrade >= 0) g.sites[j.upgrade].level++;
      else g.sites.push(site(j.id, j.city, g.ind?.mode));
      log(g, "⚒ " + b[j.id][0]);
    }
  }
  g.jobs = g.jobs.filter((j) => j.end > g.t);
}
export function settle(g: Game) {
  if (g.sky) refresh(g);
  const v = g.sites.some((s) => s.auto) ? values(g) : [];
  for (let s of g.sites)
    if (s.auto) {
      const local =
        s.key >= airOffset && g.sky
          ? airValues(g, s.city)[s.key - airOffset]
          : s.key >= 14 && s.key < 14 + ids.length && g.ind
            ? g.ind.stores[s.city].stock[ids[s.key - 14]] / 1000
            : v[s.key];
      if (local <= s.low) s.on = !s.invert;
      else if (local >= s.high) s.on = s.invert;
    }
  const current = g.rules.length ? values(g) : [];
  const hits = g.rules.map((r) => {
    const x =
      r.colony && g.sky && r.key >= airOffset
        ? airValues(
            g,
            g.cities.findIndex((c) => c.id === r.colony),
          )[r.key - airOffset]
        : current[r.key];
    return r.above ? x >= r.target : x <= r.target;
  });
  if (
    !g.won &&
    goals(g).every(([x, y]) => x >= y) &&
    flux(g).power >= 0 &&
    g.water > 0
  ) {
    g.won = true;
    log(g, "Victoire !|Victory!");
  }
  if (g.until && g.t >= g.until) {
    g.until = 0;
    stop(g, "Calendrier|Calendar");
  }
  if (hits.length && (g.any ? hits.some(Boolean) : hits.every(Boolean))) {
    g.rules = [];
    stop(g, "Seuil atteint|Threshold reached");
  }
}
function stop(g: Game, m: string) {
  g.paused = true;
  g.reason = m;
  log(g, m);
}
// Fixed point integer balances. Split at every change of rate, cap or predicate.
export function run(g: Game, ms: number) {
  const end = g.t + Math.max(0, Math.floor(ms));
  settle(g);
  while (!g.paused && g.t < end) {
    qualify(g);
    const f = flux(g),
      r = f.rates;
    let dt = Math.min(
      end - g.t,
      H - (g.t % H),
      ...g.jobs.map((j) => j.end - g.t),
      nextDue(g) - g.t,
      g.until ? g.until - g.t : Infinity,
    );
    const a = [g.money, g.water, g.p, g.bio],
      caps = [1e9, g.ind ? Number.MAX_SAFE_INTEGER / H : 1e7, 100000, 1000];
    function cross(k: number, x: number) {
      if (k === 9) {
        if (g.sky) return;
        k = 2;
        x /= 0.21;
      }
      if (k === 10 && g.w >= 2 && !g.climate) {
        k = 3;
        x = worlds[g.w].bio + (worlds[g.w].temp - x) / 0.04;
      }
      if (k > 3 || !r[k]) return;
      const delta = (x * H * (k === 3 ? 10 : 1) - a[k]) / r[k];
      if (
        delta > 0 &&
        !(a[k] === caps[k] * H && r[k] > 0) &&
        !(a[k] === 0 && r[k] < 0)
      )
        dt = Math.min(dt, Math.max(1, Math.ceil(delta - 1e-6)));
    }
    cross(1, 0);
    if (!g.won && !g.ind) {
      const objectives = goals(g);
      cross(2, objectives[1][1]);
      cross(3, objectives[2][1]);
    }
    for (const q of g.rules) cross(q.key, q.target);
    for (const s of g.sites)
      if (s.auto) {
        cross(s.key, s.low);
        cross(s.key, s.high);
      }
    [g.money, g.water, g.p, g.bio] = a.map((x, k) =>
      Math.min(caps[k] * H, Math.max(0, x + r[k] * dt)),
    );
    g.t += dt;
    if (g.ind) deliver(g);
    const result = g.ind && g.t % H === 0 ? processHour(g) : null;
    if (g.climate && g.t % (24 * H) === 0) climateDay(g);
    complete(g);
    if (g.t % H === 0) {
      const now = flux(g);
      if (result) {
        const severe = lifeHour(g);
        if (g.climate) projectHour(g);
        migrate(g, result.hab, result.short || severe ? -1 : 0);
      } else migrate(g, now.cap, now.power);
      hazard(g);
      if (!g.ind) resupply(g);
      if (g.t % (6 * H) === 0) {
        g.history.push([g.t, ...values(g)]);
        if (g.history.length > 120) g.history.shift();
      }
    }
    settle(g);
  }
}
export function sync(g: Game, now: number) {
  if (now < g.wall) {
    stop(g, "Horloge reculée|Clock moved back");
    g.wall = now;
    return;
  }
  if (g.paused && g.deadline && now >= g.deadline) g.deadline = 0;
  if (!g.paused) {
    const limit = Math.min(now, g.deadline || Infinity);
    // Quarantine implausible clock changes until explicitly accepted.
    if ((limit - g.wall) * g.speed > 24 * 365 * 50 * H) {
      stop(g, "Horloge à vérifier|Check clock");
      return;
    }
    run(g, (limit - g.wall) * g.speed);
    if (g.deadline && now >= g.deadline) {
      g.deadline = 0;
      if (!g.paused) stop(g, "Heure réelle|Wall clock");
    }
  }
  g.wall = now;
}
export function jump(g: Game, ms: number) {
  const p = g.paused;
  g.paused = false;
  g.reason = "";
  run(g, ms);
  g.paused ||= p;
}
