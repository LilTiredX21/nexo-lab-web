import {gpuOffers} from "./gpuOffers"
/**
 * Catálogo de GPUs — Nexo Lab (base del 8 dic 2026, cinco precios revisados el 17 dic)
 *
 * fps1440: promedio aproximado de FPS a 1440p Ultra, rasterizado nativo (sin reescalado ni
 * generación de fotogramas), en la escala de Tom's Hardware GPU Benchmarks Hierarchy.
 * streetUsd: precio de referencia verificado en dic 2026 (ver gpuOffers para las cinco fichas de Newegg).
 */

export type Brand = "NVIDIA" | "AMD" | "Intel";

export type Upscaler =
  | "DLSS 4 + MFG"
  | "DLSS 3 + FG"
  | "DLSS 2"
  | "FSR 4"
  | "FSR 3.1"
  | "XeSS 2"
  | "XeSS 1"
  | "FSR 1 (driver)";

export type Gpu = {
  id: string;
  name: string;
  brand: Brand;
  family: string;
  year: number;
  vram: number;
  bus: number;
  memType: string;
  tbp: number;
  msrp: number;
  streetUsd?: number;
  fps1440: number;
  measured: boolean;
  upscaler: Upscaler;
  rtTier: 1 | 2 | 3 | 4 | 5;
  note?: string;
};

export const GPUS: Gpu[] = [
  // ── NVIDIA RTX 50 (Blackwell)
  { id: "rtx-5090", name: "RTX 5090", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 32, bus: 512, memType: "GDDR7", tbp: 575, msrp: 1999, fps1440: 167.3, measured: true, upscaler: "DLSS 4 + MFG", rtTier: 5 },
  { id: "rtx-5080", name: "RTX 5080", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 16, bus: 256, memType: "GDDR7", tbp: 360, msrp: 999, fps1440: 128.3, measured: true, upscaler: "DLSS 4 + MFG", rtTier: 5 },
  { id: "rtx-5070-ti", name: "RTX 5070 Ti", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 16, bus: 256, memType: "GDDR7", tbp: 300, msrp: 749, fps1440: 116.8, measured: true, upscaler: "DLSS 4 + MFG", rtTier: 4 },
  { id: "rtx-5070", name: "RTX 5070", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 12, bus: 192, memType: "GDDR7", tbp: 250, msrp: 549, streetUsd: 1078, fps1440: 96, measured: true, upscaler: "DLSS 4 + MFG", rtTier: 4, note: "80–110+ FPS en 1440p; en dic 2026 ronda ~$1,078 US / $4.76M–$4.90M COP." },
  { id: "rtx-5060-ti-16", name: "RTX 5060 Ti 16GB", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 16, bus: 128, memType: "GDDR7", tbp: 180, msrp: 429, streetUsd: gpuOffers["rtx-5060-ti-16"].cents / 100, fps1440: 73, measured: true, upscaler: "DLSS 4 + MFG", rtTier: 3, note: gpuOffers["rtx-5060-ti-16"].edition+" · "+gpuOffers["rtx-5060-ti-16"].sku },
  { id: "rtx-5060-ti-8", name: "RTX 5060 Ti 8GB", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 8, bus: 128, memType: "GDDR7", tbp: 180, msrp: 379, streetUsd: gpuOffers["rtx-5060-ti-8"].cents / 100, fps1440: 66, measured: false, upscaler: "DLSS 4 + MFG", rtTier: 3, note: gpuOffers["rtx-5060-ti-8"].edition+" · "+gpuOffers["rtx-5060-ti-8"].sku },
  { id: "rtx-5060", name: "RTX 5060", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 8, bus: 128, memType: "GDDR7", tbp: 145, msrp: 299, streetUsd: gpuOffers["rtx-5060"].cents / 100, fps1440: 55, measured: false, upscaler: "DLSS 4 + MFG", rtTier: 3, note: gpuOffers["rtx-5060"].edition+" · "+gpuOffers["rtx-5060"].sku },
  { id: "rtx-5050", name: "RTX 5050", brand: "NVIDIA", family: "RTX 50", year: 2025, vram: 8, bus: 128, memType: "GDDR6", tbp: 130, msrp: 249, streetUsd: 450, fps1440: 42, measured: false, upscaler: "DLSS 4 + MFG", rtTier: 2, note: "Entrada 1080p 60+ FPS con DLSS 4 ($450 US / $1.70M COP en Colombia). Conviene CPU PCIe 4.0." },

  // ── NVIDIA RTX 40 (Ada)
  { id: "rtx-4070-super", name: "RTX 4070 Super", brand: "NVIDIA", family: "RTX 40", year: 2024, vram: 12, bus: 192, memType: "GDDR6X", tbp: 220, msrp: 599, fps1440: 91.2, measured: true, upscaler: "DLSS 3 + FG", rtTier: 4 },
  { id: "rtx-4070", name: "RTX 4070", brand: "NVIDIA", family: "RTX 40", year: 2023, vram: 12, bus: 192, memType: "GDDR6X", tbp: 200, msrp: 549, fps1440: 76, measured: false, upscaler: "DLSS 3 + FG", rtTier: 4 },
  { id: "rtx-4060-ti-8", name: "RTX 4060 Ti 8GB", brand: "NVIDIA", family: "RTX 40", year: 2023, vram: 8, bus: 128, memType: "GDDR6", tbp: 160, msrp: 399, fps1440: 57, measured: false, upscaler: "DLSS 3 + FG", rtTier: 3 },
  { id: "rtx-4060", name: "RTX 4060", brand: "NVIDIA", family: "RTX 40", year: 2023, vram: 8, bus: 128, memType: "GDDR6", tbp: 115, msrp: 299, streetUsd: 340, fps1440: 45, measured: false, upscaler: "DLSS 3 + FG", rtTier: 3 },

  // ── NVIDIA RTX 30 / GTX 16 (mercado nuevo remanente y segunda mano)
  { id: "rtx-3080", name: "RTX 3080 10GB (Usada)", brand: "NVIDIA", family: "RTX 30", year: 2020, vram: 10, bus: 320, memType: "GDDR6X", tbp: 320, msrp: 699, streetUsd: 450, fps1440: 76, measured: false, upscaler: "DLSS 2", rtTier: 3, note: "Opción de segunda mano ($400–$500 US). Requiere buena fuente de 750W." },
  { id: "rtx-3070", name: "RTX 3070 (Usada)", brand: "NVIDIA", family: "RTX 30", year: 2020, vram: 8, bus: 256, memType: "GDDR6", tbp: 220, msrp: 499, streetUsd: 330, fps1440: 57, measured: false, upscaler: "DLSS 2", rtTier: 3, note: "En segunda mano ronda $280–$380 US (~$1.3M–$1.4M COP en tiendas con garantía como Impulso Gamer)." },
  { id: "rtx-3060-ti", name: "RTX 3060 Ti", brand: "NVIDIA", family: "RTX 30", year: 2020, vram: 8, bus: 256, memType: "GDDR6", tbp: 200, msrp: 399, fps1440: 51, measured: false, upscaler: "DLSS 2", rtTier: 3 },
  { id: "rtx-3060", name: "RTX 3060 12GB", brand: "NVIDIA", family: "RTX 30", year: 2021, vram: 12, bus: 192, memType: "GDDR6", tbp: 170, msrp: 329, streetUsd: 400, fps1440: 38, measured: false, upscaler: "DLSS 2", rtTier: 2, note: "$400 nueva en Amazon US · ~$250–$350 usada. Sus 12 GB ayudan en texturas 1080p." },
  { id: "gtx-1660-super", name: "GTX 1660 Super", brand: "NVIDIA", family: "GTX 16", year: 2019, vram: 6, bus: 192, memType: "GDDR6", tbp: 125, msrp: 229, fps1440: 25, measured: false, upscaler: "FSR 1 (driver)", rtTier: 1, note: "Sin núcleos RT ni DLSS." },

  // ── AMD RX 9000 (RDNA 4)
  { id: "rx-9070-xt", name: "RX 9070 XT", brand: "AMD", family: "RX 9000", year: 2025, vram: 16, bus: 256, memType: "GDDR6", tbp: 304, msrp: 599, streetUsd: 1045, fps1440: 116.5, measured: true, upscaler: "FSR 4", rtTier: 4, note: "En dic 2026 ronda $1,045 US (más barata en Amazon US que la RTX 5070 y con 16 GB VRAM)." },
  { id: "rx-9070", name: "RX 9070", brand: "AMD", family: "RX 9000", year: 2025, vram: 16, bus: 256, memType: "GDDR6", tbp: 220, msrp: 549, fps1440: 104, measured: true, upscaler: "FSR 4", rtTier: 4 },
  { id: "rx-9060-xt-16", name: "RX 9060 XT 16GB", brand: "AMD", family: "RX 9000", year: 2025, vram: 16, bus: 128, memType: "GDDR6", tbp: 160, msrp: 349, streetUsd: gpuOffers["rx-9060-xt-16"].cents / 100, fps1440: 67, measured: true, upscaler: "FSR 4", rtTier: 3, note: gpuOffers["rx-9060-xt-16"].edition+" · "+gpuOffers["rx-9060-xt-16"].sku },
  { id: "rx-9060-xt-8", name: "RX 9060 XT 8GB", brand: "AMD", family: "RX 9000", year: 2025, vram: 8, bus: 128, memType: "GDDR6", tbp: 150, msrp: 299, streetUsd: gpuOffers["rx-9060-xt-8"].cents / 100, fps1440: 61, measured: false, upscaler: "FSR 4", rtTier: 3, note: gpuOffers["rx-9060-xt-8"].edition+" · "+gpuOffers["rx-9060-xt-8"].sku },

  // ── AMD RX 7000 (RDNA 3)
  { id: "rx-7800-xt", name: "RX 7800 XT", brand: "AMD", family: "RX 7000", year: 2023, vram: 16, bus: 256, memType: "GDDR6", tbp: 263, msrp: 499, fps1440: 84.7, measured: true, upscaler: "FSR 3.1", rtTier: 3 },
  { id: "rx-7700-xt", name: "RX 7700 XT", brand: "AMD", family: "RX 7000", year: 2023, vram: 12, bus: 192, memType: "GDDR6", tbp: 245, msrp: 449, fps1440: 79, measured: false, upscaler: "FSR 3.1", rtTier: 3 },
  { id: "rx-7600", name: "RX 7600", brand: "AMD", family: "RX 7000", year: 2023, vram: 8, bus: 128, memType: "GDDR6", tbp: 165, msrp: 269, streetUsd: 388, fps1440: 42, measured: false, upscaler: "FSR 3.1", rtTier: 2 },

  // ── AMD RX 6000 / RX 500
  { id: "rx-6800-xt", name: "RX 6800 XT 16GB (Usada)", brand: "AMD", family: "RX 6000", year: 2020, vram: 16, bus: 256, memType: "GDDR6", tbp: 300, msrp: 649, streetUsd: 430, fps1440: 78, measured: false, upscaler: "FSR 3.1", rtTier: 2, note: "Joya de segunda mano ($380–$480 US): 16 GB de VRAM y potencia 1440p muy superior a GPUs nuevas de $500." },
  { id: "rx-6700-xt", name: "RX 6700 XT 12GB (Usada)", brand: "AMD", family: "RX 6000", year: 2021, vram: 12, bus: 192, memType: "GDDR6", tbp: 230, msrp: 479, streetUsd: 330, fps1440: 54, measured: false, upscaler: "FSR 3.1", rtTier: 2, note: "Potencia bruta nivel PS5 con 12 GB de VRAM en mercado usado ($270–$380 US)." },
  { id: "rx-6650-xt", name: "RX 6650 XT", brand: "AMD", family: "RX 6000", year: 2022, vram: 8, bus: 128, memType: "GDDR6", tbp: 180, msrp: 399, fps1440: 41, measured: false, upscaler: "FSR 3.1", rtTier: 2 },
  { id: "rx-6600-xt", name: "RX 6600 XT", brand: "AMD", family: "RX 6000", year: 2021, vram: 8, bus: 128, memType: "GDDR6", tbp: 160, msrp: 379, streetUsd: 240, fps1440: 39, measured: false, upscaler: "FSR 3.1", rtTier: 2, note: "En oferta puntual nueva ($240 US) es la puerta más barata nueva para 1080p 60+ FPS." },
  { id: "rx-6600", name: "RX 6600", brand: "AMD", family: "RX 6000", year: 2021, vram: 8, bus: 128, memType: "GDDR6", tbp: 132, msrp: 329, streetUsd: 180, fps1440: 35, measured: false, upscaler: "FSR 3.1", rtTier: 1, note: "~$175–$190 US usada ($3,800–$4,500 MXN en liquidación): ideal para jugar a 60+ FPS en 1080p con bajo consumo." },
  { id: "rx-580", name: "RX 580 8GB", brand: "AMD", family: "RX 500", year: 2017, vram: 8, bus: 256, memType: "GDDR5", tbp: 185, msrp: 229, fps1440: 20, measured: false, upscaler: "FSR 1 (driver)", rtTier: 1, note: "Sin trazado de rayos por hardware; ya no recibe drivers nuevos." },

  // ── Intel Arc (Battlemage / Alchemist)
  { id: "arc-b580", name: "Arc B580", brand: "Intel", family: "Arc B", year: 2024, vram: 12, bus: 192, memType: "GDDR6", tbp: 190, msrp: 249, streetUsd: 734, fps1440: 47, measured: false, upscaler: "XeSS 2", rtTier: 3, note: "Excelente GPU a MSRP, pero en dic 2026 escasea y revendedores la inflan a $730+ US." },
  { id: "arc-b570", name: "Arc B570", brand: "Intel", family: "Arc B", year: 2025, vram: 10, bus: 160, memType: "GDDR6", tbp: 150, msrp: 219, fps1440: 41, measured: false, upscaler: "XeSS 2", rtTier: 2, note: "Requiere Resizable BAR activado; stock muy escaso en dic 2026." },
  { id: "arc-a750", name: "Arc A750", brand: "Intel", family: "Arc A", year: 2022, vram: 8, bus: 256, memType: "GDDR6", tbp: 225, msrp: 289, fps1440: 38, measured: false, upscaler: "XeSS 1", rtTier: 2, note: "Requiere Resizable BAR activado." },
];

export const getGpu = (id: string) => GPUS.find((g) => g.id === id);
