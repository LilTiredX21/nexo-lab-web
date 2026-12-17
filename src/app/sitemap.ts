import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/meta";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/presupuestos",
    "/comparador",
    "/auditor",
    "/academia",
    "/traductor",
    "/videos",
    "/guias/fuente-y-ram",
    "/guias/pc-gamer-diciembre-2026",
    "/guias/procesador-y-grafica",
    "/guias/ram-y-grafica",
    "/videos/01",
    "/videos/02",
    "/videos/03",
    "/videos/04",
    "/metodologia",
  ].map((path) => ({ url: siteOrigin + path }));
}
