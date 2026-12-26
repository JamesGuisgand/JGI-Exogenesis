import { elevation } from "./elevations";
import { cell, region, level } from "./climate";
import { exterior, indoor } from "./atmosphere";
import React, { useEffect, useRef, useState } from "react";
import { Vector3 } from "three";
import { Plus, Minus, LocateFixed, Layers3 } from "lucide-react";
import { worlds, H, type Game } from "./data";
const files = import.meta.glob("./*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const cache = new Map<string, ImageData>();
async function texture(id: string) {
  if (cache.has(id)) return cache.get(id)!;
  const im = new Image();
  im.src = files["./" + id + ".webp"];
  await im.decode();
  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(im, 0, 0);
  const map = ctx.getImageData(0, 0, c.width, c.height);
  cache.set(id, map);
  return map;
}
const pi = Math.PI;
export default function Globe({
  g,
  tr,
  city,
  select,
  low,
  inspect,
  gesture,
}: {
  g: Game;
  tr: (s: string) => string;
  city: number;
  select: (i: number) => void;
  low: boolean;
  gesture: (bit: number) => void;
  inspect: (i: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    drag = useRef(new Map<number, number[]>());
  const [lon, L] = useState(0),
    [lat, B] = useState(0),
    [zoom, Z] = useState(1),
    [mode, M] = useState(0);
  const w = worlds[g.w],
    bio = Math.floor(g.bio / H / 25),
    day = Math.floor(g.t / H / 3) % 8;
  const origin = useRef([0, 0]);
  const tick = Math.floor(g.t / H);
  const size = low ? 340 : 720;
  useEffect(() => {
    let live = true;
    const frame = requestAnimationFrame(async () => {
      const m = await texture(w.id + (mode ? "-h" : ""));
      if (!live || !ref.current) return;
      const c = ref.current!.getContext("2d")!,
        out = c.createImageData(size, size),
        o = out.data;
      const sun = new Vector3(-0.84, -0.58, 0.48)
        .applyAxisAngle(new Vector3(0, 1, 0), (day * pi) / 4)
        .normalize();
      const palette = g.climate?.regions.map((r) => {
        const wet = Number(r.water) / r.area / 1e6,
          ice =
            (Number(r.ice) + Number(r.float) + Number(r.frost)) / r.area / 1000;
        const active = g.sites.filter(
          (s) => s.on && s.status === "OK" && region(g, s.city) === r,
        ).length;
        const x = Math.max(
          0,
          Math.min(
            1,
            [
              0,
              (r.alt + 4000) / 8000,
              0,
              (r.temp - 100) / 230,
              ice / 10,
              wet / 2,
              Number(r.ground) / r.area / 1e6,
              r.sun / 1200,
              exterior(g.sky!).p / 101325,
              (level(r) - (r.sea ? 0 : r.alt)) / 5,
              +(
                r.temp > 273 &&
                r.temp < 310 &&
                exterior(g.sky!).partial.o2 > 15000
              ),
              active / 8,
            ][mode] || 0,
          ),
        );
        return {
          water: wet,
          sea: r.sea,
          surface: level(r),
          ice,
          active,
          humidity: r.humidity,
          color: [
            30 + 220 * x,
            88 + 145 * (1 - Math.abs(x * 2 - 1)),
            228 - 165 * x,
          ],
        };
      });
      const co = Math.cos(lat),
        si = Math.sin(lat);
      for (let j = 0, k = 0; j < size; j++)
        for (let i = 0; i < size; i++, k += 4) {
          const x = ((i + 0.5) * 2) / size - 1,
            y = ((j + 0.5) * 2) / size - 1,
            z = Math.sqrt(1 - x * x - y * y);
          if (!z) continue;
          const u = ((Math.atan2(x, z * co + y * si) + lon) / pi) * 0.5 + 1.5,
            v = 0.5 - Math.asin(z * si - y * co) / pi;
          const p =
            4 *
            (Math.floor((u % 1) * m.width) +
              Math.min(m.height - 1, Math.floor(v * m.height)) * m.width);
          const zDEM = g.climate
            ? elevation[g.w - 4][Math.min(71, Math.floor(v * 72))][
                Math.floor((u % 1) * 144)
              ]
            : 0;
          const h =
              mode === 1 && g.climate
                ? Math.min(255, Math.max(0, 128 + zDEM / 58))
                : m.data[p],
            light = sun.x * x + sun.y * y + sun.z * z;
          const f = 0.125 + 1.13 * Math.pow(Math.max(0, light + 0.09), 0.65),
            rim = (1 - z) ** 3 * (0.25 + Math.max(0, light));
          const tint = w.id === "mars" ? [255, 156, 98] : [110, 200, 255];
          const a =
            mode === 1
              ? [h * 0.62, h, 190]
              : mode === 2
                ? [255 - h, h, 95]
                : mode === 3
                  ? [h, 100, 255 - h]
                  : [h, m.data[p + 1], m.data[p + 2]];
          const data =
            palette?.[
              Math.min(5, Math.floor(v * 6)) * 12 + Math.floor((u % 1) * 12)
            ];
          if (data) {
            if (mode >= 3) {
              for (let l = 0; l < 3; l++) a[l] = data.color[l];
            }
            if (!mode) {
              const noise = ((i * 43 + j * 17) % 137) / 137;
              const cloud =
                Math.max(0, data.humidity - 0.55) *
                Math.max(0, Math.sin(90 * u + 15 * v) + Math.cos(98 * v)) *
                0.55;
              const ice =
                  Math.min(0.84, data.ice / 15) *
                  Math.min(
                    1,
                    Math.max(
                      0,
                      (Math.abs(v - 0.5) - 0.34) * 16 +
                        0.14 * Math.sin(74 * u) +
                        0.07 * Math.cos(154 * u),
                    ) + (Math.abs(v - 0.5) < 0.33 ? 0.7 : 0),
                  ),
                lake = data.sea
                  ? zDEM < data.surface
                    ? 0.68
                    : 0
                  : data.water > 0 && zDEM < data.surface
                    ? Math.min(0.85, data.water * 4)
                    : 0;
              for (let l = 0; l < 3; l++) {
                a[l] = a[l] * (1 - lake) + [23, 91, 157][l] * lake;
                a[l] =
                  a[l] * (1 - ice) +
                  [204, 227, 247][l] * ice +
                  cloud * 90 +
                  (g.climate?.dust || 0) * [118, 70, 31][l];
              }
            }
          }
          if (!mode && w.id === "earth" && a[0] > a[2]) a[1] += bio * 1.6;
          for (let l = 0; l < 3; l++)
            o[k + l] =
              a[l] * (mode >= 3 ? 0.95 : f) + tint[l] * rim + 4 + l * 4;
          o[k + 3] = 255;
        }
      c.putImageData(out, 0, 0);
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [lon, lat, size, w, mode, bio, day, tick]);
  function scale(z: number) {
    gesture(2);
    Z(Math.max(0.68, Math.min(1.75, z)));
  }
  function clear(e: React.PointerEvent) {
    drag.current.delete(e.pointerId);
  }
  function point(e: React.PointerEvent) {
    return [e.clientX, e.clientY];
  }
  const dist = (a: number[], b: number[]) =>
    Math.hypot(a[0] - b[0], a[1] - b[1]);
  return (
    <div className="space">
      <div
        className={"sphere " + w.id}
        style={{
          boxShadow: g.sky
            ? g.w === 5
              ? "none"
              : "0 0 " +
                (4 + Math.min(50, Math.sqrt(exterior(g.sky).p) * 0.18)) +
                "px #68cfff66"
            : undefined,
          width: zoom * 87 + "%",
        }}
      >
        <canvas
          ref={ref}
          width={size}
          height={size}
          onWheel={(e) => scale(zoom - e.deltaY * 0.001)}
          onPointerDown={(e) => {
            origin.current = [e.clientX, e.clientY];
            drag.current.set(e.pointerId, point(e));
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            clear(e);
            if (
              !g.climate ||
              Math.hypot(
                e.clientX - origin.current[0],
                e.clientY - origin.current[1],
              ) > 5
            )
              return;
            const b = e.currentTarget.getBoundingClientRect(),
              x = (2 * (e.clientX - b.left)) / b.width - 1,
              y = (2 * (e.clientY - b.top)) / b.height - 1,
              z = Math.sqrt(1 - x * x - y * y);
            if (z)
              inspect(
                cell(
                  Math.asin(z * Math.sin(lat) - y * Math.cos(lat)),
                  Math.atan2(x, z * Math.cos(lat) + y * Math.sin(lat)) + lon,
                ),
              );
          }}
          onPointerCancel={clear}
          onLostPointerCapture={clear}
          onPointerMove={(e) => {
            const prev = drag.current.get(e.pointerId);
            if (!prev) return;
            const other = [...drag.current].find(
              ([k]) => k !== e.pointerId,
            )?.[1];
            if (other)
              scale(
                (zoom * dist(other, point(e))) / Math.max(1, dist(other, prev)),
              );
            else {
              gesture(1);
              L((lon - ((e.clientX - prev[0]) * 0.006) / zoom) % (pi * 2));
              B(
                Math.max(
                  -1.5,
                  Math.min(1.5, lat + ((e.clientY - prev[1]) * 0.006) / zoom),
                ),
              );
            }
            drag.current.set(e.pointerId, point(e));
          }}
        />
        {g.cities.map((p, i) => {
          const v = new Vector3(
            Math.sin(p.lon - lon) * Math.cos(p.lat),
            Math.sin(p.lat),
            Math.cos(p.lon - lon) * Math.cos(p.lat),
          ).applyAxisAngle(new Vector3(1, 0, 0), lat);
          return (
            v.z > 0 && (
              <button
                className="pin"
                title={
                  g.sky
                    ? g.sites.filter((x) => x.city === i).length +
                      " ⚙ · " +
                      (indoor(g.sky.rooms[i]).p / 1000).toFixed(1) +
                      " kPa"
                    : p.name
                }
                key={i}
                style={{ left: 50 + 50 * v.x + "%", top: 50 - 50 * v.y + "%" }}
                onClick={() => select(i)}
              >
                <i
                  style={{
                    transform: "scale(" + (1 + bio / 100) + ")",
                    boxShadow:
                      "0 0 0 4px #5effd838,0 0 " +
                      (9 +
                        g.sites.filter(
                          (a) => a.city === i && a.on && a.status === "OK",
                        ).length *
                          2) +
                      "px " +
                      (2 + bio / 5) +
                      "px #72ffe699",
                  }}
                />
                {p.name}
              </button>
            )
          );
        })}
      </div>
      <div className="control">
        <Layers3 size={16} />
        <select
          aria-label="Carte / Map"
          value={mode}
          onChange={(e) => M(+e.target.value)}
        >
          {[
            "Surface",
            "Relief",
            "Minerais · indice|Ore · index",
            ...(g.climate
              ? [
                  "Température",
                  "Glace",
                  "Eau liquide",
                  "Nappes",
                  "Insolation",
                  "Pression globale",
                  "Submersion",
                  "Habitabilité T/O₂",
                  "Industrie",
                ]
              : ["Température · indice|Temperature · index"]),
          ].map((m, i) => (
            <option key={i} value={i}>
              {tr(m)}
            </option>
          ))}
        </select>
      </div>
      {g.climate && mode !== 0 && (
        <div className="keyMap">
          {
            [
              "",
              "MOLA / LOLA / ETOPO · −7,4…+7,4 km",
              "0–255",
              "100–330 K",
              "0–10 kg/m²",
              "0–2 m",
              "0–1 m",
              "0–1 200 W/m²",
              "0–101,3 kPa",
              "0–5 m",
              "T + O₂ · 0/1",
              "0–8 ⚙",
            ][mode]
          }
        </div>
      )}
      <div className="zoom">
        <button onClick={() => scale(zoom + 0.15)}>
          <Plus />
        </button>
        <button onClick={() => scale(zoom - 0.15)}>
          <Minus />
        </button>
        <button
          onClick={() => {
            L(g.cities[city].lon);
            B(g.cities[city].lat);
            Z(1);
          }}
        >
          <LocateFixed />
        </button>
      </div>
    </div>
  );
}
