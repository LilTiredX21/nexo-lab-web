"use client";
import { useState } from "react";
import { states, type ReportRow } from "@/lib/report";
import { money, markets } from "@/lib/money";
export function Inbox() {
  const [key, auth] = useState(""),
    [active, enter] = useState(false);
  const [rows, list] = useState<ReportRow[]>([]),
    [counts, count] = useState<Record<string, number>>({});
  const [state, tab] = useState<string>(states[0]),
    [page, go] = useState(0);
  const [err, say] = useState(""),
    [busy, wait] = useState(false);
  async function load(
    filter = state,
    n = page,
    change?: { ticket: string; state: string },
  ) {
    wait(true);
    say("");
    const headers = {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    };
    try {
      if (change) {
        const updated = await fetch("/api/reportes", {
          method: "PATCH",
          headers,
          body: JSON.stringify(change),
        });
        if (!updated.ok) throw Error();
      }
      const r = await fetch("/api/reportes?estado=" + filter + "&pagina=" + n, {
        headers,
        cache: "no-store",
      });
      if (r.status === 401) {
        enter(false);
        say("Clave incorrecta o sin configurar.");
        return;
      }
      if (!r.ok) throw Error();
      const data = await r.json();
      list(data.rows);
      count(
        Object.fromEntries(
          data.counts.map((c: { state: string; n: number }) => [c.state, c.n]),
        ),
      );
      go(n);
      tab(filter);
      enter(true);
    } catch {
      say("No se pudo consultar la bandeja. Vuelve a cargarla.");
    } finally {
      wait(false);
    }
  }
  return (
    <article className="explain">
      <small className="accent">Área privada</small>
      <h1>Reportes de precios</h1>
      {!active ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <label>
            Clave de administración
            <input
              type="password"
              autoComplete="current-password"
              required
              value={key}
              onChange={(e) => auth(e.target.value.trim())}
            />
          </label>
          <button disabled={busy} className="primary">
            Abrir bandeja
          </button>
        </form>
      ) : (
        <>
          <p>
            Comprueba cada enlace antes de actualizar el catálogo. Cambiar el
            estado solo organiza esta bandeja.
          </p>
          <div className="actions">
            {states.map((s, i) => (
              <button
                key={s}
                disabled={busy}
                aria-pressed={s === state}
                onClick={() => load(s, 0)}
              >
                {["Pendientes", "Revisados", "Descartados"][i]} ·{" "}
                {counts[s] || 0}
              </button>
            ))}
            <button disabled={busy} onClick={() => load()}>
              Actualizar
            </button>
            <button
              disabled={busy}
              onClick={() => {
                auth("");
                list([]);
                enter(false);
                say("");
                tab("pendiente");
                go(0);
              }}
            >
              Cerrar sesión
            </button>
          </div>
          {!rows.length && <p>No hay reportes en esta vista.</p>}
          {rows.map((r) => (
            <section className="box" key={r.ticket}>
              <small>
                {r.ticket.slice(0, 8).toUpperCase()} ·{" "}
                {new Date(r.created).toLocaleString("es-CO")} ·{" "}
                {markets[r.market].name}
              </small>
              <h2>{r.model}</h2>
              <p>
                {r.reason} ·{" "}
                <a href={r.url} rel="noreferrer" target="_blank">
                  {r.seller} ↗
                </a>
              </p>
              <p>
                Publicado · {money(r.previous / 100, r.market)}{" "}
                {r.observed && (
                  <b className="accent">
                    {" "}
                    / Reportado · {money(r.observed / 100, r.market)}
                  </b>
                )}
              </p>
              <div className="actions">
                {states
                  .filter((s) => s !== state)
                  .map((s) => (
                    <button
                      key={s}
                      disabled={busy}
                      onClick={() =>
                        load(
                          state,
                          rows.length === 1 ? Math.max(0, page - 1) : page,
                          { ticket: r.ticket, state: s },
                        )
                      }
                    >
                      {s === "pendiente"
                        ? "Reabrir"
                        : s === "revisado"
                          ? "Marcar revisado"
                          : "Descartar"}
                    </button>
                  ))}
              </div>
            </section>
          ))}
          {page > 0 && (
            <button disabled={busy} onClick={() => load(state, page - 1)}>
              Anterior
            </button>
          )}
          {(page + 1) * 25 < counts[state] && (
            <button disabled={busy} onClick={() => load(state, page + 1)}>
              Siguiente
            </button>
          )}
        </>
      )}
      <p className="warning" role="alert">
        {err}
      </p>
    </article>
  );
}
