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
  oxygen(g.p / H),
  regional(g),
];
export function goals(g: Game) {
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
  const cost = r ? 900 + i * 250 : b[i][1],
    hours = (r ? 5 + i * 2 : b[i][2]) * profiles[g.d].duration;
  const error =
    g.jobs.length >= 500 ||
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
      else g.sites.push(site(j.id, j.city));
      log(g, "⚒ " + b[j.id][0]);
    }
  }
  g.jobs = g.jobs.filter((j) => j.end > g.t);
}
export function settle(g: Game) {
  const v = values(g);
  for (let s of g.sites)
    if (s.auto) {
      if (v[s.key] <= s.low) s.on = !s.invert;
      else if (v[s.key] >= s.high) s.on = s.invert;
    }
  const current = values(g);
  const hits = g.rules.map((r) =>
    r.above ? current[r.key] >= r.target : current[r.key] <= r.target,
  );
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
    const f = flux(g),
      r = f.rates;
    let dt = Math.min(
      end - g.t,
      H - (g.t % H),
      ...g.jobs.map((j) => j.end - g.t),
      g.until ? g.until - g.t : Infinity,
    );
    const a = [g.money, g.water, g.p, g.bio],
      caps = [1e9, 1e7, 100000, 1000];
    function cross(k: number, x: number) {
      if (k === 9) {
        k = 2;
        x /= 0.21;
      }
      if (k === 10 && g.w >= 2) {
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
    if (!g.won) {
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
    complete(g);
    if (g.t % H === 0) {
      const now = flux(g);
      migrate(g, now.cap, now.power);
      hazard(g);
      resupply(g);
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
