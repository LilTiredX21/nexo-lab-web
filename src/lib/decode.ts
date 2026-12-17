import { CPUS, type Cpu } from "@/data/cpus";
import { GPUS, type Gpu } from "@/data/gpus";

export type Segment = { token: string; label: string; meaning: string };

export type DecodeResult = {
  kind: "GPU" | "CPU";
  brand: string;
  normalized: string;
  segments: Segment[];
  verdict: string;
  gpu?: Gpu;
  variants?: Gpu[];
  cpu?: Cpu;
};

const compact = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

function gpuOptions(normalized: string) {
  const key = compact(normalized);
  return GPUS.filter((g) => {
    const name = compact(g.name.replace(/\s*\(Usada\)/i, ""));
    if (!name.startsWith(key)) return false;
    const rest = name.slice(key.length);
    return rest === "" || /^\d+GB$/.test(rest);
  });
}

const ryzenTierFromDigits = (digits: string) => {
  const pos = digits[1];
  return pos === "9"
    ? "9"
    : pos === "7" || pos === "8"
      ? "7"
      : pos === "5" || pos === "6"
        ? "5"
        : "3";
};

function findCpu(normalized: string) {
  const key = compact(normalized).replace(/^AMD|^INTEL/, "");
  return (
    CPUS.find((c) => compact(c.name) === key) ??
    CPUS.find(
      (c) => compact(c.name).replace(/^CORE/, "") === key.replace(/^CORE/, ""),
    )
  );
}

// ───────────────────────── NVIDIA
const NV_GEN: Record<string, string> = {
  "50": "Serie 50 · Blackwell (2025) · DLSS 4 con Multi Frame Generation",
  "40": "Serie 40 · Ada Lovelace (2022–2024) · DLSS 3 con Frame Generation",
  "30": "Serie 30 · Ampere (2020–2021) · DLSS 2, sin Frame Generation",
  "20": "Serie 20 · Turing (2018) · primera generación RTX",
  "16": "Serie 16 · Turing sin núcleos RT (2019)",
  "10": "Serie 10 · Pascal (2016) · sin RT ni DLSS",
};
const NV_TIER: Record<string, string> = {
  "50": "Entrada: esports y 1080p en Medio/Bajo",
  "60": "Gama estándar: 1080p en Alto/Ultra",
  "70": "Punto dulce: 1440p en Alto/Ultra",
  "80": "Gama alta: 1440p alto refresco y 4K",
  "90": "Tope de gama: 4K sin concesiones y trabajo profesional",
};

function decodeNvidia(m: RegExpMatchArray): DecodeResult {
  const prefix = m[1].toUpperCase();
  const digits = m[2];
  const suffix = (m[3] ?? "").toUpperCase().replace(/\s+/g, " ").trim();
  const gen = digits.slice(0, 2);
  const tier = digits.slice(2, 4);
  const segments: Segment[] = [
    {
      token: prefix,
      label: "Prefijo",
      meaning:
        prefix === "RTX"
          ? "Tiene núcleos de trazado de rayos (RT) y núcleos Tensor para DLSS."
          : "GTX: sin núcleos RT ni DLSS. Tecnología anterior.",
    },
    {
      token: gen,
      label: "Generación",
      meaning: NV_GEN[gen] ?? "Generación no reconocida.",
    },
    {
      token: tier,
      label: "Gama real",
      meaning: NV_TIER[tier] ?? "Gama no estándar.",
    },
  ];
  if (suffix) {
    segments.push({
      token: suffix,
      label: "Sufijo",
      meaning:
        suffix === "TI"
          ? "Ti: versión reforzada con más núcleos que el modelo base. Ojo: algunas vienen con 8 y 16 GB."
          : suffix === "SUPER"
            ? "Super: refresco de mitad de generación con más núcleos y mejor precio/rendimiento."
            : "Ti Super: refresco con más núcleos y más VRAM que la Ti original.",
    });
  }
  const normalized = `${prefix} ${digits}${suffix ? " " + (suffix === "TI" ? "Ti" : suffix === "SUPER" ? "Super" : "Ti Super") : ""}`;
  const tierN = Number(tier);
  const verdict =
    tierN <= 50
      ? "Gama de entrada: no la compres para juegos AAA nuevos."
      : tierN === 60
        ? "Buena para 1080p. Revisa que tenga al menos 12 GB si quieres durar varios años."
        : tierN === 70
          ? "La gama más equilibrada para 1440p."
          : "Alta gama: solo vale la pena con monitor 1440p de alto refresco o 4K.";
  return { kind: "GPU", brand: "NVIDIA", normalized, segments, verdict };
}

// ───────────────────────── AMD Radeon
const AMD_GEN: Record<string, string> = {
  "9": "RX 9000 · RDNA 4 (2025) · FSR 4 con IA y mejor trazado de rayos",
  "7": "RX 7000 · RDNA 3 (2022–2024) · FSR 3.1",
  "6": "RX 6000 · RDNA 2 (2020–2022) · primera generación con RT",
  "5": "RX 5000 · RDNA 1 (2019) · sin trazado de rayos",
};
const AMD_TIER: Record<string, string> = {
  "4": "Entrada básica",
  "5": "Entrada: 1080p en Medio",
  "6": "Gama estándar: 1080p en Alto/Ultra",
  "7": "Gama media-alta: 1440p",
  "8": "Gama alta: 1440p alto refresco",
  "9": "Tope de gama: 4K",
};

function decodeAmdGpu(m: RegExpMatchArray): DecodeResult {
  const digits = m[1];
  const suffix = (m[2] ?? "").toUpperCase();
  const segments: Segment[] = [
    {
      token: "RX",
      label: "Prefijo",
      meaning: "Radeon RX: línea gamer de AMD.",
    },
  ];
  let tierKey = "";

  if (digits.length === 3) {
    segments.push({
      token: digits[0],
      label: "Generación",
      meaning:
        digits[0] === "5"
          ? "RX 500 · Polaris (2017) · sin RT ni reescalado moderno"
          : "Generación Polaris/GCN antigua",
    });
    segments.push({
      token: digits[1],
      label: "Gama",
      meaning:
        Number(digits[1]) >= 8
          ? "Era la gama media de su época; hoy es entrada."
          : "Entrada básica.",
    });
    tierKey = "5";
  } else {
    const gen = digits[0];
    segments.push({
      token: gen,
      label: "Generación",
      meaning: AMD_GEN[gen] ?? "Generación no reconocida.",
    });
    if (gen === "9" && digits[1] === "0") {
      // RX 9070 / 9060: AMD adoptó la numeración de NVIDIA (60 ≈ xx60, 70 ≈ xx70)
      const t = digits.slice(2, 4);
      tierKey = t === "70" ? "7" : t === "60" ? "6" : t === "50" ? "5" : "8";
      segments.push({
        token: t,
        label: "Gama real",
        meaning: `${AMD_TIER[tierKey] ?? "Gama"} — desde la RX 9000 AMD usa la misma numeración que NVIDIA (9070 ≈ xx70).`,
      });
    } else {
      tierKey = digits[1];
      segments.push({
        token: digits[1],
        label: "Gama real",
        meaning: AMD_TIER[tierKey] ?? "Gama no estándar.",
      });
      segments.push({
        token: digits.slice(2),
        label: "Variante",
        meaning:
          digits.slice(2) === "50"
            ? "50: refresco con memorias más rápidas."
            : "00: modelo base de esa gama.",
      });
    }
  }

  if (suffix) {
    segments.push({
      token: suffix,
      label: "Sufijo",
      meaning:
        suffix === "XTX"
          ? "XTX: la versión más extrema, con más núcleos y VRAM."
          : suffix === "XT"
            ? "XT: más núcleos y frecuencia que el modelo sin letras."
            : "GRE: edición recortada entre el modelo base y la XT.",
    });
  } else {
    segments.push({
      token: "—",
      label: "Sin letras",
      meaning: "Modelo base de esa gama.",
    });
  }

  const normalized = `RX ${digits}${suffix ? " " + suffix : ""}`;
  const t = Number(tierKey);
  const verdict =
    digits.length === 3
      ? "Tarjeta antigua: sirve para esports, pero ya no recibe drivers nuevos."
      : t <= 5
        ? "Gama de entrada: limitada para juegos AAA."
        : t === 6
          ? "Buena para 1080p. Prefiere la versión de 16 GB si existe."
          : "Muy buena relación FPS por dólar para 1440p.";
  return { kind: "GPU", brand: "AMD", normalized, segments, verdict };
}

// ───────────────────────── Intel Arc
function decodeArc(m: RegExpMatchArray): DecodeResult {
  const letter = m[1].toUpperCase();
  const tier = m[2];
  const variant = m[3];
  const gens: Record<string, string> = {
    A: "A · Alchemist (2022) · 1.ª generación",
    B: "B · Battlemage (2024–2025) · 2.ª generación, XeSS 2",
    C: "C · Celestial · próxima generación",
  };
  const tiers: Record<string, string> = {
    "3": "Entrada",
    "5": "Calidad-precio 1080p / 1440p",
    "7": "Gama media-alta",
  };
  const normalized = `Arc ${letter}${tier}${variant}`;
  return {
    kind: "GPU",
    brand: "Intel",
    normalized,
    segments: [
      {
        token: "ARC",
        label: "Marca",
        meaning: "Intel Arc: tarjetas gráficas dedicadas de Intel.",
      },
      {
        token: letter,
        label: "Generación",
        meaning:
          gens[letter] ??
          "Generación no reconocida. Orden alfabético = generación.",
      },
      {
        token: tier,
        label: "Gama real",
        meaning: tiers[tier] ?? "Gama no estándar.",
      },
      {
        token: variant,
        label: "Variante",
        meaning: "Posición dentro de la gama (80 > 70 > 50).",
      },
    ],
    verdict:
      "Mucha VRAM por poco dinero. Necesita CPU moderna y Resizable BAR activado.",
  };
}

// ───────────────────────── AMD Ryzen
function decodeRyzen(m: RegExpMatchArray): DecodeResult {
  const tier = m[1];
  const digits = m[2];
  const suffix = (m[3] ?? "").toUpperCase();
  const gens: Record<string, string> = {
    "9": "9000 · Zen 5 (2024) · AM5 + DDR5",
    "8": "8000 · Zen 4 APU (2024) · AM5 + DDR5",
    "7": "7000 · Zen 4 (2022) · AM5 + DDR5",
    "5": "5000 · Zen 3 (2020–2024) · AM4 + DDR4",
    "4": "4000 · Zen 2 APU · AM4",
    "3": "3000 · Zen 2 (2019) · AM4",
  };
  const tiers: Record<string, string> = {
    "3": "Ryzen 3: entrada, 4 núcleos",
    "5": "Ryzen 5: el punto dulce para jugar, 6 núcleos",
    "7": "Ryzen 7: 8 núcleos, juego + streaming",
    "9": "Ryzen 9: 12–16 núcleos, trabajo pesado",
  };
  const suf: Record<string, string> = {
    X3D: "X3D: 3D V-Cache, caché L3 gigante. Lo mejor para juegos.",
    X: "X: frecuencias más altas que el modelo sin letra.",
    XT: "XT: refresco con un poco más de frecuencia.",
    G: "G: incluye gráficos integrados (APU). Menos caché.",
    GT: "GT: APU refrescada.",
    F: "F: sin gráficos integrados.",
  };
  const segments: Segment[] = [
    { token: tier, label: "Gama", meaning: tiers[tier] ?? "Gama no estándar." },
    {
      token: digits[0],
      label: "Generación",
      meaning: gens[digits[0]] ?? "Generación no reconocida.",
    },
    {
      token: digits.slice(1),
      label: "Posición",
      meaning: "Ubicación dentro de su gama: más alto = más rendimiento.",
    },
  ];
  segments.push(
    suffix
      ? {
          token: suffix,
          label: "Sufijo",
          meaning: suf[suffix] ?? "Sufijo no reconocido.",
        }
      : {
          token: "—",
          label: "Sin letra",
          meaning: "Modelo base: menos frecuencia y consumo, mejor precio.",
        },
  );
  const normalized = `Ryzen ${tier} ${digits}${suffix}`;
  const verdict =
    suffix === "X3D"
      ? "El tipo de CPU más fuerte para jugar."
      : digits[0] === "5"
        ? "Plataforma AM4: barata, pero ya sin futuro de mejoras."
        : "Plataforma AM5: buena base con margen para mejorar después.";
  return {
    kind: "CPU",
    brand: "AMD",
    normalized,
    segments,
    verdict,
    cpu: findCpu(normalized),
  };
}

// ───────────────────────── Intel Core
function decodeIntelCore(m: RegExpMatchArray): DecodeResult {
  const tier = m[1];
  const digits = m[2];
  const suffix = (m[3] ?? "").toUpperCase();
  const gen = digits.length === 5 ? digits.slice(0, 2) : digits[0];
  const tiers: Record<string, string> = {
    "3": "i3: entrada, 4 núcleos",
    "5": "i5: el punto dulce para jugar",
    "7": "i7: juego + creación de contenido",
    "9": "i9: tope de gama",
  };
  const suf: Record<string, string> = {
    K: "K: multiplicador desbloqueado (overclock).",
    F: "F: sin gráficos integrados — necesitas tarjeta de video.",
    KF: "KF: desbloqueado y sin gráficos integrados.",
    T: "T: bajo consumo.",
    H: "H: procesador de portátil.",
    HX: "HX: portátil de alto rendimiento.",
  };
  const segments: Segment[] = [
    {
      token: `i${tier}`,
      label: "Gama",
      meaning: tiers[tier] ?? "Gama no estándar.",
    },
    {
      token: gen,
      label: "Generación",
      meaning: `${gen}.ª generación${Number(gen) >= 12 ? " · LGA1700 · DDR4/DDR5" : " · plataforma antigua"}`,
    },
    {
      token: digits.slice(gen.length),
      label: "Posición",
      meaning: "Ubicación dentro de su gama: más alto = más rendimiento.",
    },
  ];
  segments.push(
    suffix
      ? {
          token: suffix,
          label: "Sufijo",
          meaning: suf[suffix] ?? "Sufijo no reconocido.",
        }
      : {
          token: "—",
          label: "Sin letra",
          meaning: "Modelo bloqueado con gráficos integrados.",
        },
  );
  const normalized = `Core i${tier}-${digits}${suffix}`;
  return {
    kind: "CPU",
    brand: "Intel",
    normalized,
    segments,
    verdict:
      Number(gen) >= 12
        ? "Generación moderna: válida para jugar en 2026."
        : "Generación antigua: limita a las GPUs actuales.",
    cpu: findCpu(normalized),
  };
}

function decodeCoreUltra(m: RegExpMatchArray): DecodeResult {
  const tier = m[1];
  const digits = m[2];
  const suffix = (m[3] ?? "").toUpperCase();
  const normalized = `Core Ultra ${tier} ${digits}${suffix}`;
  return {
    kind: "CPU",
    brand: "Intel",
    normalized,
    segments: [
      {
        token: `Ultra ${tier}`,
        label: "Gama",
        meaning:
          tier === "5"
            ? "Ultra 5: punto dulce"
            : tier === "7"
              ? "Ultra 7: gama alta"
              : "Ultra 9: tope de gama",
      },
      {
        token: digits[0],
        label: "Serie",
        meaning:
          digits[0] === "2"
            ? "Serie 200 · Arrow Lake (2024) · LGA1851 + DDR5"
            : "Serie Core Ultra",
      },
      {
        token: digits.slice(1),
        label: "Posición",
        meaning: "Ubicación dentro de su gama.",
      },
      suffix
        ? {
            token: suffix,
            label: "Sufijo",
            meaning: suffix.includes("K")
              ? "K: desbloqueado."
              : suffix.includes("F")
                ? "F: sin gráficos integrados."
                : "Sufijo de plataforma.",
          }
        : {
            token: "—",
            label: "Sin letra",
            meaning: "Modelo bloqueado estándar.",
          },
    ],
    verdict:
      "Excelente en productividad; en juegos rinde por debajo de los Ryzen X3D.",
    cpu: findCpu(normalized),
  };
}

function decodeName(input: string): DecodeResult | null {
  const q = input.trim().replace(/\s+/g, " ");
  if (!q) return null;
  let m: RegExpMatchArray | null;

  if ((m = q.match(/\b(RTX|GTX)\s*-?\s*(\d{4})\s*(TI\s*SUPER|TI|SUPER)?/i)))
    return decodeNvidia(m);
  if ((m = q.match(/\bRX\s*-?\s*(\d{3,4})\s*(XTX|XT|GRE)?/i)))
    return decodeAmdGpu(m);
  if ((m = q.match(/\bARC\s*([ABC])\s*(\d)(\d{2})/i))) return decodeArc(m);
  if ((m = q.match(/\bRYZEN\s*([3579])\s*(\d{4})\s*(X3D|XT|X|GT|G|F)?/i)))
    return decodeRyzen(m);
  if ((m = q.match(/\bULTRA\s*([579])\s*(\d{3})\s*(KF|K|F)?/i)))
    return decodeCoreUltra(m);
  if ((m = q.match(/\bI([3579])\s*-?\s*(\d{4,5})\s*(KF|K|F|T|HX|H)?/i)))
    return decodeIntelCore(m);
  // Atajos sin marca: "4060", "9070 xt", "9800x3d"
  if (
    (m = q.match(/^(\d{4})\s*(TI\s*SUPER|TI|SUPER)?$/i)) &&
    /^[1-5]0/.test(m[1])
  )
    return decodeNvidia(["", "RTX", m[1], m[2]] as unknown as RegExpMatchArray);
  if ((m = q.match(/^(\d{4})\s*(XTX|XT|GRE)$/i)))
    return decodeAmdGpu(["", m[1], m[2]] as unknown as RegExpMatchArray);
  if ((m = q.match(/^(\d{4})\s*(X3D|X|G)$/i)))
    return decodeRyzen([
      "",
      ryzenTierFromDigits(m[1]),
      m[1],
      m[2],
    ] as unknown as RegExpMatchArray);
  return null;
}

export const DECODE_EXAMPLES = [
  "RTX 5070 Ti",
  "RX 9060 XT",
  "Arc B580",
  "Ryzen 7 9800X3D",
  "Core i5-14400F",
  "Core Ultra 7 265K",
];

export function decodeModel(input: string): DecodeResult | null {
  const capacities = Array.from(
    input.matchAll(/(?:^|[^0-9])(\d{1,3})\s*G(?:B)?\b/gi),
    (m) => Number(m[1]),
  );
  const name = input.replace(/(\d{1,3})\s*G(?:B)?\b/gi, "").trim();
  const result = decodeName(name);
  if (!result || result.kind !== "GPU") return result;
  const variants = gpuOptions(result.normalized).sort(
    (a, b) => a.vram - b.vram,
  );
  const gpu =
    capacities.length === 1
      ? variants.find((g) => g.vram === capacities[0])
      : capacities.length === 0 && variants.length === 1
        ? variants[0]
        : undefined;
  const verdict =
    !gpu && variants.length
      ? capacities.length === 0
        ? "Elige la memoria que figura en la caja o la ficha."
        : "La capacidad indicada no corresponde a una única ficha. Elige una versión del catálogo."
      : result.verdict;
  return {
    ...result,
    verdict,
    gpu,
    variants,
    normalized: gpu?.name ?? result.normalized,
  };
}
