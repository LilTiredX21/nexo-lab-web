import {offerLabel} from "./gpuOffers"
export type PartRole = "CPU" | "GPU" | "BOARD" | "RAM" | "SSD" | "PSU" | "CASE";

export type PriceTag = {
  region: "US" | "CO" | "MX" | "AR" | "USADA";
  label: string;
  hi?: boolean;
};

export type PartAlternative = {
  name: string;
  image?: string;
  prices: PriceTag[];
  note?: string;
};

export type BuildPart = {
  role: PartRole;
  shortVoice: string;
  name: string;
  id?: string;
  image: string;
  prices: PriceTag[];
  alternatives?: PartAlternative[];
};

export type BuildRoute = {
  id: string;
  label: string;
  title: string;
  target: string;
  budgetLabel: string;
  budgetUsd: number;
  summary: string;
  cpuId: string;
  gpuId: string;
  ramGb: number;
  res: "1080p" | "1440p" | "4K";
  parts: BuildPart[];
};

export type BuildPreset = {
  id: string;
  tier: string;
  featured?: boolean;
  defaultRouteId: string;
  routes: BuildRoute[];
};

const ALT_NIVEL1_BASE: Record<string, PartAlternative[]> = {
  cpu: [
    {
      name: "Intel Core i3-14100F (4C/8T · LGA1700 · PCIe 4.0)",
      image: "/parts/core-i3-14100f.jpg",
      prices: [
        { region: "US", label: "US ~$95" },
        { region: "CO", label: "CO ~$400K–$479K" },
      ],
      note: "Requiere placa LGA1700 DDR4; 4 núcleos rinden menos en juegos muy cargados.",
    },
    {
      name: "AMD Ryzen 5 5600 (6C/12T · PCIe 4.0 · 32 MB L3)",
      image: "/parts/ryzen-5-5600.png",
      prices: [
        { region: "US", label: "US ~$138" },
        { region: "MX", label: "MX ~$3,509" },
      ],
      note: "Recomendado si montas RTX 5050 u otras GPUs x8 PCIe 4.0/5.0.",
    },
  ],
  board: [
    {
      name: "MSI B550M PRO-VDH WiFi (AM4 · DDR4 · VRM con disipador)",
      image: "/parts/msi-b550m-pro-vdh.jpg",
      prices: [{ region: "US", label: "US ~$90" }],
      note: "Trae Wi-Fi integrado y buena refrigeración en VRM para Ryzen 5.",
    },
    {
      name: "ASRock B550M-HDV (AM4 · Opción económica estricta)",
      prices: [{ region: "US", label: "US ~$73" }],
      note: "Solo para procesadores de 65W como Ryzen 5 5500/5600.",
    },
  ],
  ram: [
    {
      name: "TEAMGROUP T-Force Vulcan Z 16 GB (2×8) DDR4-3200 CL16",
      prices: [{ region: "US", label: "US ~$130" }],
    },
    {
      name: "XPG Spectrix D35G / Corsair Vengeance LPX 16 GB DDR4-3200",
      prices: [
        { region: "CO", label: "CO ~$450K–$600K" },
        { region: "MX", label: "MX ~$3,049 (1×16 ref.)" },
      ],
    },
  ],
  ssd: [
    {
      name: "Kingston NV3 500 GB M.2 NVMe PCIe 4.0",
      image: "/parts/kingston-nv3.jpg",
      prices: [
        { region: "US", label: "US ~$109" },
        { region: "CO", label: "CO ~$369K–$379K" },
        { region: "MX", label: "MX ~$1,729" },
      ],
    },
  ],
  psu: [
    {
      name: "Corsair CX650M (2025) / CX650 80+ Bronze (DC-to-DC)",
      image: "/parts/corsair-cx650m.jpg",
      prices: [
        { region: "US", label: "US ~$70" },
        { region: "CO", label: "CO ~$219K (SpeedLogic)" },
      ],
      note: "Nunca compres fuente usada desconocida ni genérica sin protecciones.",
    },
    {
      name: "ASRock PRO-650G 650W 80+ Gold ATX 3.1 / XPG Pylon II 750W",
      prices: [
        { region: "US", label: "US ~$48 (PRO-650G)" },
        { region: "CO", label: "CO ~$249K (Pylon II)" },
      ],
    },
  ],
  case: [
    {
      name: "Montech XRWood / Phanteks XT Pro (flujo frontal malla)",
      image: "/parts/phanteks-xt-pro.jpg",
      prices: [{ region: "US", label: "US ~$65–$66" }],
    },
  ],
};

const NIVEL1_BASE_PARTS = (gpuPart: BuildPart, psuPart: BuildPart): BuildPart[] => [
  {
    role: "CPU",
    shortVoice: "Ryzen 5 5500 · ~$100",
    name: "AMD Ryzen 5 5500 (6C/12T · Incluye cooler Wraith Stealth)",
    id: "r5-5500",
    image: "/parts/ryzen-5-5500.jpg",
    prices: [
      { region: "US", label: "US ~$100", hi: true },
      { region: "CO", label: "CO ~$409K–$519K" },
    ],
    alternatives: ALT_NIVEL1_BASE.cpu,
  },
  {
    role: "BOARD",
    shortVoice: "Placa B550 · ~$106",
    name: "ASRock B550M Pro4 (Micro-ATX · VRM con disipador · 2× M.2)",
    image: "/parts/asrock-b550m-pro4.jpg",
    prices: [{ region: "US", label: "US ~$106", hi: true }],
    alternatives: ALT_NIVEL1_BASE.board,
  },
  {
    role: "RAM",
    shortVoice: "16 GB DDR4 · ~$125",
    name: "G.SKILL Ripjaws V 16 GB (2×8 GB) DDR4-3200 CL16",
    image: "/parts/gskill-ripjaws-v-ddr4.jpg",
    prices: [
      { region: "US", label: "US ~$125", hi: true },
      { region: "CO", label: "CO ~$450K–$600K" },
    ],
    alternatives: ALT_NIVEL1_BASE.ram,
  },
  gpuPart,
  {
    role: "SSD",
    shortVoice: "SSD 500 GB · ~$84",
    name: "Teamgroup MP44L 500 GB NVMe PCIe 4.0 M.2",
    image: "/parts/teamgroup-mp44l.jpg",
    prices: [
      { region: "US", label: "US ~$84", hi: true },
      { region: "CO", label: "CO ~$369K (NV3 500G)" },
      { region: "MX", label: "MX ~$1,729 (NV3 500G)" },
    ],
    alternatives: ALT_NIVEL1_BASE.ssd,
  },
  psuPart,
  {
    role: "CASE",
    shortVoice: "Gabinete malla · ~$70",
    name: "Montech AIR 100 ARGB (Micro-ATX · 4 ventiladores · malla frontal)",
    image: "/parts/montech-air-100.jpg",
    prices: [{ region: "US", label: "US ~$70", hi: true }],
    alternatives: ALT_NIVEL1_BASE.case,
  },
];

export const BUILDS: BuildPreset[] = [
  {
    id: "tier-1-consola",
    tier: "[ TIER 01 // MODO CONSOLA 60 FPS ]",
    defaultRouteId: "t1-usada",
    routes: [
      {
        id: "t1-usada",
        label: "USADA LATAM (~$830–$900)",
        title: "Entrada 1080p · Base Nueva + GPU Usada",
        target: "60+ FPS en Cyberpunk · 100+ FPS en Warzone/Fortnite",
        budgetLabel: "~US$830–$900 LATAM · (~$715 si importas EE. UU.)",
        budgetUsd: 830,
        summary:
          "Opción recomendada en LATAM: base nueva (~$580–$640 LATAM / ~$535 EE. UU.) con fuente certificada, más RX 6600 usada en LATAM (~$220–$300 USD / $180 eBay US) o RTX 3070 usada con garantía.",
        cpuId: "r5-5500",
        gpuId: "rx-6600",
        ramGb: 16,
        res: "1080p",
        parts: NIVEL1_BASE_PARTS(
          {
            role: "GPU",
            shortVoice: "RX 6600 ($220–$300) / RTX 3070 usada",
            name: "AMD Radeon RX 6600 8 GB (Usada LATAM · o RTX 3070 usada)",
            id: "rx-6600",
            image: "/parts/rx-6600.jpg",
            prices: [
              { region: "USADA", label: "LATAM ~$220–$300 (eBay US ~$180)", hi: true },
              { region: "CO", label: "CO ~$900K–$1.3M (RX 6600) · $1.3M–$1.4M (3070 Impulso)" },
              { region: "MX", label: "MX ~$3,800–$4,500" },
            ],
            alternatives: [
              {
                name: "NVIDIA RTX 3070 8 GB (Usada con garantía de tienda)",
                image: "/parts/rtx-3070.jpg",
                prices: [
                  { region: "USADA", label: "US ~$280–$380" },
                  { region: "CO", label: "CO ~$1.3M–$1.4M (Impulso Gamer)" },
                ],
                note: "Experiencia propia de Nexo Lab (sin patrocinio). Rinde fuerte incluso en 1440p.",
              },
              {
                name: "NVIDIA RTX 3060 12 GB / AMD RX 6700 XT 12 GB (Usadas)",
                image: "/parts/rtx-3060.jpg",
                prices: [{ region: "USADA", label: "US ~$250–$380" }],
                note: "12 GB de VRAM para texturas pesadas en 1080p/1440p; exigir prueba de estrés antes de pagar.",
              },
            ],
          },
          {
            role: "PSU",
            shortVoice: "Fuente 550W · ~$50",
            name: "MSI MAG A550BN 550W 80+ Bronze (DC-to-DC · 5 años garantía)",
            image: "/parts/msi-mag-a550bn.jpg",
            prices: [{ region: "US", label: "US ~$50", hi: true }],
            alternatives: ALT_NIVEL1_BASE.psu,
          }
        ),
      },
      {
        id: "t1-oferta",
        label: "OFERTA NUEVA (~$775)",
        title: "Entrada 1080p · Todo Nuevo con GPU Oferta",
        target: "1080p 60–120 FPS todo sellado de fábrica",
        budgetLabel: "~US$775",
        budgetUsd: 775,
        summary:
          "Si consigues liquidación o remanente nuevo como la ASRock RX 6600 XT ($240 US) o RX 6600 en México ($3,800–$4,500 MXN), armas todo nuevo bajo $780 US.",
        cpuId: "r5-5500",
        gpuId: "rx-6600-xt",
        ramGb: 16,
        res: "1080p",
        parts: NIVEL1_BASE_PARTS(
          {
            role: "GPU",
            shortVoice: "RX 6600 XT oferta · ~$240",
            name: "ASRock Radeon RX 6600 XT Phantom Gaming 8 GB (Nueva oferta)",
            id: "rx-6600-xt",
            image: "/parts/rx-6600-xt.jpg",
            prices: [
              { region: "US", label: "US ~$240 (stock puntual)", hi: true },
              { region: "MX", label: "MX ~$3,800–$4,500 (RX 6600 liq.)" },
            ],
            alternatives: [
              {
                name: "AMD Radeon RX 7600 8 GB (Nueva)",
                prices: [
                  { region: "US", label: "US ~$381–$400" },
                  { region: "MX", label: "MX ~$7,199–$8,699" },
                ],
              },
            ],
          },
          {
            role: "PSU",
            shortVoice: "Fuente 550W · ~$50",
            name: "MSI MAG A550BN 550W 80+ Bronze (DC-to-DC · 5 años garantía)",
            image: "/parts/msi-mag-a550bn.jpg",
            prices: [{ region: "US", label: "US ~$50", hi: true }],
            alternatives: ALT_NIVEL1_BASE.psu,
          }
        ),
      },
      {
        id: "t1-nuevo-cat",
        label: "NUEVO LATAM (~$860–$1,100)",
        title: "Entrada Catálogo Actual · RTX 5050 / 3060",
        target: "1080p sellado en stock continuo en LATAM y EE. UU.",
        budgetLabel: "~US$860–$1,100 LATAM · (~$935–$985 EE. UU.)",
        budgetUsd: 980,
        summary:
          "Precio real todo sellado de fábrica hoy: desde ~$860–$950 USD en México o importando Amazon, hasta ~$1,100 USD en tiendas locales de Colombia con RTX 5050. Con RTX 5050 conviene CPU PCIe 4.0 (Ryzen 5 5600 / i5-14400F).",
        cpuId: "r5-5500",
        gpuId: "rtx-3060",
        ramGb: 16,
        res: "1080p",
        parts: NIVEL1_BASE_PARTS(
          {
            role: "GPU",
            shortVoice: "RTX 3060 / 5050 nueva · ~$400–$450",
            name: "GIGABYTE GeForce RTX 3060 WINDFORCE OC 12 GB",
            id: "rtx-3060",
            image: "/parts/rtx-3060.jpg",
            prices: [{ region: "US", label: "US ~$400", hi: true }],
            alternatives: [
              {
                name: "GeForce RTX 5050 8 GB GDDR6 (DLSS 4 + MFG)",
                image: "/parts/rtx-5050.jpg",
                prices: [
                  { region: "US", label: "US ~$450–$619" },
                  { region: "CO", label: "CO ~$1.70M–$1.80M (SpeedLogic)" },
                  { region: "MX", label: "MX ~$4,800–$6,000" },
                ],
                note: "Si compras RTX 5050 (PCIe 5.0 x8), conviene Ryzen 5 5600 o i5-14400F (PCIe 4.0).",
              },
            ],
          },
          {
            role: "PSU",
            shortVoice: "Fuente 650W · ~$70",
            name: "Corsair CX650M (2025) 650W 80+ Bronze",
            image: "/parts/corsair-cx650m.jpg",
            prices: [
              { region: "US", label: "US ~$70", hi: true },
              { region: "CO", label: "CO ~$219K (CX650 SpeedLogic)" },
            ],
            alternatives: ALT_NIVEL1_BASE.psu,
          }
        ),
      },
    ],
  },
  {
    id: "tier-2-equilibrado",
    tier: "[ TIER 02 // EQUILIBRADO ANTI-INFLACIÓN ]",
    featured: true,
    defaultRouteId: "t2-ruta-a",
    routes: [
      {
        id: "t2-ruta-a",
        label: "RUTA A: 16 GB VRAM (~$1,550+)",
        title: "Hack 16 GB VRAM · Máximo FPS 1440p",
        target: "100+ FPS 1080p Ultra · 60–85+ FPS 1440p sin tirones",
        budgetLabel: "~US$1,550–$1,800 LATAM · (~$1,460–$1,530 EE. UU.)",
        budgetUsd: 1650,
        summary:
          "Ahorra $300–$450 USD en LATAM evitando DDR5 inflada hoy ($545–$760 USD) para invertir directo en 16 GB de VRAM y 32 GB DDR4 (Alan Wake 2 fluido).",
        cpuId: "i5-14400f",
        gpuId: "rx-9060-xt-16",
        ramGb: 32,
        res: "1440p",
        parts: [
          {
            role: "CPU",
            shortVoice: "Core i5 14400F · ~$150",
            name: "Intel Core i5-14400F (10C/16T · 6P+4E · PCIe 4.0/5.0)",
            id: "i5-14400f",
            image: "/parts/core-i5-14400f.jpg",
            prices: [
              { region: "US", label: "US ~$150", hi: true },
              { region: "CO", label: "CO ~$785K (Tauret)" },
              { region: "MX", label: "MX ~$3,149–$3,669" },
            ],
            alternatives: [
              {
                name: "Intel Core i5-12400F (6C/12T · solo si vale menos en tu país)",
                prices: [
                  { region: "US", label: "US ~$154" },
                  { region: "CO", label: "CO ~$659K (SpeedLogic)" },
                ],
              },
            ],
          },
          {
            role: "BOARD",
            shortVoice: "Placa B760 DDR4 · ~$86.50",
            name: "ASRock B760M Pro-A D4 (7+1+1 Dr.MOS · 2× M.2 · DDR4)",
            image: "/parts/asrock-b760m-pro-a-d4.jpg",
            prices: [{ region: "US", label: "US ~$86.50", hi: true }],
            alternatives: [
              {
                name: "MSI PRO B760M-A WiFi DDR4 (12+1+1 Dr.MOS) / MSI PRO B760M-P",
                prices: [
                  { region: "US", label: "US ~$110 (M-P) – $150 (M-A WiFi)" },
                  { region: "CO", label: "CO ~$560K–$590K (PRO B760M-P)" },
                ],
              },
            ],
          },
          {
            role: "RAM",
            shortVoice: "32 GB DDR4 · ~$210",
            name: "KingBank / G.SKILL Ripjaws V 32 GB (2×16) DDR4-3200 CL16",
            image: "/parts/gskill-ripjaws-v-ddr4.jpg",
            prices: [
              { region: "US", label: "US ~$199–$230", hi: true },
              { region: "CO", label: "CO ~$889K–$1.04M (XPG D35G / Fury)" },
              { region: "MX", label: "MX ~$3,600–$4,314 (Amazon MX)" },
            ],
            alternatives: [
              {
                name: "TEAMGROUP Elite 32 GB (2×16) DDR4-3200 (CL22 si está mucho más barata)",
                prices: [{ region: "US", label: "US ~$197" }],
              },
            ],
          },
          {
            role: "GPU",
            shortVoice: "RX 9060 XT 16 GB · US$759.99",
            name: "AMD Radeon RX 9060 XT 16 GB GDDR6 (FSR 4 · RDNA 4)",
            id: "rx-9060-xt-16",
            image: "/parts/rx-9060-xt.png",
            prices: [
              { region: "US", label: offerLabel("rx-9060-xt-16"), hi: true },
              { region: "MX", label: "MX ~$13,419–$16,339 (CyberPuerta/AMX)" },
            ],
            alternatives: [
              {
                name: "NVIDIA GeForce RTX 5060 Ti 16 GB",
                image: "/parts/rtx-5060-ti.png",
                prices: [
                  { region: "US", label: offerLabel("rtx-5060-ti-16") },
                  { region: "CO", label: "CO ~$3.16M (Infoshop) – $4.30M (Tauret)" },
                  { region: "MX", label: "MX ~$17,869–$19,239" },
                ],
                note: "Compara siempre tiendas: vimos >$1.1M COP de diferencia en el mismo modelo.",
              },
            ],
          },
          {
            role: "SSD",
            shortVoice: "SSD 1 TB · ~$146",
            name: "Patriot P400 Lite 1 TB PCIe Gen 4×4 M.2",
            image: "/parts/patriot-p400-lite.jpg",
            prices: [{ region: "US", label: "US ~$146", hi: true }],
            alternatives: [
              {
                name: "Kingston NV3 1 TB / TEAMGROUP MP44Q 1 TB Gen4",
                image: "/parts/kingston-nv3.jpg",
                prices: [
                  { region: "US", label: "US ~$156–$162" },
                  { region: "CO", label: "CO ~$619K–$630K (NV3)" },
                  { region: "MX", label: "MX ~$2,929 (NV3)" },
                ],
              },
            ],
          },
          {
            role: "PSU",
            shortVoice: "Fuente 750W ATX 3.1 · ~$80",
            name: "be quiet! Pure Power 12 750W 80+ Gold ATX 3.1",
            image: "/parts/bequiet-pure-power-12.jpg",
            prices: [{ region: "US", label: "US ~$80", hi: true }],
            alternatives: [
              {
                name: "Thermaltake Toughpower GT 750W ATX 3.1 / XPG Core Reactor II",
                image: "/parts/xpg-core-reactor-ii.jpg",
                prices: [
                  { region: "US", label: "US ~$85 (GT) – $100 (Core Reactor II 850)" },
                  { region: "CO", label: "CO ~$435K–$455K (II VE 850W)" },
                  { region: "MX", label: "MX ~$1,549–$1,989" },
                ],
              },
            ],
          },
          {
            role: "CASE",
            shortVoice: "Gabinete airflow · ~$70",
            name: "Montech XR Panoramic ATX (3× ventiladores ARGB incluidos)",
            image: "/parts/montech-xr.jpg",
            prices: [{ region: "US", label: "US ~$70", hi: true }],
            alternatives: [
              {
                name: "Phanteks XT Pro Silent (3× M25-120 incluidos)",
                image: "/parts/phanteks-xt-pro.jpg",
                prices: [{ region: "US", label: "US ~$66" }],
              },
            ],
          },
        ],
      },
      {
        id: "t2-ruta-b",
        label: "RUTA B: AM5 (~$1,333)",
        title: "Plataforma AM5 Actualizable · 8 GB VRAM",
        target: "100+ FPS 1080p + socket AM5 listo para CPU/GPU futuras",
        budgetLabel: "~US$1,333",
        budgetUsd: 1333,
        summary:
          "Sacrifica VRAM hoy (8 GB) pero entra a AM5 con 16 GB DDR5 en doble canal real (2×8 GB) para actualizar procesador X3D y gráfica después.",
        cpuId: "r5-7600x",
        gpuId: "rtx-5060",
        ramGb: 16,
        res: "1080p",
        parts: [
          {
            role: "CPU",
            shortVoice: "Ryzen 5 7600X · ~$157",
            name: "AMD Ryzen 5 7600X (6C/12T · AM5 · agregar disipador)",
            id: "r5-7600x",
            image: "/parts/ryzen-5-7600x.png",
            prices: [
              { region: "US", label: "US ~$157", hi: true },
              { region: "CO", label: "CO ~$809K–$999K" },
              { region: "MX", label: "MX ~$2,979 (Amazon MX)" },
            ],
          },
          {
            role: "BOARD",
            shortVoice: "Placa B650 · ~$110",
            name: "ASRock B650M Pro RS (8+2+1 Dr.MOS · aprobada en VRM)",
            image: "/parts/asrock-b650m-pro-rs.jpg",
            prices: [
              { region: "US", label: "US ~$110", hi: true },
              { region: "MX", label: "MX ~$4,739 (WiFi)" },
            ],
          },
          {
            role: "RAM",
            shortVoice: "16 GB DDR5 (2×8) · ~$250",
            name: "Patriot Viper Venom 16 GB (2×8) DDR5-6000 CL36 (Dual Channel)",
            image: "/parts/patriot-viper-venom-ddr5.jpg",
            prices: [{ region: "US", label: "US ~$250", hi: true }],
            alternatives: [
              {
                name: "G.SKILL Flare X5 16 GB (2×8) DDR5-6000 CL30",
                image: "/parts/gskill-flare-x5-ddr5.png",
                prices: [{ region: "US", label: "US ~$280" }],
              },
            ],
          },
          {
            role: "GPU",
            shortVoice: "RTX 5060 8 GB · US$499.99",
            name: "GeForce RTX 5060 8 GB GDDR7 (DLSS 4)",
            id: "rtx-5060",
            image: "/parts/rtx-5060.png",
            prices: [
              { region: "US", label: offerLabel("rtx-5060"), hi: true },
              { region: "CO", label: "CO ~$2.32M–$2.37M" },
              { region: "MX", label: "MX ~$8,299 (AMX) – $11.5K" },
            ],
          },
          {
            role: "SSD",
            shortVoice: "SSD 1 TB · ~$146",
            name: "Patriot P400 Lite 1 TB PCIe Gen 4×4 M.2",
            image: "/parts/patriot-p400-lite.jpg",
            prices: [{ region: "US", label: "US ~$146", hi: true }],
          },
          {
            role: "PSU",
            shortVoice: "Fuente 750W · ~$80",
            name: "be quiet! Pure Power 12 750W 80+ Gold ATX 3.1",
            image: "/parts/bequiet-pure-power-12.jpg",
            prices: [{ region: "US", label: "US ~$80", hi: true }],
          },
          {
            role: "CASE",
            shortVoice: "Gabinete malla · ~$70",
            name: "Montech XR / Phanteks XT Pro",
            image: "/parts/montech-xr.jpg",
            prices: [{ region: "US", label: "US ~$66–$70", hi: true }],
          },
        ],
      },
      {
        id: "t2-usada",
        label: "ATAJO USADA (~$1,300–$1,500)",
        title: "Atajo 1440p · Base DDR4 + RX 6800 XT / RTX 3080",
        target: "Rendimiento 1440p superior ahorrando en GPU usada",
        budgetLabel: "~US$1,300–$1,500 LATAM · (~$1,150 EE. UU.)",
        budgetUsd: 1380,
        summary:
          "La misma base nueva Core i5-14400F + 32 GB DDR4 + fuente 750W ATX 3.1, montando una RX 6800 XT ($1.7M–$2.5M COP) o RTX 3080 usada con garantía.",
        cpuId: "i5-14400f",
        gpuId: "rx-6800-xt",
        ramGb: 32,
        res: "1440p",
        parts: [
          {
            role: "CPU",
            shortVoice: "Core i5 14400F · ~$150",
            name: "Intel Core i5-14400F (10C/16T · PCIe 4.0)",
            id: "i5-14400f",
            image: "/parts/core-i5-14400f.jpg",
            prices: [{ region: "US", label: "US ~$150", hi: true }],
          },
          {
            role: "BOARD",
            shortVoice: "Placa B760 DDR4 · ~$86.50",
            name: "ASRock B760M Pro-A D4 (7+1+1 Dr.MOS)",
            image: "/parts/asrock-b760m-pro-a-d4.jpg",
            prices: [{ region: "US", label: "US ~$86.50", hi: true }],
          },
          {
            role: "RAM",
            shortVoice: "32 GB DDR4 · ~$210",
            name: "KingBank / G.SKILL Ripjaws V 32 GB (2×16) DDR4-3200 CL16",
            image: "/parts/gskill-ripjaws-v-ddr4.jpg",
            prices: [{ region: "US", label: "US ~$199–$230", hi: true }],
          },
          {
            role: "GPU",
            shortVoice: "RX 6800 XT / RTX 3080 usada",
            name: "AMD Radeon RX 6800 XT 16 GB (Usada con garantía / o RTX 3080)",
            id: "rx-6800-xt",
            image: "/parts/rx-6800-xt.jpg",
            prices: [{ region: "USADA", label: "US ~$380–$480", hi: true }],
            alternatives: [
              {
                name: "NVIDIA GeForce RTX 3080 10 GB (Usada probada)",
                prices: [{ region: "USADA", label: "US ~$400–$500" }],
              },
            ],
          },
          {
            role: "SSD",
            shortVoice: "SSD 1 TB · ~$146",
            name: "Patriot P400 Lite 1 TB PCIe Gen 4×4 M.2",
            image: "/parts/patriot-p400-lite.jpg",
            prices: [{ region: "US", label: "US ~$146", hi: true }],
          },
          {
            role: "PSU",
            shortVoice: "Fuente 750W ATX 3.1 · ~$80",
            name: "be quiet! Pure Power 12 750W 80+ Gold ATX 3.1",
            image: "/parts/bequiet-pure-power-12.jpg",
            prices: [{ region: "US", label: "US ~$80", hi: true }],
          },
          {
            role: "CASE",
            shortVoice: "Gabinete airflow · ~$70",
            name: "Montech XR Panoramic ATX",
            image: "/parts/montech-xr.jpg",
            prices: [{ region: "US", label: "US ~$70", hi: true }],
          },
        ],
      },
    ],
  },
  {
    id: "tier-3-1440p",
    tier: "[ TIER 03 // 1440P SIN CONCESIONES ]",
    defaultRouteId: "t3-max",
    routes: [
      {
        id: "t3-max",
        label: "RX 9070 XT / 5070 (~$2,300+)",
        title: "1440p Alto/Ultra · AM5 + 32 GB DDR5",
        target: "80–115+ FPS nativos en 1440p con fuente Cybenetics Platinum",
        budgetLabel: "~US$2,300–$2,900 LATAM · (~$2,179+ EE. UU.)",
        budgetUsd: 2450,
        summary:
          "Único rango donde pagar $545–$760 USD por 32 GB DDR5 en LATAM no asfixia la GPU. En Amazon US la RX 9070 XT (16 GB) sale más barata que la RTX 5070 (12 GB).",
        cpuId: "r5-9600x",
        gpuId: "rx-9070-xt",
        ramGb: 32,
        res: "1440p",
        parts: [
          {
            role: "CPU",
            shortVoice: "Ryzen 5 9600X · ~$173 (+cooler)",
            name: "AMD Ryzen 5 9600X + Disipador Torre Aire (~$35)",
            id: "r5-9600x",
            image: "/parts/ryzen-5-9600x.png",
            prices: [
              { region: "US", label: "US ~$173 (+~$35)", hi: true },
              { region: "CO", label: "CO ~$1.05M–$1.19M" },
              { region: "MX", label: "MX ~$3,396–$4,449" },
              { region: "AR", label: "AR ~$380K–$430K" },
            ],
            alternatives: [
              {
                name: "AMD Ryzen 7 9700X (8C/16T · para edición o stream pesado)",
                prices: [{ region: "US", label: "US ~$269" }],
              },
            ],
          },
          {
            role: "BOARD",
            shortVoice: "Placa B850 · ~$130",
            name: "ASRock B850M Pro RS (AM5 · PCIe 5.0 · Wi-Fi 6E)",
            image: "/parts/asrock-b850m-pro-rs.jpg",
            prices: [{ region: "US", label: "US ~$130", hi: true }],
            alternatives: [
              {
                name: "Gigabyte B650 Eagle AX / ASRock B650M Pro RS",
                image: "/parts/gigabyte-b650-eagle-ax.jpg",
                prices: [
                  { region: "US", label: "US ~$110–$140" },
                  { region: "CO", label: "CO ~$799K (Eagle AX)" },
                ],
              },
            ],
          },
          {
            role: "RAM",
            shortVoice: "32 GB DDR5 · ~$480",
            name: "Patriot Viper Venom 32 GB (2×16) DDR5-6000 CL30 (Activar EXPO)",
            image: "/parts/patriot-viper-venom-ddr5.jpg",
            prices: [
              { region: "US", label: "US ~$490", hi: true },
              { region: "CO", label: "CO ~$2.43M–$2.70M" },
              { region: "MX", label: "MX ~$10,782–$14,759" },
            ],
            alternatives: [
              {
                name: "Acer Predator Vesta II CL36 / G.SKILL Flare X5 CL36",
                image: "/parts/gskill-flare-x5-ddr5.png",
                prices: [{ region: "US", label: "US ~$470–$540" }],
                note: "Si CL36/CL38 cuesta bastante menos que CL30, cómprala sin miedo (solo 2–5% de diferencia).",
              },
            ],
          },
          {
            role: "GPU",
            shortVoice: "RX 9070 XT / RTX 5070",
            name: "ASUS Prime Radeon RX 9070 XT 16 GB (o RTX 5070 12 GB para RT/DLSS 4)",
            id: "rx-9070-xt",
            image: "/parts/rx-9070-xt.png",
            prices: [
              { region: "US", label: "US ~$1,045 (9070 XT) · $1,078 (5070)", hi: true },
              { region: "CO", label: "CO ~$4.76M–$4.90M" },
              { region: "MX", label: "MX ~$18,679–$19,599 (5070)" },
            ],
            alternatives: [
              {
                name: "NVIDIA GeForce RTX 5070 12 GB GDDR7 (DLSS 4 + Ray Tracing)",
                image: "/parts/rtx-5070.png",
                prices: [
                  { region: "US", label: "US ~$1,078–$1,082" },
                  { region: "CO", label: "CO ~$4.76M–$4.90M" },
                ],
              },
            ],
          },
          {
            role: "SSD",
            shortVoice: "SSD 1 TB · ~$156",
            name: "Kingston NV3 1 TB M.2 2280 NVMe PCIe 4.0",
            image: "/parts/kingston-nv3.jpg",
            prices: [
              { region: "US", label: "US ~$156", hi: true },
              { region: "CO", label: "CO ~$619K–$630K" },
              { region: "MX", label: "MX ~$2,929" },
            ],
            alternatives: [
              {
                name: "Samsung 990 1 TB / TEAMGROUP MP44L 1 TB",
                prices: [{ region: "US", label: "US ~$175–$190" }],
              },
            ],
          },
          {
            role: "PSU",
            shortVoice: "Fuente Platinum 750W · ~$90",
            name: "be quiet! Pure Power 13 M 750W (Cybenetics Platinum · ATX 3.1 · 10 años)",
            image: "/parts/bequiet-pure-power-13m.jpg",
            prices: [{ region: "US", label: "US ~$90", hi: true }],
            alternatives: [
              {
                name: "Seasonic CORE GX-750 ATX 3.1 / XPG CORE Reactor II 850W",
                image: "/parts/seasonic-core-gx750.jpg",
                prices: [
                  { region: "US", label: "US ~$90–$111" },
                  { region: "CO", label: "CO ~$435K–$455K (II VE 850W)" },
                ],
              },
            ],
          },
          {
            role: "CASE",
            shortVoice: "Gabinete amplio · ~$75",
            name: "Phanteks XT Pro / XT Pro Ultra ATX",
            image: "/parts/phanteks-xt-pro.jpg",
            prices: [{ region: "US", label: "US ~$66–$75", hi: true }],
          },
        ],
      },
      {
        id: "t3-ahorro",
        label: "AHORRO 9060 XT (~$1,924)",
        title: "AM5 + 32 GB DDR5 · Con RX 9060 XT 16 GB",
        target: "Ahorra ~$250 manteniendo 16 GB de VRAM y plataforma AM5 completa",
        budgetLabel: "~US$1,924",
        budgetUsd: 1924,
        summary:
          "Exactamente la misma base AM5 con 32 GB DDR5-6000 y fuente Cybenetics Platinum, cambiando a RX 9060 XT 16 GB para bajar debajo de $2,000 US.",
        cpuId: "r5-9600x",
        gpuId: "rx-9060-xt-16",
        ramGb: 32,
        res: "1440p",
        parts: [
          {
            role: "CPU",
            shortVoice: "Ryzen 5 9600X · ~$173 (+cooler)",
            name: "AMD Ryzen 5 9600X + Disipador Torre Aire (~$35)",
            id: "r5-9600x",
            image: "/parts/ryzen-5-9600x.png",
            prices: [{ region: "US", label: "US ~$173 (+~$35)", hi: true }],
          },
          {
            role: "BOARD",
            shortVoice: "Placa B850 · ~$130",
            name: "ASRock B850M Pro RS (AM5 · PCIe 5.0)",
            image: "/parts/asrock-b850m-pro-rs.jpg",
            prices: [{ region: "US", label: "US ~$130", hi: true }],
          },
          {
            role: "RAM",
            shortVoice: "32 GB DDR5 · ~$480",
            name: "Patriot Viper Venom 32 GB (2×16) DDR5-6000 CL30",
            image: "/parts/patriot-viper-venom-ddr5.jpg",
            prices: [{ region: "US", label: "US ~$490", hi: true }],
          },
          {
            role: "GPU",
            shortVoice: "RX 9060 XT 16 GB · US$759.99",
            name: "AMD Radeon RX 9060 XT 16 GB",
            id: "rx-9060-xt-16",
            image: "/parts/rx-9060-xt.png",
            prices: [
              { region: "US", label: offerLabel("rx-9060-xt-16"), hi: true },
              { region: "MX", label: "MX ~$13,419–$16,339" },
            ],
          },
          {
            role: "SSD",
            shortVoice: "SSD 1 TB · ~$156",
            name: "Kingston NV3 1 TB M.2 2280 NVMe PCIe 4.0",
            image: "/parts/kingston-nv3.jpg",
            prices: [{ region: "US", label: "US ~$156", hi: true }],
          },
          {
            role: "PSU",
            shortVoice: "Fuente Platinum 750W · ~$90",
            name: "be quiet! Pure Power 13 M 750W (Cybenetics Platinum · ATX 3.1)",
            image: "/parts/bequiet-pure-power-13m.jpg",
            prices: [{ region: "US", label: "US ~$90", hi: true }],
          },
          {
            role: "CASE",
            shortVoice: "Gabinete amplio · ~$75",
            name: "Phanteks XT Pro / XT Pro Ultra ATX",
            image: "/parts/phanteks-xt-pro.jpg",
            prices: [{ region: "US", label: "US ~$66–$75", hi: true }],
          },
        ],
      },
    ],
  },
];
