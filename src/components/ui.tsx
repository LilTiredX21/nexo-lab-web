import type { ReactNode } from "react";
import {
  amazonUrl,
  hasAffiliateConfig,
  mercadoLibreUrl,
} from "@/lib/affiliate";

export function Panel({
  title,
  badge,
  inverted,
  children,
}: {
  title: string;
  badge: string;
  inverted?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="panel fade-in">
      <div className="panel-bar">
        <span>{title}</span>
        <span className={`badge${inverted ? " inv" : ""}`}>{badge}</span>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

export function Bar({
  label,
  value,
  max,
  display,
  highlight,
}: {
  label: string;
  value: number;
  max: number;
  display: string;
  highlight?: boolean;
}) {
  const pct = Math.max(2, Math.min(100, (value / max) * 100));
  return (
    <div className="bar-row">
      <div className="bar-head">
        <span className={highlight ? "" : "muted"}>{label}</span>
        <span>{display}</span>
      </div>
      <div className={`bar${highlight ? " hi" : ""}`}>
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <span className="label">{label}</span>
      <b>{value}</b>
    </div>
  );
}

export function BuyLinks({
  id,
  query,
  streetUsd,
}: {
  id: string;
  query: string;
  streetUsd?: number;
}) {
  if (!hasAffiliateConfig()) {
    return (
      <div className="price-ref-row">
        <span className="price-pill">
          {streetUsd
            ? `REF. DIC 2026: ~${usd(streetUsd)} US`
            : "SOLO REFERENCIA TÉCNICA (SIN LINKS DE AFILIADO)"}
        </span>
      </div>
    );
  }
  return (
    <div className="buy">
      <a
        className="btn"
        href={amazonUrl(id, query)}
        target="_blank"
        rel="noopener noreferrer sponsored"
      >
        [ AMAZON ]
      </a>
      <a
        className="btn ghost"
        href={mercadoLibreUrl(id, query)}
        target="_blank"
        rel="noopener noreferrer sponsored"
      >
        [ MERCADO LIBRE ]
      </a>
    </div>
  );
}

export const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;
