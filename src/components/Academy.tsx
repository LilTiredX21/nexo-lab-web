"use client";
import { quote } from "@/data/marketOffers";
import { Offer } from "./GpuOffers";
import Link from "next/link";
import { GLOSSARY_TERMS, GLOSSARY_CATEGORIES } from "@/data/glossary";
import { decodeModel, DECODE_EXAMPLES } from "@/lib/decode";
import {
  Market,
  Copy,
  Intro,
  Options,
  VideoLink,
  sections,
  useQuery,
} from "./common";
const norm = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export function Academy({ psu = false }: { psu?: boolean }) {
  const { q, update } = useQuery();
  const category =
    GLOSSARY_CATEGORIES.find((c) => c.id === q.get("categoria")) ??
    GLOSSARY_CATEGORIES[psu ? 2 : 0];
  const search = q.get("buscar") || "";
  const essential = q.get("nivel") === "basico";
  const topic = q.get("tema") ?? (psu ? "psu-12v" : "");
  const terms = GLOSSARY_TERMS.filter(
    (t) =>
      (category.id === "ALL" || category.id === t.category) &&
      (!essential || t.level === "ESENCIAL") &&
      norm([t.term, t.shortTag, t.simple, t.analogy].join(" ")).includes(
        norm(search),
      ),
  );
  return (
    <>
      <Intro
        tag="Academia / Glosario"
        title={psu ? "El riel de 12 V" : "Entiende cada pieza"}
        text="Resuelve una duda, mira un ejemplo y descubre qué revisar al comprar."
      >
        <VideoLink index={1} />
      </Intro>
      {q.has("variante") && (
        <Link
          className="btn back"
          href={
            "/guias/pc-gamer-diciembre-2026?" +
            new URLSearchParams({
              variante: q.get("variante") || "",
              pais: q.get("pais") || "",
              piezas: q.get("piezas") || "",
            }) +
            "#lista"
          }
        >
          ← Volver a mi selección
        </Link>
      )}
      <div className="box filters">
        <label>
          Buscar concepto
          <input
            type="search"
            placeholder="Prueba con NVMe, VRAM o +12V"
            value={search}
            onChange={(e) => update({ buscar: e.target.value }, true)}
          />
        </label>
        <Options
          items={GLOSSARY_CATEGORIES.map((c) => c.label)}
          current={category.label}
          onPick={(v) =>
            update({
              categoria: GLOSSARY_CATEGORIES.find((c) => c.label === v)!.id,
              tema: "ninguno",
            })
          }
        />
        <div className="row">
          <button
            aria-pressed={essential}
            onClick={() => update({ nivel: essential ? "" : "basico" })}
          >
            Solo esenciales
          </button>
          <small aria-live="polite">
            {terms.length} de {GLOSSARY_TERMS.length}
          </small>
        </div>
      </div>
      {!terms.length && (
        <p>
          Sin coincidencias.{" "}
          <Link href="/academia">Ver todos los conceptos</Link>
        </p>
      )}
      {terms.map((t) => (
        <article className="term box" key={t.id}>
          <button
            aria-expanded={topic === t.id}
            onClick={() => update({ tema: topic === t.id ? "ninguno" : t.id })}
          >
            <small>
              {t.category} · {t.level}
            </small>
            <strong>{t.term}</strong>
            <span>{t.shortTag}</span>
            <em>{topic === t.id ? "−" : "+"}</em>
          </button>
          {topic === t.id && (
            <div>
              <p>{t.simple}</p>
              <div className="grid">
                {[
                  ["Ejemplo", t.analogy],
                  ["Qué buscar", t.lookFor],
                  ["Qué evitar", t.avoid],
                ].map(([name, note]) => (
                  <div className="summary" key={name}>
                    <b>{name}</b>
                    <p>{note}</p>
                  </div>
                ))}
              </div>
              <div className="actions">
                <Copy />
                {t.relatedMode && (
                  <Link href={sections[t.relatedMode]}>
                    {
                      {
                        decode: "Traducir un modelo",
                        check: "Revisar mi PC",
                        builds: "Ver presupuestos",
                        compare: "Comparar piezas",
                      }[t.relatedMode]
                    }{" "}
                    →
                  </Link>
                )}
              </div>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
export function Translator() {
  const { q, update, region } = useQuery();
  const value =
      (q.get("modelo") === " " ? "" : q.get("modelo")) ?? "RTX 5070 Ti",
    result = decodeModel(value),
    part = result?.cpu || result?.gpu;
  return (
    <>
      <Intro
        tag="Academia / Traductor"
        title="Descifra el modelo"
        text="Aprende a leer las letras y números de una gráfica o un procesador."
      />
      <section className="box">
        <label>
          Nombre del componente
          <input
            type="search"
            value={value}
            onChange={(e) => update({ modelo: e.target.value || " " }, true)}
          />
        </label>
        <Options
          items={DECODE_EXAMPLES}
          current={value}
          onPick={(modelo) => update({ modelo })}
        />
      </section>
      {result ? (
        <article className="box">
          <div className="row break">
            <h2>{result.normalized}</h2>
            <Copy />
          </div>
          <small className="accent">
            {result.brand} · {result.kind}
          </small>
          <div className="split segments">
            {result.segments.map((s, i) => (
              <div className="summary" key={i}>
                <small>{s.label}</small>
                <h2 className="accent">{s.token}</h2>
                <p>{s.meaning}</p>
              </div>
            ))}
          </div>
          <p>{result.verdict}</p>
          {result.variants &&
          (result.variants.length > 1 || (!part && result.variants.length)) ? (
            <div className="actions variantsChoice">
              {result.variants.map((g) => (
                <button
                  key={g.id}
                  aria-pressed={g.id === part?.id}
                  onClick={() => update({ modelo: g.name })}
                >
                  {g.vram} GB
                </button>
              ))}
            </div>
          ) : null}
          {part ? (
            <>
              <h3>{part.name}</h3>
              <p>
                {"gaming" in part
                  ? part.socket +
                    " · " +
                    part.cores +
                    " núcleos · " +
                    part.threads +
                    " hilos · " +
                    part.ram
                  : part.vram +
                    " GB " +
                    part.memType +
                    " · " +
                    part.bus +
                    " bits · " +
                    part.tbp +
                    " W"}
              </p>
              <p>
                Precio de lanzamiento · US$ {part.msrp}.{" "}
                {!quote(part.id, region) && part.note}
              </p>
              {quote(part.id, region) && <Market />}
              <Offer id={part.id} region={region} />
              <Link
                className="btn"
                href={
                  "/comparador?tipo=" +
                  result.kind +
                  "&pais=" +
                  region +
                  "&a=" +
                  part.id
                }
              >
                Comparar modelo →
              </Link>
            </>
          ) : result.variants?.length ? null : (
            <p>
              Interpretación del nombre. No encontramos una ficha exacta en el
              catálogo.
            </p>
          )}
        </article>
      ) : (
        <p>
          Escribe un modelo reconocido o elige uno de los ejemplos. Prueba sin
          el nombre del fabricante de la tarjeta.
        </p>
      )}
    </>
  );
}
