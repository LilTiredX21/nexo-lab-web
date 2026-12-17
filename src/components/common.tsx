"use client";
import { useSyncExternalStore, useState, useEffect } from "react";
import { markets, money, parseCost, regionOf, type Region } from "@/lib/money";
import { CHANNEL_VIDEOS } from "@/data/videos";
export const sections = {
  builds: "/presupuestos",
  learn: "/academia",
  decode: "/traductor",
  check: "/auditor",
  compare: "/comparador",
  videos: "/videos",
  saved: "/mi-pc",
};
export const guide = "/guias/pc-gamer-diciembre-2026";
const event = "nexo-change";
function subscribe(f: () => void) {
  const events = ["popstate", "hashchange", event, "storage", "pageshow"];
  events.forEach((e) => window.addEventListener(e, f));
  return () => events.forEach((e) => window.removeEventListener(e, f));
}
export function read(key: string) {
  try {
    return localStorage.getItem("nx:" + key) || "";
  } catch {
    return "";
  }
}
export function store(key: string, v: string) {
  try {
    localStorage.setItem("nx:" + key, v);
    window.dispatchEvent(new Event(event));
    return true;
  } catch {
    return false;
  }
}
export function useLocal(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );
}
export function useQuery() {
  const raw = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => "",
  );
  const q = new URLSearchParams(raw);
  function update(changes: Record<string, string>, replace = false) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.hash === "#lista" && Object.hasOwn(changes, "variante"))
      url.hash = "";
    if (url.href === location.href) return;
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    window.dispatchEvent(new Event(event));
  }
  const previous = useLocal("country");
  const region = regionOf(q.get("pais") || previous);
  return { q, update, region };
}
export function Market({ label = "País" }: { label?: string } = {}) {
  const { region, update } = useQuery();
  return (
    <label className="market">
      País
      <span className="countryControl">
        <i aria-hidden="true" className={"flag flag" + region} />
        <select
          aria-label={label}
          value={region}
          onChange={(e) => {
            const pais = e.target.value;
            update({ pais });
            store("country", pais);
          }}
        >
          {Object.entries(markets).map(([k, m]) => (
            <option key={k} value={k}>
              {m.name} · {m.currency}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}
export function Intro({
  tag,
  title,
  text,
  children,
}: {
  tag: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="intro">
      <div>
        <small className="accent">{tag}</small>
        <h1>
          {title}
          <em>.</em>
        </h1>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}
export function PriceField({
  label,
  value,
  region,
  onChange,
}: {
  label: string;
  value: string;
  region: Region;
  onChange: (s: string) => void;
}) {
  const n = parseCost(value, region);
  return (
    <label className="cost">
      {label}
      <input
        aria-label={label}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={markets[region].currency}
        aria-invalid={!!value && !n}
      />
      {value && (
        <span className={n ? "accent" : "warning"}>
          {n ? money(n, region) : "Revisa el importe"}
        </span>
      )}
    </label>
  );
}
export function Copy({
  label = "Copiar enlace",
  text,
}: {
  label?: string;
  text?: string;
}) {
  const [msg, set] = useState("");
  useEffect(() => {
    if (msg) {
      const timer = setTimeout(() => set(""), 3200);
      return () => clearTimeout(timer);
    }
  }, [msg]);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text ?? location.href);
          set("Copiado ✓");
        } catch {
          set("Sin acceso al portapapeles");
        }
      }}
      aria-live="polite"
    >
      {msg || label}
    </button>
  );
}
export function VideoLink({ index = 0 }: { index?: number }) {
  return (
    <a
      className="videoLink"
      target="_blank"
      rel="noopener noreferrer"
      href={CHANNEL_VIDEOS[index].url}
    >
      <span aria-hidden>▶</span> Ver guía en YouTube ↗
    </a>
  );
}
export function Method() {
  return (
    <details className="method">
      <summary>Cómo estimamos el rendimiento</summary>
      <p>
        Partimos del promedio de la gráfica a 1440p Ultra del catálogo. Usamos
        ×1,32 para 1080p, ×1 para 1440p y ×0,58 para 4K. Bajo el objetivo de 8,
        12 o 16 GB de VRAM aplicamos ×0,88 si faltan hasta 4 GB y ×0,75 si
        faltan más.
      </p>
      <p>
        Para un equipo tomamos el menor valor entre esa estimación y el índice
        de juego del procesador ×2,06. Una diferencia menor al 8 % se trata como
        equilibrio. El juego, los ajustes y los controladores cambian el
        resultado. No mide FPS recuperables. Los precios de lanzamiento son
        históricos.
      </p>
    </details>
  );
}
export function Options({
  items,
  current,
  onPick,
}: {
  items: string[];
  current: string;
  onPick: (v: string) => void;
}) {
  return (
    <div className="actions">
      {items.map((v) => (
        <button key={v} aria-pressed={current === v} onClick={() => onPick(v)}>
          {v}
        </button>
      ))}
    </div>
  );
}
