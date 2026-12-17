import { gpuOffers, offerFor, offerDate, usdPrice } from "@/data/gpuOffers";
export function Offer({
  id,
  linkOnly = false,
}: {
  id: string;
  linkOnly?: boolean;
}) {
  const o = offerFor(id);
  if (!o) return null;
  return (
    <p className="gpuQuote">
      <a target="_blank" rel="noopener noreferrer" href={o.url}>
        {linkOnly ? "Ver " + o.sku : usdPrice(o.cents) + " · " + o.edition} ↗
      </a>
      {!linkOnly && (
        <small>
          EE. UU. · {offerDate} · {o.seller}
        </small>
      )}
    </p>
  );
}
export function QuoteList() {
  return (
    <section className="box" id="precios">
      <small className="accent">Nexo Lab / {offerDate}</small>
      <h2>Las cinco gráficas del video</h2>
      <p>
        Precios publicados en Newegg EE. UU., sin sumar impuestos ni envío. Cada
        enlace lleva a la ficha consultada. El precio y las existencias pueden
        cambiar.
      </p>
      <div className="gpuOffers">
        {Object.values(gpuOffers).map((o) => (
          <a href={o.url} key={o.id} target="_blank" rel="noopener noreferrer">
            <span>
              <b>{o.model}</b>
              <small>
                {o.edition} · {o.sku}
              </small>
              {o.seller !== "Newegg" && (
                <span className="warning">Vendedor externo · {o.seller}</span>
              )}
            </span>
            <strong>{usdPrice(o.cents)} ↗</strong>
          </a>
        ))}
      </div>
      <p>
        La diferencia entre las dos ASUS Dual es de{" "}
        {usdPrice(
          gpuOffers["rtx-5060-ti-16"].cents - gpuOffers["rtx-5060-ti-8"].cents,
        )}
        . Entre las dos tarjetas de 16 GB hay{" "}
        {usdPrice(
          gpuOffers["rtx-5060-ti-16"].cents - gpuOffers["rx-9060-xt-16"].cents,
        )}{" "}
        a favor de la Radeon.
      </p>
    </section>
  );
}
