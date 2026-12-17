"use client";
import { quote } from "@/data/marketOffers";
import { Budget } from "./Budget";
import { Tower } from "./Tower";
import { Performance } from "./Performance";
import { Offer, Product } from "./GpuOffers";
import Link from "next/link";
import Image from "next/image";
import { useState, useRef } from "react";
import { BUILDS, type BuildRoute, type PartRole } from "@/data/builds";
import { CPUS } from "@/data/cpus";
import { GPUS } from "@/data/gpus";
import { markets, money, parseCost, type Region } from "@/lib/money";
import {
  Copy,
  Market,
  PriceField,
  VideoLink,
  Intro,
  store,
  useQuery,
  useLocal,
  guide,
} from "./common";
const routes = BUILDS.flatMap((b) => b.routes);
const names = ["Entrada", "Equilibrio", "Alto rendimiento"];
const labels: Record<string, string> = {
  "t1-usada": "RX 6600 · Usada",
  "t1-oferta": "RX 6600 XT · Oferta",
  "t1-nuevo-cat": "RTX 3060 · Nueva",
  "t2-ruta-a": "DDR4 · 16 GB de VRAM",
  "t2-ruta-b": "DDR5 · AM5",
  "t2-usada": "RX 6800 XT · Usada",
  "t3-max": "AM5 · RX 9070 XT",
  "t3-ahorro": "AM5 · RX 9060 XT",
};
const roles: Record<PartRole, string> = {
  CPU: "Procesador",
  GPU: "Gráfica",
  BOARD: "Placa madre",
  RAM: "Memoria",
  SSD: "Almacenamiento",
  PSU: "Fuente",
  CASE: "Gabinete",
};
const usd: Record<string, number> = {
  "t1-usada": 715,
  "t1-nuevo-cat": 960,

  "t2-usada": 1150,
  "t3-max": 2179,
};
// Precios orientativos de las seis piezas restantes en USD (guía del 8 de diciembre).
const baseUS: Record<string, [number, number]> = {
  "t2-ruta-a": [731.5, 762.5],
  "t2-ruta-b": [809, 813],
  "t3-ahorro": [1140, 1149],
};
function estimate(r: BuildRoute, m: Region) {
  const rest = baseUS[r.id],
    offer = quote(r.gpuId, m);
  if (m === "ES" || offer?.soldOut || offer?.aggregator) return "Por cotizar";
  if (offer && rest)
    return rest
      .map((n) => money(Math.round(n * markets[m].rate + offer.cents / 100), m))
      .map((amount, i) => (i ? amount : amount.split(" ")[0]))
      .join("–");

  return money(
    Math.round(
      (m === "US" ? (usd[r.id] ?? r.budgetUsd) : r.budgetUsd) * markets[m].rate,
    ),
    m,
  );
}
function gpuId(name: string) {
  return /5060 Ti/.test(name)
    ? "rtx-5060-ti-16"
    : name
        .match(/(?:RTX|RX) \d+(?: XT)?/i)?.[0]
        .toLowerCase()
        .replaceAll(" ", "-");
}
function cpuId(name: string) {
  return CPUS.find((c) =>
    name.toLowerCase().includes(c.name.toLowerCase().replace("core ", "")),
  )?.id;
}
function makeParts(r: BuildRoute, choices: string, region: Region) {
  return r.parts.map((part, i) => {
    const opts = [part, ...(part.alternatives || [])].flatMap((p) =>
      p.name.includes("RTX 3060 12 GB / AMD")
        ? [
            {
              ...p,
              name: "NVIDIA RTX 3060 12 GB (Usada)",
              image: "/parts/rtx-3060.jpg",
              prices: [],
            },
            {
              ...p,
              name: "AMD RX 6700 XT 12 GB (Usada)",
              image: undefined,
              prices: [],
            },
          ]
        : [p],
    );
    const options = opts.map((p, j) => {
      const id = !j
        ? part.id
        : part.role === "GPU"
          ? gpuId(p.name)
          : part.role === "CPU"
            ? cpuId(p.name)
            : undefined;
      const blocked =
        part.role === "CPU" &&
        !!j &&
        CPUS.find((c) => c.id === id)?.socket !==
          CPUS.find((c) => c.id === r.cpuId)?.socket;
      return {
        ...p,
        name: p.name
          .replace(" (o RTX 5070 12 GB para RT/DLSS 4)", "")
          .replace(" · o RTX 3070 usada", "")
          .replace(" / o RTX 3080", ""),
        id,
        blocked,
        reason: blocked
          ? "Requiere cambiar la placa. Esta variante usa AM4."
          : "",
        note: "note" in p ? p.note : "",
      };
    });
    const index = Number(choices[i]) || 0;
    const choice = options[index] && !options[index].blocked ? index : 0;
    const item = options[choice];
    const ref = item.prices
      .filter((p) => p.region === region)
      .map((p) => p.label)
      .join(" / ");
    const mismatch =
      part.role === "GPU" &&
      region === "MX" &&
      !choice &&
      ["t1-oferta", "t3-max"].includes(r.id);
    return {
      ...item,
      role: part.role,
      options,
      choice,
      ref: mismatch
        ? ""
        : region === "MX" &&
            r.id === "t3-max" &&
            part.role === "GPU" &&
            choice === 1
          ? "MX ~$18,679–$19,599 (5070)"
          : ref,
      altRef: mismatch ? ref : "",
    };
  });
}
function readPrices(json: string): Record<string, string> {
  try {
    const obj = JSON.parse(json);
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}
function download(text: string, id: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "Nexo-" + id + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function Builds({
  saved = false,
  home = false,
  embedded = false,
}: {
  saved?: boolean;
  home?: boolean;
  embedded?: boolean;
}) {
  const { q, update, region: market } = useQuery();
  const stored = useLocal("saved");
  const config = saved ? new URLSearchParams(stored) : q;
  const region = saved
    ? (Object.keys(markets).find((k) => k === config.get("pais")) as Region) ||
      market
    : market;
  const r =
    routes.find((t) => t.id === config.get("variante")) ??
    routes.find((t) => t.id === "t2-ruta-a")!;
  const tier = BUILDS.findIndex((b) => b.routes.includes(r));
  const parts = makeParts(r, config.get("piezas") || "", region);
  const choices = parts.map((p) => p.choice).join("");
  const params = new URLSearchParams({
    variante: r.id,
    pais: region,
    piezas: choices,
  });
  const url = guide + "?" + params + "#lista";
  const [notice, setNotice] = useState("");
  const [shared, setShare] = useState("");
  const share = shared.endsWith(url) ? shared : "";
  const key = "prices:" + region + ":" + r.id;
  const json = useLocal(key);
  const prices = readPrices(json);
  const fields = parts.map((p) => p.role + "-" + p.choice);
  const amounts = fields.map((k) => parseCost(prices[k] || "", region));
  const total = amounts.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  const missing = amounts.filter((x) => !x).length;
  const cpu = parts.find((p) => p.role === "CPU")!.id || r.cpuId;
  const gpu = parts.find((p) => p.role === "GPU")!.id || r.gpuId;
  const partName = (role: PartRole) =>
    parts.find((p) => p.role === role)?.name || "";
  const listing = quote(gpu, region);
  const gpuIndex = parts.findIndex((p) => p.role === "GPU");
  const includeGpu =
    !!listing &&
    !listing.soldOut &&
    !listing.indexed &&
    !/confirmar/i.test(listing.detail) &&
    !prices[fields[gpuIndex]]?.trim();
  const combined = total + (includeGpu ? listing.cents / 100 : 0);
  const limit = parseCost(useLocal("limit:" + region), region);
  const pending = missing - Number(includeGpu);
  const summary =
    (pending ? "Subtotal" : "Total") +
    (includeGpu ? " con gráfica de referencia · " : " personal · ") +
    money(combined, region) +
    " · " +
    pending +
    " por cotizar";
  const txt = [
    "NEXO LAB · " + names[tier] + " · " + markets[region].name,
    "Guía del 8 dic 2026 · " + labels[r.id],
    ...parts.map(
      (p, i) =>
        roles[p.role] +
        ": " +
        p.name +
        " | " +
        (amounts[i]
          ? money(amounts[i]!, region) + " (propio)"
          : p.ref
            ? "Referencia: " + p.ref
            : "Por cotizar"),
    ),
    summary,
    quote(parts.find((p) => p.role === "GPU")?.id || "", region)?.url || "",
    "https://youtu.be/lcCBeWCqcSc",
  ].join("\n");
  const audit = new URLSearchParams({
    cpu,
    grafica: gpu,
    memoria: String(r.ramGb),
    res: r.res,
    pais: region,
    origen: r.id,
    piezas: choices,
  });
  const detail = GPUS.find((g) => g.id === gpu);
  const baseQuote = quote(r.gpuId, region);
  const listRef = useRef<HTMLElement>(null);
  function pick(id: string, piezas = "") {
    setNotice("");
    setShare("");
    update({ variante: id, piezas, pais: region });
    requestAnimationFrame(() => {
      listRef.current?.focus({ preventScroll: true });
      listRef.current?.scrollIntoView();
    });
  }
  if (saved && !stored)
    return (
      <>
        <Intro
          tag="Biblioteca personal"
          title="Mi PC"
          text="Guarda una configuración desde Presupuestos para volver a ella en este navegador."
        />
        <Link className="btn primary" href="/presupuestos">
          Elegir presupuesto →
        </Link>
      </>
    );
  return (
    <>
      {saved ? (
        <Intro
          tag="Guardada en este dispositivo"
          title="Mi PC"
          text={markets[region].name + " · " + labels[r.id]}
        >
          <Link className="btn" href={url}>
            Editar selección →
          </Link>
        </Intro>
      ) : (
        <>
          {embedded ? (
            <Market />
          ) : (
            <div className="studio">
              <div>
                <small className="accent">Presupuestos · Diciembre 2026</small>
                <h1>
                  Elige tu PC
                  <br />
                  para jugar<em>.</em>
                </h1>
                <p>
                  Tres configuraciones. Cambia piezas, estima los FPS y compara
                  precios en tu país.
                </p>
                <div className="actions">
                  <Market />
                  <Link
                    className="btn primary"
                    href={"/comparador?pais=" + region + "#precios"}
                  >
                    Precios de gráficas ↗
                  </Link>
                </div>
              </div>
              <Tower hero tier={tier} label={detail?.name} />
            </div>
          )}
          <div className="row break selectBuild">
            <h2>Elige tu nivel</h2>
            {!embedded && <VideoLink />}
          </div>
          <div className="grid cards">
            {BUILDS.map((b, i) => {
              const active = i === tier,
                t = active ? r : b.routes[0],
                items = active ? parts : makeParts(t, "", region);
              const card = items.find((p) => p.role === "GPU")!,
                processor = items.find((p) => p.role === "CPU")!;
              const product = GPUS.find((g) => g.id === card.id);
              const count = items.filter((p) => p.ref).length;
              const customized = items.some((p) => p.choice);
              return (
                <button
                  className={"card level" + i}
                  key={b.id}
                  aria-pressed={active}
                  onClick={() => pick(t.id, active ? choices : "")}
                >
                  <span className="row">
                    <small>
                      0{i + 1} / {names[i]}
                    </small>
                    <em>{active ? "✓" : "↘"}</em>
                  </span>
                  <strong className="res">
                    {t.res}
                    {i === 2 ? " exigente" : ""}
                  </strong>
                  <span className="purpose">
                    {
                      [
                        "Prioridad al ahorro",
                        "Precio y rendimiento",
                        "Máximo rendimiento",
                      ][i]
                    }
                  </span>
                  <span className="art">
                    {card.id &&
                    (quote(card.id, region) || card.id === "rx-9070-xt") ? (
                      <Product id={card.id} />
                    ) : card.image ? (
                      <Image
                        src={card.image}
                        alt=""
                        width={340}
                        height={168}
                        loading="eager"
                        sizes="(max-width: 760px) 27vw, 320px"
                        className={card.id === "rx-6600" ? "front" : ""}
                      />
                    ) : (
                      <b>{product?.name}</b>
                    )}
                  </span>
                  <strong>
                    {product?.name.replace(" (Usada)", "") ||
                      card.name.split("(")[0]}
                    {/usad/i.test(card.name) ||
                    (!card.choice && t.id.includes("usada"))
                      ? " · Usada"
                      : ""}
                  </strong>
                  <span className="spec">
                    {CPUS.find((c) => c.id === processor.id)?.name} · {t.ramGb}{" "}
                    GB{" "}
                    {["t2-ruta-b", "t3-max", "t3-ahorro"].includes(t.id)
                      ? "DDR5"
                      : "DDR4"}
                  </span>
                  <span className="price">
                    {region === "ES" ? "" : customized ? "Base " : "≈ "}
                    {estimate(t, region)}
                  </span>
                  <span className="warning">
                    {count
                      ? count + " de 7 con referencia local"
                      : "Sin referencias locales"}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="caption">
            Guía del 8 dic 2026 ·{" "}
            <Link href={"/comparador?pais=" + region + "#precios"}>
              Precios de gráficas del 17 dic en {markets[region].name} ↗
            </Link>{" "}
            ·{" "}
            {region === "ES"
              ? "Total pendiente de cotización"
              : region === "US"
                ? "Referencia en USD"
                : "Estimaciones de la guía, 1 USD ≈ " +
                  money(markets[region].rate, region)}
            . Equilibrio prioriza la gráfica con DDR4. Alto rendimiento usa AM5
            y DDR5.
          </p>
        </>
      )}
      {(!home || q.has("variante")) && (
        <section
          ref={listRef}
          className="box list"
          tabIndex={-1}
          id={saved ? "guardada" : "lista"}
        >
          <div className="row break">
            <div>
              <small className="accent">
                0{tier + 1} / {names[tier]} · {r.res}
              </small>
              <h2>
                {detail?.name || partName("GPU")} · {r.ramGb} GB RAM
              </h2>
            </div>
            {!saved && (
              <label>
                Variante
                <select value={r.id} onChange={(e) => pick(e.target.value)}>
                  {BUILDS[tier].routes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {labels[t.id]}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <p>
            Configuración base ·{" "}
            {region !== "ES" && baseUS[r.id]
              ? estimate(r, region)
              : region === "ES"
                ? "Por cotizar"
                : r.budgetLabel.split(" · (")[0]}
          </p>
          {baseQuote && listing && gpu !== r.gpuId && (
            <p className="accent">
              Cambio de gráfica ·{" "}
              {money(Math.abs(listing.cents - baseQuote.cents) / 100, region)}{" "}
              {listing.cents > baseQuote.cents ? "más" : "menos"} frente a la
              configuración base
            </p>
          )}
          <p className="caption">
            {saved
              ? "Edita la selección para cambiar piezas."
              : "Elige alternativas y escribe tus precios para calcular tu total."}{" "}
            Las referencias de la guía pueden incluir modelos similares.
            Verifica medidas, BIOS, conectores y potencia antes de comprar.
          </p>
          <details className="variants">
            <summary>Comparar las variantes de este nivel</summary>
            <div className="grid">
              {BUILDS[tier].routes.map((item) => (
                <div key={item.id} className="summary">
                  <b>{labels[item.id]}</b>
                  <p>
                    {CPUS.find((c) => c.id === item.cpuId)?.name} · {item.ramGb}{" "}
                    GB RAM
                  </p>
                  <p>
                    {GPUS.find((g) => g.id === item.gpuId)?.name} · {item.res}
                  </p>
                  <strong>
                    {region !== "ES" ? "≈ " : ""}
                    {estimate(item, region)}
                  </strong>
                  <p>
                    {region !== "ES" && baseUS[item.id]
                      ? "Gráfica del 17 dic · otras piezas del 8 dic"
                      : region === "ES"
                        ? "Completa los precios en EUR"
                        : item.budgetLabel.split(" · (")[0]}
                  </p>
                  {!saved && item !== r && (
                    <button onClick={() => pick(item.id)}>Ver variante</button>
                  )}
                </div>
              ))}
            </div>
          </details>
          <Budget
            region={region}
            readonly={saved}
            items={parts.map((p, i) => ({
              label: roles[p.role],
              amount:
                amounts[i] ??
                (includeGpu && i === gpuIndex ? listing.cents / 100 : null),
              source: p.ref,
              alternatives: p.options.flatMap((opt, index) => {
                if (opt.blocked || index === p.choice) return [];
                const reference = quote(opt.id || "", region);
                const raw = prices[p.role + "-" + index]?.trim();
                const cost = raw
                  ? parseCost(raw, region)
                  : reference &&
                      !reference.soldOut &&
                      !reference.indexed &&
                      !/confirmar/i.test(reference.detail)
                    ? reference.cents / 100
                    : null;
                return cost
                  ? [
                      {
                        name: opt.name,
                        cost,
                        choice: index,
                        source: raw ? "Tu precio" : reference!.seller,
                      },
                    ]
                  : [];
              }),
            }))}
            apply={(next) =>
              update({
                piezas: next
                  .map((v, i) => (v < 0 ? choices[i] : String(v)))
                  .join(""),
                variante: r.id,
                pais: region,
              })
            }
          />
          <Performance
            cpu={cpu}
            gpu={gpu}
            tier={tier}
            ram={r.ramGb}
            res={r.res}
            board={partName("BOARD")}
            memory={partName("RAM")}
            power={partName("PSU")}
          />
          <div className="liveTotal" aria-live="polite">
            <div>
              <small>
                {pending ? "Subtotal" : "Total"}{" "}
                {includeGpu ? "con gráfica de referencia" : "personal"}
              </small>
              <strong>{money(combined, region)}</strong>
              {limit && (
                <span className="limitHint">
                  {combined > limit ? "Exceso · " : "Restan "}
                  {money(Math.abs(limit - combined), region)}
                </span>
              )}
            </div>
            <span>{pending ? pending + " por cotizar" : "7 de 7 piezas"}</span>
            <a
              className="btn"
              href="#compartir"
              onClick={() => setShare(new URL(url, location.origin).href)}
            >
              Compartir ↓
            </a>
          </div>
          <div className="parts">
            {parts.map((p, i) => (
              <article key={p.role} className="part" data-model={p.id}>
                <div className="piece">
                  {p.image ? (
                    <Image width={72} height={72} src={p.image} alt="" />
                  ) : (
                    <b>{p.role}</b>
                  )}
                  <div>
                    <Link href={"/academia?categoria=" + p.role + "&" + params}>
                      {roles[p.role]} ↗
                    </Link>
                    <h3>{p.name}</h3>
                    <p>
                      {p.ref || "Por cotizar en " + markets[region].currency}
                    </p>
                    {p.role === "GPU" && p.id && (
                      <Offer id={p.id} linkOnly region={region} />
                    )}
                    {p.altRef && <p>Otro modelo · {p.altRef}</p>}
                  </div>
                </div>
                {!saved && p.options.length > 1 && (
                  <details>
                    <summary>Alternativas ({p.options.length - 1})</summary>
                    {p.options.map((opt, k) => (
                      <div className="option" key={k}>
                        <button
                          disabled={opt.blocked}
                          aria-pressed={p.choice === k}
                          onClick={() => {
                            const next = choices.split("");
                            next[i] = String(k);
                            update({
                              piezas: next.join(""),
                              variante: r.id,
                              pais: region,
                            });
                            setShare("");
                            setNotice("");
                          }}
                        >
                          {opt.name}
                        </button>
                        <p>
                          {opt.reason || opt.note}{" "}
                          {opt.prices
                            .filter((v) => v.region === region)
                            .map((v) => v.label)
                            .join(" ")}
                        </p>
                      </div>
                    ))}
                  </details>
                )}
                <PriceField
                  label={"Mi precio · " + roles[p.role]}
                  value={prices[fields[i]] || ""}
                  region={region}
                  onChange={(v) => {
                    if (
                      !store(key, JSON.stringify({ ...prices, [fields[i]]: v }))
                    )
                      setNotice(
                        "Habilita el almacenamiento para guardar importes.",
                      );
                  }}
                />
              </article>
            ))}
          </div>
          <div className="summary" id="compartir">
            <small>
              {pending ? "Subtotal" : "Total"}{" "}
              {includeGpu ? "con gráfica de referencia" : "personal"}
            </small>
            <h2>{money(combined, region)}</h2>
            <p>
              {pending
                ? pending + " de 7 piezas por cotizar"
                : "7 precios ingresados"}{" "}
              ·{" "}
              {includeGpu
                ? "Incluye la gráfica al precio publicado. Tu importe tiene prioridad."
                : "Se suman tus importes."}{" "}
              Se guardan en este navegador.
            </p>
            <div className="actions">
              {!saved && (
                <button
                  className="primary"
                  onClick={() =>
                    setNotice(
                      store("saved", params.toString())
                        ? "Selección guardada en Mi PC"
                        : "No se pudo guardar",
                    )
                  }
                >
                  {stored && stored !== params.toString()
                    ? "Reemplazar mi PC"
                    : "Guardar en Mi PC"}
                </button>
              )}
              {saved && (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "¿Quitar esta selección de Mi PC? Se conservarán tus precios locales.",
                      )
                    )
                      store("saved", "");
                  }}
                >
                  Quitar de Mi PC
                </button>
              )}
              <button onClick={() => download(txt, r.id + "-" + region)}>
                Descargar TXT ↓
              </button>
              <Copy label="Copiar lista" text={txt} />
              <button
                onClick={() => setShare(new URL(url, location.origin).href)}
              >
                Compartir
              </button>
            </div>
            {share && (
              <div className="share">
                <p>
                  El enlace incluye la selección, sin precios personales. Un
                  enlace local solo funciona aquí.
                </p>
                <input
                  aria-label="Enlace de selección"
                  readOnly
                  value={share}
                  onFocus={(e) => e.target.select()}
                />
                <div className="actions">
                  <Copy text={share} />
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                      "https://wa.me/?text=" +
                      encodeURIComponent("Mi PC de Nexo Lab · " + share)
                    }
                  >
                    WhatsApp ↗
                  </a>
                </div>
              </div>
            )}
            <span role="status">{notice}</span>
          </div>
          <div className="actions">
            <Link className="btn" href={"/auditor?" + audit}>
              Revisar esta PC →
            </Link>
            <Link
              className="btn"
              href={
                "/comparador?a=" +
                gpu +
                "&b=" +
                (gpu === "rtx-5060" ? "rx-9060-xt-16" : "rtx-5060") +
                "&res=" +
                r.res +
                "&pais=" +
                region
              }
            >
              Comparar gráfica ↗
            </Link>
            <Link href="/guias/ram-y-grafica">DDR4 frente a DDR5 →</Link>
          </div>
        </section>
      )}
    </>
  );
}
