"use client";
import { Poster } from "./Poster";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import { NexoMark } from "./NexoMark";
import { sections } from "./common";
import { CHANNEL_VIDEOS } from "@/data/videos";
import { SOURCES } from "@/data/sources";
const links = [
  ["Presupuestos", sections.builds],
  ["Comparar", sections.compare],
  ["Revisar mi PC", sections.check],
  ["Academia", sections.learn],
  ["Traductor", sections.decode],
  ["Videos", sections.videos],
  ["Mi PC", sections.saved],
];
const legacy: Record<string, string> = {
  presupuestos: sections.builds,
  builds: sections.builds,
  aprende: sections.learn,
  learn: sections.learn,
  glosario: sections.learn,
  decode: sections.decode,
  nomenclatura: sections.decode,
  check: sections.check,
  calc: sections.check,
  calculadora: sections.check,
  auditoria: sections.check,
  "regla-ram": sections.check,
  compare: sections.compare,
  comparar: sections.compare,
};
export function Nav() {
  const current = usePathname();
  useEffect(() => {
    function sync() {
      const url = new URL(location.href);
      const key = (
        url.hash.slice(1) ||
        url.searchParams.get("tab") ||
        ""
      ).toLowerCase();
      if (Object.hasOwn(legacy, key)) {
        url.pathname = legacy[key];
        url.hash = "";
        url.searchParams.delete("tab");
        if (key === "regla-ram" || url.searchParams.has("board"))
          url.searchParams.set("modo", "coste");
        location.replace(url.href);
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <header>
        <div className="wrap top">
          <Link href="/" className="brand">
            <NexoMark />
            NEXO LAB
          </Link>
          <nav aria-label="Principal">
            {links.map(([name, path]) => (
              <Link
                key={path}
                href={path}
                aria-current={current === path ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
          </nav>
          <details className="mobileNav">
            <summary>Menú</summary>
            <div>
              {links.slice(0, -1).map(([name, path]) => (
                <Link
                  key={path}
                  href={path}
                  aria-current={current === path ? "page" : undefined}
                  onClick={(e) =>
                    e.currentTarget.closest("details")?.removeAttribute("open")
                  }
                >
                  {name}
                </Link>
              ))}
            </div>
          </details>
          <Link className="saved" href={sections.saved}>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden
            >
              <path d="M6 3h12v18l-6-4-6 4z" />
            </svg>
            Mi PC
          </Link>
        </div>
      </header>
      <nav className="dock" aria-label="Accesos rápidos">
        {[
          ["Inicio", "/", "M3 11 12 3l9 8v10h-7v-7h-4v7H3Z"],
          ["Armar PC", "/presupuestos", "M3 4h18v13H3zM9 21h6m-3-4v4"],
          ["Comparar", "/comparador", "M3 7h17l-4-4M21 17H4l4 4"],
          [
            "Academia",
            "/academia",
            "M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14",
          ],
          ["Mi PC", "/mi-pc", "M5 3h14v18l-7-5-7 5Z"],
        ].map(([name, path, d]) => (
          <Link
            key={name}
            href={path}
            aria-current={current === path ? "page" : undefined}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d={d} />
            </svg>
            {name}
          </Link>
        ))}
      </nav>
    </>
  );
}
export function Tools() {
  return (
    <section className="block">
      <small className="accent">Herramientas Nexo</small>
      <h2>Resuelve tu próxima duda</h2>
      <div className="tools">
        {[
          [
            "Comparar piezas",
            "¿Qué cambia entre dos modelos?",
            sections.compare,
          ],
          ["Revisar mi PC", "¿Dónde conviene invertir?", sections.check],
          ["Academia", "¿Qué significa cada sigla?", sections.learn],
          ["Traductor", "¿Qué dice el nombre de tu GPU?", sections.decode],
        ].map(([title, sub, path]) => (
          <Link key={path} href={path} className="box">
            <em>↗</em>
            <h3>{title}</h3>
            <p>{sub}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Episodes() {
  return (
    <>
      <Link href="/videos/04" className="featureFilm">
        <span>
          <small>04 · Próximamente</small>
          <b>RTX 5060 Ti vs. RX 9060 XT</b>
        </span>
        <span>Ver precios y pruebas ↗</span>
      </Link>
      <div className="grid episodes">
        {CHANNEL_VIDEOS.map((v, i) => (
          <article className="box" key={v.id}>
            <Link
              href={"/videos/0" + (3 - i)}
              className="cover"
              aria-label={"Abrir " + v.title}
            >
              <Poster id={v.id} index={i} />
            </Link>
            <small>Guía 0{3 - i}</small>
            <h3>{v.title}</h3>
            <p>{v.summary}</p>
            <div className="actions">
              <Link className="btn" href={"/videos/0" + (3 - i)}>
                Abrir episodio
              </Link>
              <a
                className="videoLink"
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>▶</span> YouTube ↗
              </a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
export function Footer() {
  return (
    <footer className="wrap">
      <Link href="/metodologia">Cómo verificamos precios y rendimiento ↗</Link>
      <details>
        <summary>Fuentes y referencias · diciembre 2026</summary>
        <p>
          <Link href="/comparador#precios">
            Cinco gráficas · precios por país · 17 dic ↗
          </Link>
          . Las demás referencias de la guía corresponden al 8 dic. Las
          referencias regionales son orientativas y no garantizan stock ni
          equivalencia exacta.
        </p>
        {SOURCES.map((s, i) => (
          <p key={s.name}>
            {i === 1 ? (
              <b>{s.name}</b>
            ) : (
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.name} ↗
              </a>
            )}{" "}
            · {s.use}
          </p>
        ))}
      </details>
      <div className="row">
        <Link href="/" className="brand">
          <NexoMark /> NEXO LAB
        </Link>
        <a
          href="https://www.youtube.com/@nexolabco21"
          target="_blank"
          rel="noopener noreferrer"
        >
          Canal de YouTube ↗
        </a>
      </div>
    </footer>
  );
}
