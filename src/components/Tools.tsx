"use client";
import { GameBars } from "./GameBars";
import { quote } from "@/data/marketOffers";
import { Offer, QuoteList, Product, Verdict } from "./GpuOffers";
import { useState } from "react";
import Link from "next/link";
import { CPUS, type Cpu } from "@/data/cpus";
import { GPUS, type Gpu } from "@/data/gpus";
import { RESOLUTIONS, runCheck, gpuFps } from "@/lib/estimate";
import { money, parseCost, ratio, type Region } from "@/lib/money";
import {
  Copy,
  Intro,
  Market,
  Method,
  Options,
  PriceField,
  VideoLink,
  guide,
  useQuery,
} from "./common";
function Picker({
  title,
  items,
  value,
  change,
}: {
  title: string;
  items: (Cpu | Gpu)[];
  value: string;
  change: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const normalize = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
  const selected = items.find((t) => t.id === value);
  const filtered = items.filter((t) =>
    normalize(t.name).includes(normalize(query)),
  );
  return (
    <div className="pick">
      <label>
        {title}
        <input
          type="search"
          aria-label={"Buscar " + title}
          placeholder="Buscar modelo"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {query ? (
        <div className="results">
          {filtered.length ? (
            filtered.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => {
                  change(t.id);
                  setQuery("");
                }}
              >
                {t.name}
              </button>
            ))
          ) : (
            <p>Sin resultados</p>
          )}
        </div>
      ) : (
        <select
          aria-label={title}
          value={value}
          onChange={(e) => change(e.target.value)}
        >
          {items.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      )}
      {selected && <span className="fullModel">{selected.name}</span>}
    </div>
  );
}
function Costs({
  region,
  transfer = false,
}: {
  region: Region;
  transfer?: boolean;
}) {
  const { q } = useQuery();
  const labels = transfer
    ? ["Placa + DDR5", "Placa + DDR4", "Gráfica actual"]
    : ["Placa madre", "Memoria RAM", "Gráfica"];
  const [values, set] = useState(() =>
    ["board", "ram", "gpu"].map((k) => q.get(k) || ""),
  );
  const result = ratio(values, region);
  const [a, b, c] = values.map((v) => parseCost(v, region) || 0);
  return (
    <div className="box">
      <div className="row break">
        <h2>
          {transfer
            ? "¿Cuánto queda para la gráfica?"
            : "Placa y memoria frente a gráfica"}
        </h2>
        <Market />
      </div>
      <p>
        {transfer
          ? "Compara dos plataformas compatibles con el mismo procesador. Si cambia también la CPU, incluye su precio en ambas."
          : "Escribe tres precios en la misma moneda. Verifica bajo cada campo cómo se interpretó el importe."}
      </p>
      <div className="grid">
        {labels.map((label, i) => (
          <PriceField
            key={label}
            label={label}
            region={region}
            value={values[i]}
            onChange={(v) => set(values.map((s, j) => (i === j ? v : s)))}
          />
        ))}
      </div>
      <div className="actions">
        <button
          onClick={() =>
            set(transfer ? ["400", "250", "500"] : ["165", "210", "520"])
          }
        >
          Cargar ejemplo
        </button>
        <button onClick={() => set(["", "", ""])}>Limpiar</button>
      </div>
      <div className="summary" aria-live="polite">
        {result === null ? (
          "Completa los tres importes positivos."
        ) : transfer ? (
          <>
            <small>Diferencia disponible al elegir DDR4</small>
            <h2>{money(a - b, region)}</h2>
            <p>
              {c + a - b > 0
                ? "Presupuesto final para gráfica: " + money(c + a - b, region)
                : "El cambio supera tu presupuesto."}{" "}
              Confirma que la placa admita la memoria elegida.
            </p>
          </>
        ) : (
          <>
            <h2>{result} %</h2>
            <p>
              Placa y RAM suman {money(a + b, region)} frente a{" "}
              {money(c, region)} de gráfica.
            </p>
            <p>
              {result >= 100
                ? "La plataforma iguala o supera el precio de la gráfica. Revisa una base más económica si priorizas jugar."
                : result >= 68
                  ? "Compara otra combinación de placa y RAM antes de decidir."
                  : "La mayor partida entre las dos es la gráfica."}{" "}
              Esta proporción orienta el reparto del dinero, no predice FPS.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
export function RamGuide() {
  const { region } = useQuery();
  return (
    <>
      <Intro
        tag="Guía de compra / Memoria"
        title="DDR4 frente a DDR5"
        text="Calcula qué pasa si trasladas el ahorro de la plataforma a la gráfica."
      />
      <Costs key={region} region={region} transfer />
      <Link
        className="btn primary"
        href={guide + "?variante=t2-ruta-a&pais=" + region}
      >
        Ver la configuración DDR4 →
      </Link>
    </>
  );
}
export function Audit({ embedded = false }: { embedded?: boolean } = {}) {
  const { q, region, update } = useQuery();
  const price = q.get("modo") === "coste" || (!q.has("modo") && q.has("board"));
  const cpu =
    CPUS.find((c) => c.id === q.get("cpu")) ??
    CPUS.find((c) => c.id === "i5-14400f")!;
  const gpu =
    GPUS.find((c) => c.id === q.get("grafica")) ??
    GPUS.find((c) => c.id === "rx-9060-xt-16")!;
  const ram = [8, 16, 32, 64].find((n) => n === Number(q.get("memoria"))) || 32;
  const res = RESOLUTIONS.find((r) => r === q.get("res")) || "1080p";
  const result = runCheck(cpu, gpu, ram, res);
  const origin = q.get("origen");
  return (
    <>
      {!embedded && (
        <Intro
          tag="Auditor / PC"
          title="Revisa tu PC"
          text="Estima cómo rendiría tu equipo o revisa cómo repartes el dinero."
        >
          <VideoLink index={2} />
        </Intro>
      )}
      <Options
        items={["Rendimiento", "Mi cotización"]}
        current={price ? "Mi cotización" : "Rendimiento"}
        onPick={(v) => update({ modo: v === "Rendimiento" ? "fps" : "coste" })}
      />
      {price ? (
        <Costs key={region + q.toString()} region={region} />
      ) : (
        <>
          <div className="split">
            <div className="box">
              <small>
                {origin
                  ? "Desde tu lista"
                  : !q.has("cpu") && !q.has("grafica")
                    ? "Configuración de ejemplo"
                    : "Componentes seleccionados"}
              </small>
              <Picker
                title="Procesador"
                items={CPUS}
                value={cpu.id}
                change={(cpu) => update({ cpu })}
              />
              <Picker
                title="Gráfica"
                items={GPUS}
                value={gpu.id}
                change={(grafica) => update({ grafica })}
              />
              <label>
                RAM
                <select
                  value={ram}
                  onChange={(e) => update({ memoria: e.target.value })}
                >
                  {[8, 16, 32, 64].map((n) => (
                    <option value={n} key={n}>
                      {n} GB
                    </option>
                  ))}
                </select>
              </label>
              <Options
                items={RESOLUTIONS}
                current={res}
                onPick={(res) => update({ res })}
              />
            </div>
            <section className="box glow" aria-live="polite">
              <small>Estimación · {res} Ultra</small>
              <h2 className="big">≈ {Math.round(result.fps)} FPS</h2>
              <h3>
                {result.limiter === "BALANCEADO"
                  ? "Equipo equilibrado"
                  : "Límite estimado: " +
                    (result.limiter === "GPU" ? "gráfica" : "procesador")}
              </h3>
              <p>
                {cpu.name} + {gpu.name}
              </p>
              {quote(gpu.id, region) && <Market />}
              <Offer id={gpu.id} region={region} />
              <p>
                Tope estimado del procesador · {Math.round(result.cpuLimit)} FPS
                <br />
                Gráfica · {Math.round(result.gpuLimit)} FPS
                <br />
                Fuente orientativa · {result.psu} W
              </p>
              <Method />
              <Copy />
            </section>
          </div>
          <section className="grid">
            {result.alerts.map((v) => (
              <article className="box" key={v.title}>
                <h3 className={v.level === "ok" ? "accent" : "warning"}>
                  {v.title}
                </h3>
                <p>{v.detail}</p>
              </article>
            ))}
          </section>
          <details className="box">
            <summary>Comparar posibles mejoras</summary>
            <p>
              Comprueba placa, BIOS, fuente y espacio antes de comprar.
              Estimaciones del catálogo.
            </p>
            {[...result.cpuUpgrades, ...result.gpuUpgrades].map((p) => (
              <p key={p.id}>
                <Link
                  href={
                    "/comparador?tipo=" +
                    ("gaming" in p ? "CPU&a=" + cpu.id : "GPU&a=" + gpu.id) +
                    "&b=" +
                    p.id +
                    "&res=" +
                    res
                  }
                >
                  {p.name} ↗
                </Link>
              </p>
            ))}
            {!result.cpuUpgrades.length &&
              !result.gpuUpgrades.length &&
              "No hay mejoras sugeridas en el catálogo."}
          </details>
        </>
      )}
      {origin && (
        <Link
          className="btn"
          href={
            guide +
            "?" +
            new URLSearchParams({
              variante: origin,
              pais: region,
              piezas: q.get("piezas") || "",
            }) +
            "#lista"
          }
        >
          ← Volver a mi selección
        </Link>
      )}
    </>
  );
}
function priceTag(x: Gpu | Cpu, region: Region) {
  const o = quote(x.id, region);
  return o
    ? o.amount +
        (o.soldOut
          ? " · Agotada"
          : o.indexed
            ? " · Indexada"
            : o.aggregator
              ? " · Confirmar"
              : " · 17 dic")
    : x.streetUsd
      ? "US$" + x.streetUsd + " · 8 dic"
      : "—";
}
function measurements(a: Gpu | Cpu, b: Gpu | Cpu, region: Region) {
  const rows: [string, string | number, string | number][] = [
    ["Lanzamiento", a.year, b.year],
    ["Precio inicial (USD)", a.msrp, b.msrp],
    ["Precio de referencia", priceTag(a, region), priceTag(b, region)],
  ];
  if ("gaming" in a && "gaming" in b)
    rows.push(
      ["Socket", a.socket, b.socket],
      [
        "Núcleos / hilos",
        a.cores + " / " + a.threads,
        b.cores + " / " + b.threads,
      ],
      ["RAM", a.ram, b.ram],
      ["TDP", a.tdp + " W", b.tdp + " W"],
      ["Gráfica integrada", a.igpu ? "Sí" : "No", b.igpu ? "Sí" : "No"],
    );
  if ("vram" in a && "vram" in b)
    rows.push(
      ["VRAM", a.vram + " GB", b.vram + " GB"],
      ["Memoria", a.memType, b.memType],
      ["Bus", a.bus + " bits", b.bus + " bits"],
      ["TBP", a.tbp + " W", b.tbp + " W"],
      ["Reescalado", a.upscaler, b.upscaler],
      ["Ray tracing · nivel / 5", a.rtTier, b.rtTier],
    );
  return rows;
}
function Value({
  region,
  a,
  b,
  va,
  vb,
}: {
  region: Region;
  a: string;
  b: string;
  va: number;
  vb: number;
}) {
  const [x, setX] = useState(""),
    [y, setY] = useState("");
  const p = parseCost(x, region),
    q = parseCost(y, region);
  return (
    <section className="box">
      <div className="row break">
        <h2>Rendimiento por precio · {region}</h2>
      </div>
      <p>
        Usa dos cotizaciones de tu mercado para comparar lo que obtienes por el
        mismo dinero.
      </p>
      <div className="split">
        <PriceField label={a} value={x} region={region} onChange={setX} />
        <PriceField label={b} value={y} region={region} onChange={setY} />
      </div>
      {p && q && (
        <p className="accent">
          {va / p === vb / q
            ? "Mismo rendimiento por precio"
            : (va / p > vb / q ? a : b) +
              " ofrece ≈ " +
              Math.round(
                (Math.max(va / p, vb / q) / Math.min(va / p, vb / q) - 1) * 100,
              ) +
              " % más rendimiento por unidad de dinero."}
        </p>
      )}
    </section>
  );
}
function Priority({
  a,
  b,
  res,
  region,
}: {
  a: Gpu;
  b: Gpu;
  res: (typeof RESOLUTIONS)[number];
  region: Region;
}) {
  const { q, update } = useQuery();
  const items = ["Juegos", "Presupuesto", "Texturas", "Consumo"];
  const mode = items.find((v) => q.get("uso") === v) || items[0];
  const one = quote(a.id, region),
    two = quote(b.id, region);
  const winner = gpuFps(a, res) > gpuFps(b, res) ? a : b;
  const gap = Math.abs(gpuFps(a, res) - gpuFps(b, res));
  const message =
    mode === "Juegos"
      ? gap < 1
        ? "Rendimiento estimado similar en juegos."
        : winner.name + " ofrece más FPS estimados a " + res + "."
      : mode === "Texturas"
        ? a.vram === b.vram
          ? "Ambas tienen la misma capacidad de memoria."
          : (a.vram > b.vram ? a : b).name +
            " ofrece más margen para texturas. La memoria por sí sola no determina los FPS."
        : mode === "Consumo"
          ? a.tbp === b.tbp
            ? "Las dos tienen la misma potencia de placa."
            : (a.tbp < b.tbp ? a : b).name +
              " tiene " +
              Math.abs(a.tbp - b.tbp) +
              " W menos de potencia de placa."
          : !one ||
              !two ||
              one.soldOut ||
              two.soldOut ||
              one.aggregator ||
              two.aggregator
            ? "Faltan dos ofertas disponibles. Introduce tus cotizaciones en Rendimiento por precio."
            : one.cents === two.cents
              ? "Las dos fichas tienen el mismo precio."
              : (one.cents < two.cents ? a : b).name +
                " tiene el menor precio publicado. Confirma el total con envío.";
  return (
    <section className="priority">
      <h3>¿Qué te importa más?</h3>
      <Options items={items} current={mode} onPick={(uso) => update({ uso })} />
      <p aria-live="polite">{message}</p>
    </section>
  );
}
export function Compare() {
  const { q, update, region } = useQuery();
  const isCPU = q.get("tipo") === "CPU";
  const items = isCPU ? CPUS : GPUS;
  const a =
    items.find((t) => t.id === q.get("a")) ??
    items.find((t) => t.id === (isCPU ? "r7-9800x3d" : "rx-9060-xt-16"))!;
  const b =
    items.find((t) => t.id === q.get("b") && t !== a) ??
    items.find(
      (t) => t !== a && t.id === (isCPU ? "cu9-285k" : "rtx-5060-ti-16"),
    ) ??
    items.find(
      (t) => t !== a && t.id === (isCPU ? "r7-9800x3d" : "rx-9060-xt-16"),
    ) ??
    items.find((t) => t !== a)!;
  const res = RESOLUTIONS.find((r) => r === q.get("res")) || "1440p";
  const metric = (p: Gpu | Cpu) => ("gaming" in p ? p.gaming : gpuFps(p, res));
  const va = metric(a),
    vb = metric(b),
    diff = Math.round((Math.max(va, vb) / Math.min(va, vb) - 1) * 100);
  return (
    <>
      <Intro
        tag="Comparador / Hardware"
        title="Compara dos modelos"
        text={
          isCPU
            ? "Índice de juego relativo a 1080p. La cifra expresa puntos."
            : "FPS estimados con calidad Ultra, sin reescalado."
        }
      >
        <div className="actions">
          <Market />
          {!isCPU && (
            <a className="btn" href="#precios">
              Ver precios
            </a>
          )}
          <Copy />
        </div>
      </Intro>
      <div className="row break">
        <Options
          items={["Gráficas", "Procesadores"]}
          current={isCPU ? "Procesadores" : "Gráficas"}
          onPick={(v) =>
            update({ tipo: v === "Gráficas" ? "GPU" : "CPU", a: "", b: "" })
          }
        />
        {!isCPU && (
          <Options
            items={RESOLUTIONS}
            current={res}
            onPick={(res) => update({ res })}
          />
        )}
      </div>
      <div id="duelo" className="split duo">
        {[a, b].map((t, i) => (
          <article
            className={"box " + (metric(t) === Math.max(va, vb) ? "glow" : "")}
            key={i}
          >
            <Picker
              title={"Modelo " + (i ? "B" : "A")}
              items={items.filter((x) => x !== (i ? a : b))}
              value={t.id}
              change={(id) => update(i ? { b: id } : { a: id })}
            />
            <Product id={t.id} />
            <h2>{t.name}</h2>
            <Offer id={t.id} region={region} />
            <h3>
              {metric(t).toFixed(1)} {isCPU ? "puntos" : "FPS"}
            </h3>
            <div className="meter">
              <i
                style={{ width: (100 * metric(t)) / Math.max(va, vb) + "%" }}
              />
            </div>
            {t.note && !quote(t.id, region) && (
              <details>
                <summary>Nota de catálogo</summary>
                <p>{t.note}</p>
              </details>
            )}
          </article>
        ))}
      </div>
      <section className="box">
        <h3>
          {diff
            ? (va > vb ? a : b).name + " tiene ≈ " + diff + " % de ventaja"
            : "Rendimiento similar"}{" "}
          · {isCPU ? "1080p" : res}
        </h3>
        {"vram" in a && "vram" in b && (
          <>
            <p>
              {a.vram === b.vram
                ? "Misma capacidad de VRAM"
                : (a.vram > b.vram ? a.name : b.name) +
                  " tiene " +
                  Math.round(
                    (Math.max(a.vram, b.vram) / Math.min(a.vram, b.vram) - 1) *
                      100,
                  ) +
                  " % más VRAM"}{" "}
              · Potencia de placa de {a.tbp} W y {b.tbp} W
            </p>
            <Priority a={a} b={b} res={res} region={region} />
            <GameBars a={a} b={b} res={res} />
          </>
        )}
        <Verdict a={a.id} b={b.id} region={region} res={res} />
        <details className="specSheet">
          <summary>Ficha técnica completa</summary>
          <table>
            <thead>
              <tr>
                <th>Métrica</th>
                <th>{a.name}</th>
                <th>{b.name}</th>
              </tr>
            </thead>
            <tbody>
              {measurements(a, b, region).map(([k, x, y]) => (
                <tr key={k}>
                  <th>{k}</th>
                  <td>{x}</td>
                  <td>{y}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <Method />
      </section>

      <Value
        key={region + a.id + b.id}
        region={region}
        a={a.name}
        b={b.name}
        va={va}
        vb={vb}
      />
      {!isCPU && <QuoteList region={region} />}
    </>
  );
}
