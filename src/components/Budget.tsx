import { useState } from "react";
import { type Region, money, parseCost } from "@/lib/money";
import { PriceField, useLocal, store } from "./common";
export type BudgetItem = {
  label: string;
  amount: number | null;
  source: string;
  alternatives: {
    name: string;
    cost: number;
    choice: number;
    source: string;
  }[];
};
export function Budget({
  items,
  region,
  apply,
  readonly,
}: {
  items: BudgetItem[];
  region: Region;
  apply: (choices: number[]) => void;
  readonly: boolean;
}) {
  const key = "limit:" + region;
  const raw = useLocal(key),
    limit = parseCost(raw, region);
  const [show, set] = useState(false);
  const [error, warn] = useState(false);
  const total = items.reduce((sum, i) => sum + (i.amount || 0), 0),
    pending = items.filter((i) => !i.amount).length;
  const fmt = (n: number) => money(Math.round(n * 100) / 100, region);
  const picks = items.map((i) =>
    i.amount
      ? i.alternatives
          .filter((a) => a.cost < i.amount!)
          .sort((a, b) => a.cost - b.cost)[0]
      : undefined,
  );
  const savings = items.reduce(
    (n, i, k) => n + (picks[k] ? i.amount! - picks[k]!.cost : 0),
    0,
  );
  return (
    <section className="planner">
      <div className="row break">
        <div>
          <h3>Tu presupuesto</h3>
          <p className="caption">
            Solo sumamos tus importes y la gráfica de referencia cuando esté
            disponible.
          </p>
        </div>
        <PriceField
          label="Presupuesto máximo"
          value={raw}
          region={region}
          onChange={(s) => warn(!store(key, s))}
        />
      </div>
      {error && (
        <p role="alert">
          Activa el almacenamiento local para guardar tu límite.
        </p>
      )}
      {limit && (
        <div aria-live="polite">
          <strong className={total > limit ? "warning" : "accent"}>
            {total > limit ? "Exceso de " : "Disponible · "}
            {fmt(Math.abs(limit - total))}
          </strong>{" "}
          · {pending ? pending + " piezas sin cotizar" : "7 piezas cotizadas"}
          <div className="allocation">
            {items.map((i) => (
              <i
                key={i.label}
                style={{
                  width: (100 * (i.amount || 0)) / Math.max(limit, total) + "%",
                }}
              />
            ))}
          </div>
          <div className="legend">
            {items.map((i) => (
              <span key={i.label}>
                {i.label}{" "}
                <b>
                  {i.amount
                    ? ((100 * i.amount) / limit).toLocaleString("es-CO", {
                        maximumFractionDigits: 1,
                      }) + " %"
                    : "—"}
                </b>
              </span>
            ))}
          </div>
        </div>
      )}
      {!readonly && (
        <button onClick={() => set(!show)} aria-expanded={show}>
          Optimizar mi presupuesto
        </button>
      )}
      {show && (
        <div className="optim">
          <p>
            Buscamos el menor coste entre las alternativas de esta lista con
            precio de tienda o introducido por ti. Revisa las prestaciones antes
            de cambiar.
          </p>
          {picks.map(
            (a, k) =>
              a && (
                <p key={k}>
                  {a.name} · {a.source} · {fmt(a.cost)}{" "}
                  <b className="accent">
                    Ahorras {fmt(items[k].amount! - a.cost)}
                  </b>
                </p>
              ),
          )}
          {savings > 0 ? (
            <>
              <p>
                Nuevo {pending ? "subtotal" : "total"} · {fmt(total - savings)}.{" "}
                {pending
                  ? "Reserva el ahorro para las piezas pendientes."
                  : limit && total - savings > limit
                    ? "El equipo aún supera tu límite."
                    : "Revisa la potencia de la fuente y la capacidad del SSD antes de reinvertir."}
              </p>
              <button
                className="primary"
                onClick={() => {
                  apply(picks.map((p) => p?.choice ?? -1));
                  set(false);
                }}
              >
                Aplicar ahorro de {fmt(savings)}
              </button>
            </>
          ) : (
            <p>
              Sin alternativas más económicas con precio comparable. Introduce
              cotizaciones para otras opciones y vuelve a comprobar.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
