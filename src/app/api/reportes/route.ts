import { timingSafeEqual } from "node:crypto";
import { quote } from "@/data/marketOffers";
import { otherStores } from "@/data/otherStores";
import { markets, parseCost, type Region } from "@/lib/money";
import { reasons, states } from "@/lib/report";
import { submit, readReports, review } from "@/lib/reportStore";
const send = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const failed = () =>
  send(
    {
      error: "No se pudo guardar o consultar el reporte. Inténtalo más tarde.",
    },
    503,
  );
const invalid = () =>
  send({ error: "Revisa la referencia, el motivo y el importe." }, 400);
function admin(req: Request) {
  const secret = process.env.NEXO_REPORTS_KEY;
  if (!secret || secret.length < 32) return false;
  const a = Buffer.from(req.headers.get("authorization") || ""),
    b = Buffer.from("Bearer " + secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
async function input(req: Request) {
  if (
    req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return;
  const length = Number(req.headers.get("content-length"));
  if (!length || length > 2048) return;
  return req.json().catch(() => null);
}
export async function POST(req: Request) {
  const data = await input(req);
  if (
    !data ||
    typeof data.region !== "string" ||
    !Object.hasOwn(markets, data.region) ||
    typeof data.id !== "string" ||
    !reasons.includes(data.reason) ||
    typeof data.price !== "string" ||
    data.price.length > 32
  )
    return invalid();
  const region = data.region as Region;
  const main = quote(data.id, region);
  if (!main) return invalid();
  const item =
    main.url === data.url
      ? main
      : otherStores.find(
          (o) => o.region === region && o.id === data.id && o.url === data.url,
        );
  if (!item) return invalid();
  const amount = parseCost(data.price, region);
  const observed = amount ? Math.round(amount * 100) : null;
  if (
    data.reason === reasons[0] &&
    (!observed || observed === item.cents || observed > item.cents * 100)
  )
    return invalid();
  if (data.reason !== reasons[0] && data.price !== "") return invalid();
  try {
    const result = submit({
      market: region,
      model: main.model,
      seller: item.seller,
      url: item.url,
      reason: data.reason,
      previous: item.cents,
      observed,
    });
    return result
      ? send(result, result.duplicate ? 200 : 201)
      : send({ error: "Hay muchos reportes. Inténtalo más tarde." }, 429);
  } catch {
    return failed();
  }
}
export async function GET(req: Request) {
  if (!admin(req)) return send({ error: "Acceso restringido" }, 401);
  const params = new URL(req.url).searchParams;
  const state = params.get("estado") || "pendiente",
    page = Number(params.get("pagina") || 0);
  if (
    !states.some((s) => s === state) ||
    !Number.isSafeInteger(page) ||
    page < 0 ||
    page > 100000
  )
    return invalid();
  try {
    return send(readReports(state, page));
  } catch {
    return failed();
  }
}
export async function PATCH(req: Request) {
  if (!admin(req)) return send({ error: "Acceso restringido" }, 401);
  const data = await input(req);
  if (!data || typeof data.ticket !== "string" || !states.includes(data.state))
    return invalid();
  try {
    const result = review(data.state, data.ticket);
    return result.changes
      ? send({ ok: true })
      : send({ error: "Reporte no encontrado" }, 404);
  } catch {
    return failed();
  }
}
