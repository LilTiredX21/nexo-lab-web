/**
 * Catálogo de CPUs — Nexo Lab (actualizado 8 diciembre 2026)
 *
 * gaming: índice de rendimiento en juegos a 1080p con GPU de gama tope (escala del
 * "CPU Benchmarks Hierarchy" de Tom's Hardware, Ryzen 7 9800X3D ≈ 97).
 * streetUsd: precio de calle aproximado verificado el 8 dic 2026 en Amazon US (ZIP 33101).
 */

export type CpuBrand = "AMD" | "Intel";

export type Cpu = {
  id: string;
  name: string;
  brand: CpuBrand;
  socket: "AM5" | "AM4" | "LGA1851" | "LGA1700";
  ram: "DDR5" | "DDR4" | "DDR4/DDR5";
  year: number;
  cores: number;
  threads: number;
  tdp: number;
  msrp: number;
  streetUsd?: number;
  gaming: number;
  measured: boolean;
  igpu: boolean;
  note?: string;
};

export const CPUS: Cpu[] = [
  // ── AMD AM5
  { id: "r7-9800x3d", name: "Ryzen 7 9800X3D", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2024, cores: 8, threads: 16, tdp: 120, msrp: 479, streetUsd: 417, gaming: 97, measured: true, igpu: true, note: "3D V-Cache: el procesador gamer de referencia." },
  { id: "r7-7800x3d", name: "Ryzen 7 7800X3D", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2023, cores: 8, threads: 16, tdp: 120, msrp: 449, gaming: 85.6, measured: true, igpu: true },
  { id: "r7-9700x", name: "Ryzen 7 9700X", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2024, cores: 8, threads: 16, tdp: 65, msrp: 359, streetUsd: 269, gaming: 74, measured: false, igpu: true },
  { id: "r5-9600x", name: "Ryzen 5 9600X", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2024, cores: 6, threads: 12, tdp: 65, msrp: 279, streetUsd: 173, gaming: 71, measured: false, igpu: true, note: "Excelente relación FPS/dólar en dic 2026 ($173 US · $1.05M COP · $3.4K–$4.4K MXN)." },
  { id: "r5-7600x", name: "Ryzen 5 7600X", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2022, cores: 6, threads: 12, tdp: 105, msrp: 299, streetUsd: 157, gaming: 67.3, measured: true, igpu: true, note: "Más barato en Amazon US ($157) que el 7600 no-X." },
  { id: "r5-7600", name: "Ryzen 5 7600", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2023, cores: 6, threads: 12, tdp: 65, msrp: 229, streetUsd: 230, gaming: 65, measured: false, igpu: true },
  { id: "r5-8600g", name: "Ryzen 5 8600G", brand: "AMD", socket: "AM5", ram: "DDR5", year: 2024, cores: 6, threads: 12, tdp: 65, msrp: 229, gaming: 55, measured: false, igpu: true, note: "APU: gráficos Radeon 760M, menos caché L3." },

  // ── AMD AM4
  { id: "r7-5800x3d", name: "Ryzen 7 5800X3D", brand: "AMD", socket: "AM4", ram: "DDR4", year: 2022, cores: 8, threads: 16, tdp: 105, msrp: 449, gaming: 70, measured: false, igpu: false },
  { id: "r7-5700x3d", name: "Ryzen 7 5700X3D", brand: "AMD", socket: "AM4", ram: "DDR4", year: 2024, cores: 8, threads: 16, tdp: 105, msrp: 249, gaming: 67, measured: false, igpu: false, note: "La mejor mejora final para una placa AM4." },
  { id: "r7-5700x", name: "Ryzen 7 5700X", brand: "AMD", socket: "AM4", ram: "DDR4", year: 2022, cores: 8, threads: 16, tdp: 65, msrp: 299, streetUsd: 188, gaming: 57, measured: false, igpu: false },
  { id: "r5-5600x", name: "Ryzen 5 5600X", brand: "AMD", socket: "AM4", ram: "DDR4", year: 2020, cores: 6, threads: 12, tdp: 65, msrp: 299, streetUsd: 141, gaming: 56, measured: false, igpu: false },
  { id: "r5-5600", name: "Ryzen 5 5600", brand: "AMD", socket: "AM4", ram: "DDR4", year: 2022, cores: 6, threads: 12, tdp: 65, msrp: 199, streetUsd: 138, gaming: 54, measured: false, igpu: false },
  { id: "r5-5500", name: "Ryzen 5 5500", brand: "AMD", socket: "AM4", ram: "DDR4", year: 2022, cores: 6, threads: 12, tdp: 65, msrp: 159, streetUsd: 100, gaming: 47, measured: false, igpu: false, note: "6 núcleos con disipador incluido ($100 US). Usa PCIe 3.0; ideal con GPUs x16 como RX 6600 / RTX 3060." },

  // ── Intel LGA1851 (Core Ultra 200S)
  { id: "cu9-285k", name: "Core Ultra 9 285K", brand: "Intel", socket: "LGA1851", ram: "DDR5", year: 2024, cores: 24, threads: 24, tdp: 125, msrp: 589, gaming: 71.8, measured: true, igpu: true },
  { id: "cu7-265k", name: "Core Ultra 7 265K", brand: "Intel", socket: "LGA1851", ram: "DDR5", year: 2024, cores: 20, threads: 20, tdp: 125, msrp: 394, gaming: 70, measured: false, igpu: true },
  { id: "cu5-245k", name: "Core Ultra 5 245K", brand: "Intel", socket: "LGA1851", ram: "DDR5", year: 2024, cores: 14, threads: 14, tdp: 125, msrp: 309, gaming: 66, measured: false, igpu: true },

  // ── Intel LGA1700 (12.ª–14.ª gen)
  { id: "i7-14700k", name: "Core i7-14700K", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2023, cores: 20, threads: 28, tdp: 125, msrp: 409, gaming: 76, measured: false, igpu: true },
  { id: "i5-14600k", name: "Core i5-14600K", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2023, cores: 14, threads: 20, tdp: 125, msrp: 319, streetUsd: 245, gaming: 72.8, measured: true, igpu: true },
  { id: "i5-14400f", name: "Core i5-14400F", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2024, cores: 10, threads: 16, tdp: 65, msrp: 196, streetUsd: 150, gaming: 61, measured: false, igpu: false, note: "Clave para armar con DDR4 sin pagar $480+ de DDR5 en 2026 ($150 US)." },
  { id: "i5-13400f", name: "Core i5-13400F", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2023, cores: 10, threads: 16, tdp: 65, msrp: 196, gaming: 59, measured: false, igpu: false },
  { id: "i5-12400f", name: "Core i5-12400F", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2022, cores: 6, threads: 12, tdp: 65, msrp: 167, streetUsd: 154, gaming: 56, measured: false, igpu: false },
  { id: "i3-14100f", name: "Core i3-14100F", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2024, cores: 4, threads: 8, tdp: 58, msrp: 109, streetUsd: 95, gaming: 51, measured: false, igpu: false, note: "Alternativa económica ($95 US) con PCIe 4.0, aunque 4 núcleos sufren más en títulos muy demandantes." },
  { id: "i3-12100f", name: "Core i3-12100F", brand: "Intel", socket: "LGA1700", ram: "DDR4/DDR5", year: 2022, cores: 4, threads: 8, tdp: 58, msrp: 97, gaming: 48, measured: false, igpu: false },
];

export const getCpu = (id: string) => CPUS.find((c) => c.id === id);
