import { gpuOffers, offerDate } from "@/data/gpuOffers";
import { price, quote } from "@/data/marketOffers";
import { markets, type Region } from "@/lib/money";
import { Market } from "./common";

export function Offer({
  id,
  region,
  linkOnly = false,
}: {
  id: string;
  region: Region;
  linkOnly?: boolean;
}) {
  const o = quote(id, region);
  if (!o) return null;
  return (
    <p className="gpuQuote">
      <a target="_blank" rel="noopener noreferrer" href={o.url}>
        {linkOnly ? "Ver ficha en " + o.seller : o.amount + " · " + o.edition} ↗
      </a>
      {!linkOnly && (
        <small>
          {markets[region].name} · {offerDate} · {o.source}
        </small>
      )}
    </p>
  );
}

import { Report } from "./Report";
import { useQuery } from "./common";
import Image from "next/image";
import { otherStores } from "@/data/otherStores";
import { GPUS } from "@/data/gpus";
import { gpuFps, type Resolution } from "@/lib/estimate";

export function Product({ id }: { id: string }) {
  const file = id.replace(/-(8|16)$/, "");
  if (!Object.hasOwn(gpuOffers, id) && file !== "rx-9070-xt") return null;
  return (
    <span className={"product pic-" + file}>
      <Image
        src={
          file === "rtx-5060"
            ? "/parts/rtx-5060-wolftech.webp"
            : "/parts/" + file + ".png"
        }
        width={400}
        height={400}
        sizes="280px"
        alt=""
      />
    </span>
  );
}
export function Verdict({
  a,
  b,
  region,
  res,
}: {
  a: string;
  b: string;
  region: Region;
  res: Resolution;
}) {
  const one = quote(a, region),
    two = quote(b, region);
  if (!one || !two) return null;
  if (one.soldOut || two.soldOut)
    return (
      <p className="warning">
        Una referencia está agotada. Introduce tus precios para evaluar las
        ofertas disponibles.
      </p>
    );
  if (/confirmar/i.test(one.detail + " " + two.detail))
    return (
      <p className="warning">
        Confirma los precios y las existencias antes de comparar estas
        referencias. Puedes introducir tus propias cotizaciones.
      </p>
    );
  const score = (id: string, cents: number) =>
    gpuFps(GPUS.find((g) => g.id === id)!, res) / cents;
  const x = score(a, one.cents),
    y = score(b, two.cents),
    gap = Math.round((Math.max(x, y) / Math.min(x, y) - 1) * 100);
  return (
    <div className="verdict">
      <small>Recomendación NEXO · {res}</small>
      <h3>
        {gap < 3
          ? "Rendimiento por precio similar"
          : (x > y ? one : two).model +
            " · " +
            gap +
            " % más FPS por " +
            (region === "ES" ? "euro" : region === "US" ? "dólar" : "peso")}
      </h3>
      {one.cents !== two.cents && (
        <p>
          {(one.cents < two.cents ? one : two).model} cuesta{" "}
          <b>{price(Math.abs(one.cents - two.cents), region)} menos</b>.
        </p>
      )}
      <p className="caption">
        Estimación con los FPS de catálogo y los precios de referencia.{" "}
        {(one.indexed || two.indexed) && "Comparación con fichas indexadas."}{" "}
        Verifica disponibilidad, envío y forma de pago.
      </p>
    </div>
  );
}
export function QuoteList({
  region,
  summary = false,
}: {
  region: Region;
  summary?: boolean;
}) {
  const { update } = useQuery();
  return (
    <section className="box" id="precios">
      <small className="accent">
        {markets[region].name} / Consulta del {offerDate}
      </small>
      <div className="row break">
        <h2>Las cinco gráficas del video</h2>
        <Market label="País de las ofertas" />
      </div>
      <p className="caption">
        Precios publicados en {markets[region].currency}. Fotos de referencia.
        Las fichas indexadas pueden estar desactualizadas. Comprueba el precio
        final y las existencias en la tienda.{" "}
        {region === "AR" && "Las cuotas pueden costar más."}
        {region === "US" && "Sin impuestos ni envío."}
      </p>
      <div className="shelf">
        {Object.keys(gpuOffers).map((id) => {
          const o = quote(id, region)!,
            [name, vram] = o.model.split(" · ");
          const others = otherStores.filter(
            (t) => t.id === id && t.region === region,
          );
          const target =
            id === "rtx-5060-ti-16"
              ? "rx-9060-xt-16"
              : id === "rx-9060-xt-16"
                ? "rtx-5060-ti-16"
                : id === "rtx-5060"
                  ? "rtx-5060-ti-8"
                  : id.replace(/-8$/, "-16");
          const status = o.status;
          return (
            <article className="listing" key={id}>
              <Product id={id} />
              <div className="model">
                <b>{name}</b>{" "}
                <span
                  className={"capacity " + (vram === "16 GB" ? "large" : "")}
                >
                  {vram}
                </span>
                <p>
                  {o.edition} · {o.seller}
                </p>
                <p>
                  {o.evidence} · {offerDate}
                </p>{" "}
                {o.detail && o.detail !== status && <p>{o.detail}</p>}
              </div>
              <div className="offerCost">
                <strong>{o.amount}</strong>
                <p
                  className={
                    status.startsWith("Disponible") ? "accent" : "warning"
                  }
                >
                  {status}
                </p>
              </div>
              <div className="shop">
                <a
                  className="btn"
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {o.soldOut ? "Ver ficha" : "Ver tienda"} ↗
                </a>
                <a
                  onClick={(event) => {
                    if (
                      location.pathname !== "/comparador" ||
                      event.ctrlKey ||
                      event.metaKey ||
                      event.shiftKey ||
                      event.altKey
                    )
                      return;
                    event.preventDefault();
                    update({ a: id, b: target, tipo: "GPU", pais: region });
                    location.hash = "duelo";
                    document.getElementById("duelo")?.scrollIntoView();
                  }}
                  className="btn"
                  href={
                    "/comparador?pais=" +
                    region +
                    "&a=" +
                    id +
                    "&b=" +
                    target +
                    "#duelo"
                  }
                >
                  Comparar
                </a>
              </div>
              <Report
                key={region + id}
                id={id}
                seller={o.seller}
                region={region}
                url={o.url}
              />
              {others.length > 0 && (
                <details>
                  <summary>Otra tienda · {others[0].seller}</summary>
                  {others.map((t) => (
                    <div key={t.url}>
                      <a href={t.url} target="_blank" rel="noopener noreferrer">
                        {t.seller} · {t.edition} · {offerDate} ·{" "}
                        {price(t.cents, region)} ↗
                      </a>
                      <Report
                        region={region}
                        id={id}
                        seller={t.seller}
                        url={t.url}
                      />
                    </div>
                  ))}
                </details>
              )}
            </article>
          );
        })}
      </div>
      {summary && (
        <Verdict
          a="rx-9060-xt-16"
          b="rtx-5060-ti-16"
          region={region}
          res="1440p"
        />
      )}
    </section>
  );
}
