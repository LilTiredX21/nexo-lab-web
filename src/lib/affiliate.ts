/**
 * Enlaces de afiliado — Nexo Lab
 *
 * 1. Amazon: pon tu "Tracking ID" de Amazon Afiliados en la variable de entorno
 *    NEXT_PUBLIC_AMAZON_TAG (ej. nexolab-20). Sin ella, los enlaces funcionan igual pero sin comisión.
 * 2. Mercado Libre: su programa genera enlaces cortos por producto. Pégalos en
 *    CUSTOM_LINKS (clave = id del catálogo). Sin enlace propio se usa una búsqueda normal.
 */

const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG ?? "";
const ML_DOMAIN = process.env.NEXT_PUBLIC_ML_DOMAIN ?? "listado.mercadolibre.com.co";

type CustomLinks = Partial<Record<string, { amazon?: string; mercadolibre?: string }>>;

export const CUSTOM_LINKS: CustomLinks = {
  // "rtx-5070": { mercadolibre: "https://mercadolibre.com/sec/XXXXXXX" },
};

const slug = (q: string) =>
  q
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function amazonUrl(id: string, query: string) {
  const custom = CUSTOM_LINKS[id]?.amazon;
  if (custom) return custom;
  const tag = AMAZON_TAG ? `&tag=${encodeURIComponent(AMAZON_TAG)}` : "";
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}${tag}`;
}

export function mercadoLibreUrl(id: string, query: string) {
  const custom = CUSTOM_LINKS[id]?.mercadolibre;
  if (custom) return custom;
  return `https://${ML_DOMAIN}/${slug(query)}`;
}

export const hasAffiliateConfig = () =>
  AMAZON_TAG.length > 0 || Object.keys(CUSTOM_LINKS).length > 0;
