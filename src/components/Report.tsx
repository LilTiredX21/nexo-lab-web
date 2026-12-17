"use client";
import { useState } from "react";
import { markets, type Region } from "@/lib/money";
import { reasons } from "@/lib/report";

export function Report({
  id,
  region,
  url,
  seller,
}: {
  id: string;
  region: Region;
  url: string;
  seller: string;
}) {
  const [reason, setReason] = useState<string>(reasons[0]);
  const [price, setPrice] = useState("");
  const [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [done, finish] = useState(false);
  return (
    <details className="report">
      <summary>Reportar precio incorrecto</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          wait(true);
          say("");
          try {
            const r = await fetch("/api/reportes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ region, id, url, reason, price }),
            });
            const result = await r.json();
            if (!r.ok) {
              say(result.error);
              return;
            }
            finish(true);
            say(
              (result.duplicate
                ? "Ya tenemos este aviso"
                : "Reporte recibido") +
                " · " +
                result.ticket.slice(0, 8).toUpperCase() +
                ". NEXO LAB revisará la ficha.",
            );
          } catch {
            say("No pudimos confirmar el envío. Vuelve a intentarlo.");
          } finally {
            wait(false);
          }
        }}
      >
        {!done && (
          <>
            <p>
              {seller} · {markets[region].name}. El reporte se revisa antes de
              modificar el precio. No pedimos datos de contacto.
            </p>
            <label>
              ¿Qué encontraste?
              <select
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setPrice("");
                  say("");
                }}
              >
                {reasons.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            {reason === reasons[0] && (
              <label>
                Precio que viste en {markets[region].currency}
                <input
                  required
                  inputMode="decimal"
                  maxLength={32}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Importe sin envío"
                />
              </label>
            )}
            <button disabled={busy} className="primary">
              {busy ? "Enviando…" : "Enviar a NEXO LAB"}
            </button>
          </>
        )}
        <p role="status" className={done ? "accent" : "warning"}>
          {msg}
        </p>
      </form>
    </details>
  );
}
