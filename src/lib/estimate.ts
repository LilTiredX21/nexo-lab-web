import { CPUS, type Cpu } from "@/data/cpus";
import { GPUS, type Gpu } from "@/data/gpus";

export type Resolution = "1080p" | "1440p" | "4K";
export const RESOLUTIONS: Resolution[] = ["1080p", "1440p", "4K"];

/**
 * Modelo de estimación Nexo (simplificado, para orientar — no reemplaza un benchmark real):
 * - El FPS de GPU parte del promedio 1440p Ultra y se escala por resolución.
 * - El techo de CPU sale del índice de juego (9800X3D ≈ 200 FPS en juegos exigentes).
 * - El FPS esperado es el menor de los dos: quien llega primero al límite es el cuello de botella.
 */
const RES_FACTOR: Record<Resolution, number> = { "1080p": 1.32, "1440p": 1, "4K": 0.58 };
export const VRAM_NEEDED: Record<Resolution, number> = { "1080p": 8, "1440p": 12, "4K": 16 };
const CPU_FPS_PER_POINT = 2.06;

export function vramPenalty(gpu: Gpu, res: Resolution) {
  const need = VRAM_NEEDED[res];
  if (gpu.vram >= need) return 1;
  if (gpu.vram >= need - 4) return 0.88;
  return 0.75;
}

export const gpuFps = (gpu: Gpu, res: Resolution) =>
  gpu.fps1440 * RES_FACTOR[res] * vramPenalty(gpu, res);

export const cpuCap = (cpu: Cpu) => cpu.gaming * CPU_FPS_PER_POINT;

export type Alert = { level: "ok" | "warn" | "crit"; title: string; detail: string };

export type CheckResult = {
  fps: number;
  gpuLimit: number;
  cpuLimit: number;
  limiter: "GPU" | "CPU" | "BALANCEADO";
  bottleneckPct: number;
  psu: number;
  alerts: Alert[];
  gpuUpgrades: Gpu[];
  cpuUpgrades: Cpu[];
};

export function estimatePsu(gpu: Gpu, cpu: Cpu) {
  const raw = (gpu.tbp + cpu.tdp * 1.35 + 75) * 1.3;
  return Math.max(450, Math.ceil(raw / 50) * 50);
}

export function runCheck(cpu: Cpu, gpu: Gpu, ramGb: number, res: Resolution): CheckResult {
  const gpuLimit = gpuFps(gpu, res);
  const cpuLimit = cpuCap(cpu);
  const fps = Math.min(gpuLimit, cpuLimit);

  let limiter: CheckResult["limiter"] = "BALANCEADO";
  let bottleneckPct = 0;
  if (cpuLimit < gpuLimit * 0.92) {
    limiter = "CPU";
    bottleneckPct = (1 - cpuLimit / gpuLimit) * 100;
  } else if (gpuLimit < cpuLimit * 0.92) {
    limiter = "GPU";
    bottleneckPct = (1 - gpuLimit / cpuLimit) * 100;
  }

  const alerts: Alert[] = [];
  const need = VRAM_NEEDED[res];

  if (gpu.vram < need) {
    alerts.push({
      level: gpu.vram <= need - 4 ? "crit" : "warn",
      title: `VRAM ${gpu.vram} GB < ${need} GB recomendados`,
      detail: `A ${res} en Ultra, los juegos nuevos llenan la memoria de video: aparecen tirones (1% low) y texturas borrosas. Baja texturas a Alto o usa reescalado.`,
    });
  } else {
    alerts.push({ level: "ok", title: `VRAM ${gpu.vram} GB suficiente`, detail: `Cumple los ${need} GB recomendados para ${res} Ultra.` });
  }

  if (limiter === "CPU" && bottleneckPct > 12) {
    alerts.push({
      level: bottleneckPct > 25 ? "crit" : "warn",
      title: `CPU limita ~${Math.round(bottleneckPct)}%`,
      detail: `Tu ${gpu.name} podría dar más FPS a ${res}, pero el ${cpu.name} no alcanza a alimentarla. Subir resolución o mejorar CPU aprovecha mejor la GPU.`,
    });
  }

  if (ramGb < 16) {
    alerts.push({ level: "crit", title: `${ramGb} GB de RAM`, detail: "Por debajo del mínimo actual para juegos. 16 GB es lo mínimo; 32 GB es lo ideal en 2026." });
  } else if (ramGb < 32) {
    alerts.push({ level: "ok", title: `${ramGb} GB de RAM`, detail: "Suficiente para la mayoría de juegos. 32 GB ayuda si haces streaming o juegas títulos muy pesados." });
  } else {
    alerts.push({ level: "ok", title: `${ramGb} GB de RAM`, detail: "Sobrado para juegos y multitarea." });
  }

  if (gpu.brand === "Intel") {
    alerts.push({ level: "warn", title: "Activa Resizable BAR", detail: "Las Intel Arc pierden mucho rendimiento sin Resizable BAR (ReBAR) activado en la BIOS." });
  }

  if (gpu.upscaler === "FSR 1 (driver)") {
    alerts.push({ level: "warn", title: "Sin reescalado moderno", detail: "Esta GPU no soporta DLSS/FSR 4/XeSS 2 por hardware; en juegos nuevos dependerás de bajar calidad." });
  }

  const gpuUpgrades = GPUS.filter((g) => g.vram >= need && gpuFps(g, res) >= gpuLimit * 1.3)
    .sort((a, b) => a.msrp - b.msrp)
    .slice(0, 3);

  const sameSocket = CPUS.filter((c) => c.socket === cpu.socket && cpuCap(c) >= cpuLimit * 1.08).sort((a, b) => b.gaming - a.gaming);
  const cpuUpgrades = sameSocket.slice(0, 2);

  return { fps, gpuLimit, cpuLimit, limiter, bottleneckPct, psu: estimatePsu(gpu, cpu), alerts, gpuUpgrades, cpuUpgrades };
}

/** FPS por cada 100 USD de precio de lanzamiento (1440p). */
export const gpuValue = (gpu: Gpu) => (gpu.fps1440 / gpu.msrp) * 100;
export const cpuValue = (cpu: Cpu) => (cpu.gaming / cpu.msrp) * 100;
