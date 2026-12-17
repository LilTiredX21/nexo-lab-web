import type { Region } from "./money";
export const reasons = [
  "Precio diferente",
  "Producto agotado",
  "Disponible de nuevo",
  "Enlace roto",
  "Modelo o memoria incorrectos",
] as const;
export const states = ["pendiente", "revisado", "descartado"] as const;
export type ReportRow = {
  ticket: string;
  created: number;
  market: Region;
  model: string;
  seller: string;
  url: string;
  reason: string;
  previous: number;
  observed: number | null;
  state: (typeof states)[number];
  reviewed: number | null;
};
