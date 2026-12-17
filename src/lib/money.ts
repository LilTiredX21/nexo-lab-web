export const markets = {
  CO: { name: "Colombia", currency: "COP", rate: 3500 },
  MX: { name: "México", currency: "MXN", rate: 19.8 },
  AR: { name: "Argentina", currency: "ARS", rate: 1620 },
  ES: { name: "España", currency: "EUR", rate: null },
  US: { name: "EE. UU.", currency: "USD", rate: 1 },
};
export type Region = keyof typeof markets;
export function regionOf(v: string | null): Region {
  return v && Object.hasOwn(markets, v) ? (v as Region) : "CO";
}
export function money(n: number, m: Region) {
  return (
    new Intl.NumberFormat(
      m === "US"
        ? "en-US"
        : m === "MX"
          ? "es-MX"
          : m === "ES"
            ? "es-ES"
            : m === "AR"
              ? "es-AR"
              : "es-CO",
      {
        maximumFractionDigits: 2,
        minimumFractionDigits: m === "ES" || !Number.isInteger(n) ? 2 : 0,
      },
    ).format(n) +
    " " +
    markets[m].currency
  );
}
// A final group of three digits means thousands. Never silently accept stray signs or incomplete groups.
export function parseCost(raw: string, region?: Region) {
  if (
    (region && region !== "ES" && /€|EUR/i.test(raw)) ||
    (region === "ES" && raw.includes("$"))
  )
    return null;
  raw = raw.trim().replace(/^(?:€|EUR)\s*|\s*(?:€|EUR)$/i, "");
  const prefix = raw
    .trim()
    .match(/^(COP|ARS|MXN|USD|US)/i)?.[1]
    .toUpperCase();
  if (
    region &&
    prefix &&
    (prefix === "US" ? "USD" : prefix) !== markets[region].currency
  )
    return null;
  const s = raw.trim().replace(/^(?:COP|ARS|MXN|USD|US)?\s*\$?\s*/i, "");
  if (!/^\d[\d., ]*$/.test(s)) return null;
  const match = s.match(/([.,])(\d{1,2})$/);
  const whole = match ? s.slice(0, -match[0].length) : s;
  if (
    !/^\d+$/.test(whole) &&
    !/^[1-9]\d{0,2}([., ])\d{3}(?:\1\d{3})*$/.test(whole)
  )
    return null;
  if (match && whole.includes(match[1])) return null;
  const n = Number(whole.replace(/[., ]/g, "") + "." + (match?.[2] ?? "00"));
  return n > 0 && n < 1e12 ? n : null;
}
export function ratio(inputs: string[], region?: Region) {
  const [board, ram, gpu] = inputs.map((value) => parseCost(value, region));
  return board && ram && gpu ? Math.round((100 * (board + ram)) / gpu) : null;
}
