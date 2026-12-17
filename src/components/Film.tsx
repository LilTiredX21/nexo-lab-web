"use client";
import { useState } from "react";
import Link from "next/link";
import { CHANNEL_VIDEOS } from "@/data/videos";
import { QuoteList } from "./GpuOffers";
import { useQuery, guide } from "./common";
import { Performance } from "./Performance";
const guides = [
  {
    title: "Cómo combinar procesador y gráfica",
    copy: "Compara el mismo equipo en dos resoluciones. Si el límite cambia con la resolución, revisa la gráfica antes de cambiar de plataforma.",
    url: "/auditor",
    action: "Revisar mi PC",
  },
  {
    title: "Tres piezas que frenan tu PC",
    copy: "Comprueba el riel de 12 V, la capacidad de la placa y la distribución de la RAM antes de gastar más en la gráfica.",
    url: "/guias/fuente-y-ram?tema=psu-12v",
    action: "Revisar fuente y memoria",
  },
  {
    title: "Tres presupuestos para jugar",
    copy: "En la configuración intermedia, compara el coste de mantener DDR4 con el de migrar a DDR5. Mira cuánto queda para la gráfica.",
    url: guide,
    action: "Personalizar las tres PC",
  },
  {
    title: "RTX 5060 Ti vs. RX 9060 XT",
    copy: "El mismo nombre puede esconder dos capacidades. Compara las versiones de 8 y 16 GB y comprueba cuánto cuesta el salto en tu país.",
    url: "/comparador",
    action: "Comparar las dos de 16 GB",
  },
];
export function Film({ number }: { number: number }) {
  const { region } = useQuery(),
    [playing, set] = useState(false);
  const info = guides[number - 1],
    video = CHANNEL_VIDEOS[3 - number];
  return (
    <>
      <div className="film">
        <div>
          <Link href="/videos">← Videos y guías</Link>
          <small className="accent">Episodio 0{number}</small>
          <h1>{info.title}</h1>
          <p>{info.copy}</p>
          <Link
            className="btn primary"
            href={
              info.url + (info.url.includes("?") ? "&" : "?") + "pais=" + region
            }
          >
            {info.action} ↗
          </Link>
        </div>
        {video ? (
          playing ? (
            <iframe
              title={info.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              src={
                "https://www.youtube-nocookie.com/embed/" +
                video.id +
                "?autoplay=1"
              }
            />
          ) : (
            <button className="playFilm" onClick={() => set(true)}>
              ▶ Reproducir episodio 0{number}
            </button>
          )
        ) : (
          <div className="playFilm">04 · Próximamente</div>
        )}
      </div>
      {video && (
        <p>
          <a href={video.url} target="_blank" rel="noreferrer">
            Ver en YouTube ↗
          </a>
        </p>
      )}
      {number !== 4 && (
        <>
          <h2>Equipo de referencia</h2>
          <p>
            Ejemplo interactivo de la guía de diciembre. Cambia las piezas en{" "}
            <Link href={guide + "?pais=" + region}>Presupuestos</Link>.
          </p>
          <Performance
            cpu="i5-14400f"
            gpu="rx-9060-xt-16"
            ram={32}
            res="1440p"
            tier={1}
            board="B760M"
            memory="DDR4"
            power="750W"
          />
        </>
      )}
      {number === 4 && (
        <div className="verdict">
          <small>Dragon Age · The Veilguard</small>
          <h3>RTX 5060 Ti · 8 GB frente a 16 GB</h3>
          <p>
            Con calidad Ultra a 1440p y reescalado en calidad, la versión de 8
            GB mostró tirones en esta prueba exigente para la memoria.{" "}
            <a href="https://www.techspot.com/review/3018-best-of-the-worst-8gb-gpu/">
              Ver prueba de TechSpot ↗
            </a>
          </p>
        </div>
      )}
      {number !== 4 && <h2>Precios del episodio 04</h2>}
      <QuoteList region={region} />
    </>
  );
}
