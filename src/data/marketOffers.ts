import { gpuOffers, offerDate, offerFor, usdPrice } from "./gpuOffers";
import { markets, money, type Region } from "../lib/money";

type Listing = {
  cents: number;
  edition: string;
  seller: string;
  detail: string;
  url: string;
  soldOut?: boolean;
};
const local: Record<
  Exclude<Region, "US">,
  Record<keyof typeof gpuOffers, Listing>
> = {
  CO: {
    "rtx-5060": {
      cents: 186990000,
      edition: "Gigabyte Gaming OC",
      seller: "WolfTech",
      detail: "Con proveedor",
      url: "https://www.wolftech.com.co/producto/gigabyte-rtx-5060-8gb-gaming-oc-3-fan",
    },
    "rtx-5060-ti-8": {
      cents: 294900000,
      edition: "ASUS Dual OC",
      seller: "Speed Logic",
      detail: "",
      url: "https://speedlogic.com.co/tienda/tarjetas-graficas/nvidia/tarjeta-de-video-asus-geforce-rtx-5060ti-dual-oc-8-gigas/",
    },
    "rtx-5060-ti-16": {
      cents: 429900000,
      edition: "ASUS Dual OC",
      seller: "Tauret",
      detail: "IVA incluido",
      url: "https://tauretcomputadores.com/index.php/product/tarjeta-de-video-asus-geforce-rtx-5060-ti-dual-oc-gddr7-16gb",
    },
    "rx-9060-xt-8": {
      cents: 184990000,
      edition: "Gigabyte Gaming",
      seller: "Central Gaming",
      detail: "",
      url: "https://centralgaming.com.co/page/producto/tarjeta-grafica-gigabyte-amd-radeon-rx-9060-xt-gaming-8gb/",
    },
    "rx-9060-xt-16": {
      cents: 214990000,
      edition: "Gigabyte Gaming",
      seller: "Central Gaming",
      detail: "",
      url: "https://centralgaming.com.co/page/producto/tarjeta-grafica-gigabyte-amd-radeon-rx-9060-xt-gaming-16gb/",
    },
  },
  MX: {
    "rtx-5060": {
      cents: 1152900,
      edition: "Gigabyte Windforce MAX OC V2",
      seller: "Cyberpuerta",
      detail: "",
      url: "https://www.cyberpuerta.mx/Computo-Hardware/Componentes/Tarjetas-de-Video/Tarjeta-de-Video-Gigabyte-NVIDIA-GeForce-RTX-5060-WINDFORCE-MAX-V2-8GB-128-bit-GDDR7-PCI-Express-5-0-Min-550W.html",
    },
    "rtx-5060-ti-8": {
      cents: 1259900,
      edition: "ASUS Dual OC",
      seller: "DDTech",
      detail: "",
      url: "https://ddtech.mx/producto/tarjeta-de-video-asus-dual-rtx-5060-ti-8gb-oc-edition-8gb-gddr7-pci-express-gen-5-0-dual-rtx5060ti-o8g-rtxs50?id=17381",
    },
    "rtx-5060-ti-16": {
      cents: 1914900,
      edition: "ASUS Dual",
      seller: "Cyberpuerta",
      detail: "",
      url: "https://www.cyberpuerta.mx/Computo-Hardware/Componentes/Tarjetas-de-video/Tarjeta-de-Video-Asus-Nvidia-GeForce-RTX-5060-Ti-Dual-16GB-128-bit-GDDR7-PCI-Express-x16-5-0-Min-600W.html",
    },
    "rx-9060-xt-8": {
      cents: 899900,
      edition: "Gigabyte Gaming OC",
      seller: "DDTech",
      detail: "Agotada",
      url: "https://ddtech.mx/producto/tarjeta-de-video-gigabyte-rx-9060-xt-gaming-oc-8gb-gddr6-128-bit-displayport-hdmi-gv-r9060xtgaming-oc-8gd",
      soldOut: true,
    },
    "rx-9060-xt-16": {
      cents: 1435900,
      edition: "Gigabyte Gaming OC ICE",
      seller: "Cyberpuerta",
      detail: "",
      url: "https://www.cyberpuerta.mx/Computo-Hardware/Componentes/Tarjetas-de-Video/Tarjeta-de-Video-Gigabyte-AMD-Radeon-RX-9060-XT-16GB-128-bit-GDDR6-PCI-Express-5-0-Min-450W.html",
    },
  },
  AR: {
    "rtx-5060": {
      cents: 115354795,
      edition: "MSI Shadow 2X OC",
      seller: "Jazz PC",
      detail: "Transferencia",
      url: "https://jazzpc.com.ar/producto/placa-de-video-msi-nvidia-geforce-rtx-5060-shadow-2x-oc-8gb-gddr7-912-v537-038/",
    },
    "rtx-5060-ti-8": {
      cents: 148168270,
      edition: "ASUS T1 OC",
      seller: "Jazz PC",
      detail: "Transferencia",
      url: "https://jazzpc.com.ar/producto/placa-de-video-asus-nvidia-geforce-t1-rtx5060ti-08/",
    },
    "rtx-5060-ti-16": {
      cents: 199672330,
      edition: "ASUS Dual OC EVO",
      seller: "Jazz PC",
      detail: "Transferencia",
      url: "https://jazzpc.com.ar/producto/placa-de-video-asus-nvidia-geforce-dual-rtx5060ti-2/",
    },
    "rx-9060-xt-8": {
      cents: 109980000,
      edition: "Gigabyte Gaming OC",
      seller: "Full H4rd vía BuscaHard",
      detail: "17 dic · confirmar stock",
      url: "https://buscahard.com.ar/productos/167486",
    },
    "rx-9060-xt-16": {
      cents: 123800000,
      edition: "PowerColor Reaper",
      seller: "Space vía BuscaHard",
      detail: "16 dic · confirmar stock",
      url: "https://buscahard.com.ar/productos/150898",
    },
  },
  ES: {
    "rtx-5060": {
      cents: 61090,
      edition: "Gigabyte Windforce MAX OC V2",
      seller: "Neobyte",
      detail: "",
      url: "https://www.neobyte.es/gigabyte-geforce-rtx-5060-windforce-max-oc-v2-8gb-gddr7-dlss-45-tarjeta-grafica-39767.html",
    },
    "rtx-5060-ti-8": {
      cents: 65999,
      edition: "ASUS Dual OC",
      seller: "PcComponentes",
      detail: "",
      url: "https://www.pccomponentes.com/tarjeta-grafica-asus-dual-geforce-rtx-5060-ti-oc-edition-8gb-gddr7-reflex-2-rtx-ai-dlss4",
    },
    "rtx-5060-ti-16": {
      cents: 89899,
      edition: "ASUS Dual OC",
      seller: "Neobyte",
      detail: "",
      url: "https://www.neobyte.es/asus-dual-rtx-5060-ti-oc-16gb-gddr7-dlss4-tarjeta-grafica-28549.html",
    },
    "rx-9060-xt-8": {
      cents: 60306,
      edition: "Gigabyte Gaming OC",
      seller: "PcComponentes",
      detail: "",
      url: "https://www.pccomponentes.com/tarjeta-grafica-gigabyte-amd-radeon-rx-9060-xt-gaming-oc-8gb-gddr6-fsr-4",
    },
    "rx-9060-xt-16": {
      cents: 79999,
      edition: "Gigabyte Gaming OC",
      seller: "PcComponentes",
      detail: "",
      url: "https://www.pccomponentes.com/tarjeta-grafica-gigabyte-amd-radeon-rx-9060-xt-gaming-oc-16gb-gddr6-fsr-4",
    },
  },
};

export function price(cents: number, region: Region) {
  return region === "US" ? usdPrice(cents) : money(cents / 100, region);
}
export function quote(id: string, region: Region) {
  const base = offerFor(id);
  if (!base) return;
  const listing: Listing =
    region === "US" ? { ...base, detail: base.sku } : local[region][base.id];
  const indexed =
    region === "ES" ||
    region === "US" ||
    (region === "MX" && listing.seller === "DDTech");
  const aggregator = listing.seller.includes("BuscaHard");
  const evidence = indexed
    ? "Ficha indexada"
    : aggregator
      ? "Comparador de tiendas"
      : "Ficha directa";
  const status = listing.soldOut
    ? "Agotada"
    : indexed || aggregator
      ? "Confirmar stock"
      : listing.detail === "Con proveedor"
        ? "Con proveedor"
        : "Disponible al consultar";
  return {
    evidence,
    status,
    indexed,
    aggregator,
    ...listing,
    model: base.model,
    amount: price(listing.cents, region),
    source: [
      listing.seller,
      listing.detail,
      evidence,
      listing.soldOut ? "Agotada" : "",
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
export function priceTags(id: keyof typeof gpuOffers) {
  return (Object.keys(markets) as Region[]).map((region) => {
    const o = quote(id, region)!;
    return {
      region,
      label: [o.amount, o.edition, o.source, offerDate].join(" · "),
    };
  });
}
