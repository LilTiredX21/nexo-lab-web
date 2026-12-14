"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { BUILDS, type PartRole, type PriceTag } from "@/data/builds";
import { CPUS } from "@/data/cpus";
import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS, type GlossaryCategory } from "@/data/glossary";
import { GPUS } from "@/data/gpus";
import { DATA_VERIFIED_AT, SOURCES } from "@/data/sources";
import { CHANNEL_VIDEOS } from "@/data/videos";
import { hasAffiliateConfig } from "@/lib/affiliate";
import { DECODE_EXAMPLES, decodeModel } from "@/lib/decode";
import {
  cpuCap,
  cpuValue,
  gpuFps,
  gpuValue,
  RESOLUTIONS,
  type Resolution,
  runCheck,
  VRAM_NEEDED,
} from "@/lib/estimate";
import { NexoMark } from "./NexoMark";
import { Bar, BuyLinks, Panel, Stat, usd } from "./ui";

type Mode = "builds" | "learn" | "decode" | "check" | "compare";
type RegionFilter = "ALL" | "CO" | "MX" | "AR" | "US";

const REGION_OPTIONS: { id: RegionFilter; label: string; note: string }[] = [
  { id: "ALL", label: "TODOS", note: "Todas las regiones verificadas" },
  { id: "CO", label: "CO · COP", note: "TRM ref. ~$3,500 COP" },
  { id: "MX", label: "MX · MXN", note: "TC ref. ~$19.8 MXN" },
  { id: "AR", label: "AR · ARS", note: "TC ref. ~$1,620 ARS" },
  { id: "US", label: "US · USD", note: "Amazon US ref. (ZIP 33101)" },
];

const MODES: { id: Mode; key: string; name: string; cmd: string }[] = [
  { id: "builds", key: "01 // PRESUPUESTOS", name: "$ nexo builds", cmd: "nexo builds --tier=2026" },
  { id: "learn", key: "02 // APRENDE", name: "$ nexo learn", cmd: "nexo learn --basico" },
  { id: "decode", key: "03 // NOMENCLATURA", name: "$ nexo decode", cmd: "nexo decode --model" },
  { id: "check", key: "04 // AUDITORÍA", name: "$ nexo check", cmd: "nexo check --bottleneck --vram" },
  { id: "compare", key: "05 // CARA A CARA", name: "$ nexo compare", cmd: "nexo compare --benchmark" },
];

const ROLE_TO_GLOSSARY: Record<PartRole, GlossaryCategory> = {
  CPU: "CPU",
  GPU: "GPU",
  BOARD: "BOARD",
  RAM: "RAM",
  SSD: "SSD",
  PSU: "PSU",
  CASE: "CASE",
};

const normText = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function formatLocalEstimate(usdAmount: number, region: RegionFilter): string | null {
  if (region === "CO") return `~$${((usdAmount * 3500) / 1_000_000).toFixed(2)}M COP ref. TRM`;
  if (region === "MX") return `~$${(Math.round((usdAmount * 19.8) / 100) * 100).toLocaleString("en-US")} MXN ref.`;
  if (region === "AR") return `~$${((usdAmount * 1620) / 1_000_000).toFixed(2)}M ARS ref.`;
  return null;
}

function getVisiblePrices(prices: PriceTag[], region: RegionFilter): { items: (PriceTag & { match?: boolean })[]; fallback: boolean } {
  if (region === "ALL") return { items: prices, fallback: false };
  const exact = prices.filter((p) => p.region === region);
  const used = prices.filter((p) => p.region === "USADA");
  if (exact.length > 0) {
    return {
      items: [...exact.map((p) => ({ ...p, match: true })), ...used],
      fallback: false,
    };
  }
  return { items: prices, fallback: true };
}

function parseCost(raw: string): number {
  const cleaned = raw.replace(/[^0-9.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function NexoTerminal() {
  const [mode, setMode] = useState<Mode>("builds");
  const panelRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // 02: learn (glossary) state
  const [learnCat, setLearnCat] = useState<"ALL" | GlossaryCategory>("ALL");
  const [learnQuery, setLearnQuery] = useState<string>("");
  const [onlyEssential, setOnlyEssential] = useState<boolean>(false);
  const [openTerms, setOpenTerms] = useState<Record<string, boolean>>({});

  // 03: decode state
  const [query, setQuery] = useState<string>("RTX 5070 Ti");
  const [activeSeg, setActiveSeg] = useState<number>(0);
  const decoded = useMemo(() => decodeModel(query), [query]);

  // 04: check state
  const [checkCpuId, setCheckCpuId] = useState<string>("i5-14400f");
  const [checkGpuId, setCheckGpuId] = useState<string>("rx-9060-xt-16");
  const [checkRam, setCheckRam] = useState<number>(32);
  const [checkRes, setCheckRes] = useState<Resolution>("1080p");
  const [ruleBoard, setRuleBoard] = useState<string>("");
  const [ruleRam, setRuleRam] = useState<string>("");
  const [ruleGpu, setRuleGpu] = useState<string>("");

  // 05: compare state
  const [cmpKind, setCmpKind] = useState<"GPU" | "CPU">("GPU");
  const [cmpRes, setCmpRes] = useState<Resolution>("1440p");
  const [gpuAId, setGpuAId] = useState<string>("rx-9060-xt-16");
  const [gpuBId, setGpuBId] = useState<string>("rtx-5060");
  const [cpuAId, setCpuAId] = useState<string>("r7-9800x3d");
  const [cpuBId, setCpuBId] = useState<string>("cu9-285k");

  // 01: builds state
  const [region, setRegion] = useState<RegionFilter>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedRoutes, setSelectedRoutes] = useState<Record<string, string>>(() =>
    Object.fromEntries(BUILDS.map((b) => [b.id, b.defaultRouteId]))
  );
  const [openAlts, setOpenAlts] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncTabFromUrl = () => {
      const h = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab")?.toLowerCase();
      if (h === "#presupuestos" || h === "#builds" || tab === "builds" || tab === "presupuestos") {
        setMode("builds");
      } else if (h === "#aprende" || h === "#learn" || h === "#glosario" || tab === "learn" || tab === "aprende") {
        setMode("learn");
      } else if (h === "#decode" || h === "#nomenclatura" || tab === "decode") {
        setMode("decode");
      } else if (
        tab === "check" ||
        tab === "calc" ||
        tab === "calculadora" ||
        h === "#auditoria" ||
        h === "#calculadora" ||
        h === "#regla-ram"
      ) {
        setMode("check");
      } else if (tab === "compare" || h === "#comparar") {
        setMode("compare");
      }
      const bParam = params.get("board");
      const rParam = params.get("ram");
      const gParam = params.get("gpu");
      if (bParam) setRuleBoard(bParam);
      if (rParam) setRuleRam(rParam);
      if (gParam) setRuleGpu(gParam);
    };
    const rafId = window.requestAnimationFrame(syncTabFromUrl);
    window.addEventListener("hashchange", syncTabFromUrl);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", syncTabFromUrl);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const filteredTerms = useMemo(() => {
    const q = normText(learnQuery.trim());
    return GLOSSARY_TERMS.filter((t) => {
      if (learnCat !== "ALL" && t.category !== learnCat) return false;
      if (onlyEssential && t.level !== "ESENCIAL") return false;
      if (!q) return true;
      return normText(`${t.term} ${t.shortTag} ${t.simple} ${t.analogy} ${t.category}`).includes(q);
    });
  }, [learnCat, learnQuery, onlyEssential]);

  const ruleCheck = useMemo(() => {
    const board = parseCost(ruleBoard);
    const ram = parseCost(ruleRam);
    const gpu = parseCost(ruleGpu);
    if (gpu <= 0 || board + ram <= 0) return null;
    const combo = board + ram;
    const ratioPct = Math.round((combo / gpu) * 100);
    const level: "ok" | "warn" | "crit" = ratioPct >= 100 ? "crit" : ratioPct >= 68 ? "warn" : "ok";
    return { board, ram, gpu, combo, ratioPct, level };
  }, [ruleBoard, ruleRam, ruleGpu]);

  function scrollToPanel() {
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openGlossary(cat: "ALL" | GlossaryCategory, searchTerm = "") {
    setLearnCat(cat);
    setLearnQuery(searchTerm);
    setOnlyEssential(false);
    setMode("learn");
    if (searchTerm) {
      const q = normText(searchTerm);
      const hits = Object.fromEntries(
        GLOSSARY_TERMS.filter((t) => normText(t.term).includes(q)).map((t) => [t.id, true])
      );
      setOpenTerms((prev) => ({ ...prev, ...hits }));
    }
    scrollToPanel();
  }

  const checkCpu = CPUS.find((c) => c.id === checkCpuId) ?? CPUS[0];
  const checkGpu = GPUS.find((g) => g.id === checkGpuId) ?? GPUS[0];
  const checkResult = useMemo(
    () => runCheck(checkCpu, checkGpu, checkRam, checkRes),
    [checkCpu, checkGpu, checkRam, checkRes]
  );

  const gpuA = GPUS.find((g) => g.id === gpuAId) ?? GPUS[0];
  const gpuB = GPUS.find((g) => g.id === gpuBId) ?? GPUS[1];
  const cpuA = CPUS.find((c) => c.id === cpuAId) ?? CPUS[0];
  const cpuB = CPUS.find((c) => c.id === cpuBId) ?? CPUS[1];

  const activeMeta = MODES.find((m) => m.id === mode)!;

  function loadBuildIntoAuditor(cpuId: string, gpuId: string, ramGb: number, res: Resolution) {
    setCheckCpuId(cpuId);
    setCheckGpuId(gpuId);
    setCheckRam(ramGb);
    setCheckRes(res);
    setMode("check");
    scrollToPanel();
  }

  return (
    <main id="top" className="shell">
      <header className="topbar">
        <a href="#top" className="brand">
          <NexoMark />
          <span className="brand-name">NEXO LAB</span>
        </a>
        <span className="handle">@NexoLabCO21 // CLI v2.0</span>
      </header>

      <section className="hero">
        <h1>
          DECODIFICA TU <span className="dim">HARDWARE.</span>
        </h1>
        <p>
          Presupuestos reales dic 2026 por país, glosario desde cero para entender cada pieza (SSD, +12V, VRAM, RAM),
          traductor de modelos y auditor de cuello de botella ({DATA_VERIFIED_AT}).
        </p>
        <div className="row" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setMode("builds");
              scrollToPanel();
            }}
          >
            [ VER 3 PRESUPUESTOS → ]
          </button>
          <button type="button" className="btn ghost" onClick={() => openGlossary("ALL")}>
            [ APRENDE LO BÁSICO ]
          </button>
          <span className="cmd" style={{ marginTop: 0 }}>
            <b>$</b> {activeMeta.cmd}
            <span className="cursor" aria-hidden="true" />
          </span>
        </div>
      </section>

      <div ref={panelRef} id="panel-root" style={{ scrollMarginTop: 14 }} />

      <nav className="tabs" role="tablist" aria-label="Herramientas Nexo Lab">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            type="button"
            aria-selected={mode === m.id}
            className="tab"
            onClick={() => setMode(m.id)}
          >
            <span className="tab-key">{m.key}</span>
            <span className="tab-name">{m.name}</span>
          </button>
        ))}
      </nav>

      {/* ────────────────── 02: LEARN (GLOSARIO) ────────────────── */}
      {mode === "learn" ? (
        <Panel
          title="nexo.learn.glosario"
          badge={`[ ${filteredTerms.length} / ${GLOSSARY_TERMS.length} CONCEPTOS ]`}
          inverted
        >
          <div className="stack">
            <div className="market-banner">
              <p>
                <b>EMPIEZA DESDE CERO:</b> Si ves siglas como <b>NVMe PCIe 4.0</b>, <b>riel +12V</b>, <b>VRAM</b>,{" "}
                <b>VRM</b> o <b>EXPO/XMP</b> y no sabes si importan al comprar, aquí tienes cada término traducido a
                español simple con analogía, qué buscar y qué evitar.
              </p>
              <button
                type="button"
                className="chip"
                aria-pressed={onlyEssential}
                onClick={() => setOnlyEssential((v) => !v)}
              >
                {onlyEssential ? "[ ✓ SOLO ESENCIALES ]" : "[ FILTRAR: SOLO ESENCIALES ]"}
              </button>
            </div>

            <div className="field">
              <label htmlFor="learn-search" className="label">
                Busca cualquier término o componente
              </label>
              <div className="prompt">
                <span>$ learn</span>
                <input
                  id="learn-search"
                  className="input"
                  value={learnQuery}
                  onChange={(e) => setLearnQuery(e.target.value)}
                  placeholder="Ej. nvme, pcie 3.0, +12v, vram, cl30, expo, vrm, airflow..."
                />
              </div>
            </div>

            <div className="row" role="group" aria-label="Filtrar por componente">
              {GLOSSARY_CATEGORIES.map((c) => {
                const count =
                  c.id === "ALL"
                    ? GLOSSARY_TERMS.length
                    : GLOSSARY_TERMS.filter((t) => t.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="chip"
                    aria-pressed={learnCat === c.id}
                    onClick={() => setLearnCat(c.id)}
                  >
                    {c.label} ({count})
                  </button>
                );
              })}
            </div>

            {filteredTerms.length === 0 ? (
              <div className="stat">
                <span className="label">[ SIN RESULTADOS ]</span>
                <p className="text" style={{ marginTop: 4 }}>
                  No encontramos &ldquo;{learnQuery}&rdquo;. Prueba con <b>NVMe</b>, <b>+12V</b>, <b>VRAM</b>,{" "}
                  <b>DDR5</b>, <b>VRM</b> o limpia los filtros.
                </p>
                <button
                  type="button"
                  className="btn ghost"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    setLearnCat("ALL");
                    setLearnQuery("");
                    setOnlyEssential(false);
                  }}
                >
                  [ VER TODOS LOS TÉRMINOS ]
                </button>
              </div>
            ) : (
              <div className="learn-grid">
                {filteredTerms.map((item) => {
                  const autoExpand = learnQuery.trim().length > 0 || learnCat !== "ALL";
                  const isOpen = openTerms[item.id] ?? autoExpand;
                  return (
                    <article key={item.id} className="learn-card">
                      <div className="row" style={{ justifyContent: "space-between", gap: 6 }}>
                        <span className="part-role">[ {item.category} ]</span>
                        <span className={`cond-badge${item.level === "ESENCIAL" ? " ok" : ""}`}>
                          {item.level}
                        </span>
                      </div>
                      <div>
                        <h3 className="learn-title">{item.term}</h3>
                        <div className="learn-sub">{item.shortTag}</div>
                      </div>
                      <p className="text">{item.simple}</p>

                      {isOpen ? (
                        <div className="learn-details">
                          <div className="learn-row analogy">
                            <span>EN SIMPLE //</span>
                            <p>{item.analogy}</p>
                          </div>
                          <div className="learn-row good">
                            <span>✓ QUÉ BUSCAR //</span>
                            <p>{item.lookFor}</p>
                          </div>
                          <div className="learn-row bad">
                            <span>✕ QUÉ EVITAR //</span>
                            <p>{item.avoid}</p>
                          </div>
                          <div className="row" style={{ justifyContent: "space-between", marginTop: 4 }}>
                            {item.relatedMode ? (
                              <button
                                type="button"
                                className="alt-toggle"
                                onClick={() => {
                                  setMode(item.relatedMode!);
                                  scrollToPanel();
                                }}
                              >
                                {item.relatedMode === "builds"
                                  ? "[ APLICAR EN PRESUPUESTOS → ]"
                                  : item.relatedMode === "check"
                                    ? "[ PROBAR EN AUDITOR → ]"
                                    : item.relatedMode === "decode"
                                      ? "[ IR AL TRADUCTOR → ]"
                                      : "[ COMPARAR PIEZAS → ]"}
                              </button>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              className="alt-toggle"
                              aria-expanded={true}
                              onClick={() => setOpenTerms((prev) => ({ ...prev, [item.id]: false }))}
                            >
                              [ − RESUMIR ]
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="alt-toggle"
                          aria-expanded={false}
                          onClick={() => setOpenTerms((prev) => ({ ...prev, [item.id]: true }))}
                        >
                          [ + ANALOGÍA, QUÉ BUSCAR Y QUÉ EVITAR ]
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </Panel>
      ) : null}

      {/* ────────────────── 01: DECODE ────────────────── */}
      {mode === "decode" ? (
        <Panel
          title="nexo.decode.engine"
          badge={decoded ? `[ ${decoded.brand} // ${decoded.kind} ✓ ]` : "[ WAITING_INPUT ]"}
          inverted={Boolean(decoded)}
        >
          <div className="stack">
            <div className="field">
              <label htmlFor="decode-input" className="label">
                Escribe cualquier modelo de GPU o CPU (NVIDIA, AMD Radeon, Intel Arc, Ryzen, Intel Core)
              </label>
              <div className="prompt">
                <span>$ decode</span>
                <input
                  id="decode-input"
                  className="input"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveSeg(0);
                  }}
                  placeholder="Ej. RTX 5070 Ti, RX 9060 XT, Arc B580, Ryzen 7 9800X3D, i5-14400F..."
                />
              </div>
            </div>

            <div className="row">
              <span className="label">Ejemplos rápidos:</span>
              {DECODE_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  className="chip"
                  aria-pressed={query.toLowerCase() === ex.toLowerCase()}
                  onClick={() => {
                    setQuery(ex);
                    setActiveSeg(0);
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>

            {decoded ? (
              <div className="stack" style={{ marginTop: 6 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <span className="label">MODELO DECODIFICADO</span>
                    <div className="h2">{decoded.normalized}</div>
                  </div>
                  <span className="badge inv">
                    [ {decoded.brand} {decoded.kind} ]
                  </span>
                </div>

                <div className="model-line">
                  {decoded.segments.map((s, idx) => (
                    <button
                      key={`${s.label}-${idx}`}
                      type="button"
                      className={`token${activeSeg === idx ? " on" : ""}`}
                      onClick={() => setActiveSeg(idx)}
                      style={{ cursor: "pointer", textAlign: "left" }}
                    >
                      <small>{s.label}</small>
                      <b>{s.token}</b>
                    </button>
                  ))}
                </div>

                <div className="seg-list">
                  {decoded.segments.map((s, idx) => (
                    <button
                      key={`${s.label}-row-${idx}`}
                      type="button"
                      className={`seg${activeSeg === idx ? " on" : ""}`}
                      onClick={() => setActiveSeg(idx)}
                    >
                      <div className="seg-tag">
                        <small>{s.label}</small>
                        [{s.token}]
                      </div>
                      <p>{s.meaning}</p>
                    </button>
                  ))}
                </div>

                <div className="verdict">VEREDICTO NEXO // {decoded.verdict}</div>

                {decoded.gpu ? (
                  <div className="stack">
                    <span className="label">
                      FICHA TÉCNICA EN CATÁLOGO ({decoded.gpu.measured ? "MEDIDO EN BENCHMARK" : "ESTIMADO RELATIVO"})
                    </span>
                    <div className="grid-3">
                      <Stat label="[ VRAM / BUS ]" value={`${decoded.gpu.vram} GB ${decoded.gpu.memType} (${decoded.gpu.bus}-bit)`} />
                      <Stat label="[ 1440P ULTRA PROM. ]" value={`~${Math.round(decoded.gpu.fps1440)} FPS`} />
                      <Stat label="[ CONSUMO / REESCALADO ]" value={`${decoded.gpu.tbp}W · ${decoded.gpu.upscaler}`} />
                    </div>
                    {decoded.gpu.note ? <p className="text">Nota: {decoded.gpu.note}</p> : null}
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <span className="label">MSRP lanzamiento: {usd(decoded.gpu.msrp)}</span>
                      <BuyLinks id={decoded.gpu.id} query={`${decoded.gpu.brand} ${decoded.gpu.name}`} streetUsd={decoded.gpu.streetUsd} />
                    </div>
                  </div>
                ) : null}

                {decoded.cpu ? (
                  <div className="stack">
                    <span className="label">
                      FICHA TÉCNICA EN CATÁLOGO ({decoded.cpu.measured ? "MEDIDO EN BENCHMARK" : "ESTIMADO RELATIVO"})
                    </span>
                    <div className="grid-3">
                      <Stat label="[ NÚCLEOS / HILOS ]" value={`${decoded.cpu.cores}C / ${decoded.cpu.threads}T`} />
                      <Stat label="[ PLATAFORMA ]" value={`${decoded.cpu.socket} · ${decoded.cpu.ram}`} />
                      <Stat label="[ ÍNDICE GAMING 1080P ]" value={`${decoded.cpu.gaming} pts · ${decoded.cpu.tdp}W`} />
                    </div>
                    {decoded.cpu.note ? <p className="text">Nota: {decoded.cpu.note}</p> : null}
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <span className="label">MSRP lanzamiento: {usd(decoded.cpu.msrp)}</span>
                      <BuyLinks id={decoded.cpu.id} query={`${decoded.cpu.brand} ${decoded.cpu.name}`} streetUsd={decoded.cpu.streetUsd} />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="stat">
                <span className="label">[ FORMATO NO RECONOCIDO ]</span>
                <p className="text" style={{ marginTop: 4 }}>
                  Prueba con un modelo como <b>RTX 4070 Super</b>, <b>RX 7800 XT</b>, <b>Arc B580</b>,{" "}
                  <b>Ryzen 5 7600X</b> o <b>i5-14600K</b>.
                </p>
              </div>
            )}
          </div>
        </Panel>
      ) : null}

      {/* ────────────────── 02: CHECK ────────────────── */}
      {mode === "check" ? (
        <Panel
          title="nexo.hardware.audit"
          badge={
            checkResult.limiter === "BALANCEADO"
              ? "[ BUILD BALANCEADO ✓ ]"
              : `[ LIMITANTE: ${checkResult.limiter} -${Math.round(checkResult.bottleneckPct)}% ]`
          }
          inverted={checkResult.limiter === "BALANCEADO"}
        >
          <div className="stack">
            <div id="calculadora-anti-error" className="rule-box">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <span className="label">CALCULADORA ANTI-ERROR // CUALQUIER MONEDA (COP, MXN, ARS O USD)</span>
                  <div className="learn-title" style={{ marginTop: 2 }}>
                    ¿Placa madre + RAM cuestan más que tu gráfica?
                  </div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      setRuleBoard("165");
                      setRuleRam("480");
                      setRuleGpu("520");
                    }}
                  >
                    [ EJEMPLO ]
                  </button>
                  {ruleBoard || ruleRam || ruleGpu ? (
                    <button
                      type="button"
                      className="chip"
                      onClick={() => {
                        setRuleBoard("");
                        setRuleRam("");
                        setRuleGpu("");
                      }}
                    >
                      [ LIMPIAR ]
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="grid-3">
                <div className="field">
                  <label htmlFor="rule-board" className="label">
                    Precio placa madre
                  </label>
                  <input
                    id="rule-board"
                    inputMode="decimal"
                    className="input"
                    value={ruleBoard}
                    onChange={(e) => setRuleBoard(e.target.value)}
                    placeholder="Ej. 165 o 650000"
                  />
                </div>
                <div className="field">
                  <label htmlFor="rule-ram" className="label">
                    Precio memoria RAM
                  </label>
                  <input
                    id="rule-ram"
                    inputMode="decimal"
                    className="input"
                    value={ruleRam}
                    onChange={(e) => setRuleRam(e.target.value)}
                    placeholder="Ej. 480 o 2400000"
                  />
                </div>
                <div className="field">
                  <label htmlFor="rule-gpu" className="label">
                    Precio tarjeta gráfica
                  </label>
                  <input
                    id="rule-gpu"
                    inputMode="decimal"
                    className="input"
                    value={ruleGpu}
                    onChange={(e) => setRuleGpu(e.target.value)}
                    placeholder="Ej. 520 o 2350000"
                  />
                </div>
              </div>
              {ruleCheck ? (
                <div className={`alert ${ruleCheck.level === "crit" ? "crit" : ""}`}>
                  <span className="alert-lv">
                    {ruleCheck.level === "crit"
                      ? `[ MAL REPARTIDO · ${ruleCheck.ratioPct}% ]`
                      : ruleCheck.level === "warn"
                        ? `[ ZONA LÍMITE · ${ruleCheck.ratioPct}% ]`
                        : `[ BALANCEADO ✓ · ${ruleCheck.ratioPct}% ]`}
                  </span>
                  <div>
                    <b>
                      {`Placa (${ruleCheck.board.toLocaleString("en-US")}) + RAM (${ruleCheck.ram.toLocaleString("en-US")}) = ${ruleCheck.combo.toLocaleString("en-US")} vs GPU (${ruleCheck.gpu.toLocaleString("en-US")}) — `}
                      {ruleCheck.level === "crit"
                        ? "Estás gastando igual o más en placa + RAM que en la gráfica."
                        : ruleCheck.level === "warn"
                          ? "Placa + RAM se acercan mucho al valor de la gráfica."
                          : "Buen reparto: la mayor parte de tu inversión se va a generar FPS reales."}
                    </b>
                    <p>
                      {ruleCheck.level === "crit"
                        ? "Baja a una base DDR4 (B760 o B550) y mueve esa diferencia directo a una GPU de 12–16 GB VRAM."
                        : ruleCheck.level === "warn"
                          ? "Revisa si cambiar DDR5 por DDR4 o recortar extras de placa te permite saltar a 12–16 GB de VRAM."
                          : "Confirma ahora que la fuente entregue los watts reales en el riel +12V y que la RAM sea de 2 módulos (Dual Channel)."}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="muted" style={{ fontSize: 12 }}>
                  Escribe los tres precios en la misma moneda para comprobar en segundos si tu cotización está bien
                  equilibrada.
                </p>
              )}
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="chk-cpu" className="label">
                  [ CPU // PROCESADOR ]
                </label>
                <select
                  id="chk-cpu"
                  className="select"
                  value={checkCpuId}
                  onChange={(e) => setCheckCpuId(e.target.value)}
                >
                  {CPUS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.cores}C/{c.threads}T · {c.socket})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="chk-gpu" className="label">
                  [ GPU // TARJETA DE VIDEO ]
                </label>
                <select
                  id="chk-gpu"
                  className="select"
                  value={checkGpuId}
                  onChange={(e) => setCheckGpuId(e.target.value)}
                >
                  {GPUS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.vram} GB · {g.brand})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <span className="label">[ RESOLUCIÓN OBJETIVO ]</span>
                <div className="row">
                  {RESOLUTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="chip"
                      aria-pressed={checkRes === r}
                      onClick={() => setCheckRes(r)}
                    >
                      {r} (mín. {VRAM_NEEDED[r]} GB VRAM)
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="label">[ MEMORIA RAM DEL SISTEMA ]</span>
                <div className="row">
                  {[8, 16, 32, 64].map((gb) => (
                    <button
                      key={gb}
                      type="button"
                      className="chip"
                      aria-pressed={checkRam === gb}
                      onClick={() => setCheckRam(gb)}
                    >
                      {gb} GB
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid-3">
              <Stat label={`[ FPS ESTIMADOS // ${checkRes} ULTRA ]`} value={`~${Math.round(checkResult.fps)} FPS`} />
              <Stat
                label="[ CUELLO DE BOTELLA ]"
                value={
                  checkResult.limiter === "BALANCEADO"
                    ? "Equilibrado (<8%)"
                    : `${checkResult.limiter} (${Math.round(checkResult.bottleneckPct)}%)`
                }
              />
              <div className="stat">
                <div className="row" style={{ justifyContent: "space-between", gap: 6 }}>
                  <span className="label">[ FUENTE REAL (+12V) ]</span>
                  <button
                    type="button"
                    className="role-help"
                    onClick={() => openGlossary("PSU", "+12V")}
                    title="Aprender qué es el riel +12V real"
                  >
                    ? +12V
                  </button>
                </div>
                <b>{checkResult.psu} W reales</b>
                <span className="muted" style={{ fontSize: 11 }}>
                  DC-to-DC / Cybenetics o 80+
                </span>
              </div>
            </div>

            <div className="stack">
              <Bar
                label={`Techo GPU (${checkGpu.name} a ${checkRes})`}
                value={checkResult.gpuLimit}
                max={220}
                display={`~${Math.round(checkResult.gpuLimit)} FPS`}
                highlight={checkResult.limiter !== "CPU"}
              />
              <Bar
                label={`Techo CPU (${checkCpu.name})`}
                value={checkResult.cpuLimit}
                max={220}
                display={`~${Math.round(checkResult.cpuLimit)} FPS`}
                highlight={checkResult.limiter === "CPU"}
              />
            </div>

            <div className="alerts">
              {checkResult.alerts.map((a, i) => (
                <div key={i} className={`alert ${a.level === "crit" ? "crit" : ""}`}>
                  <span className="alert-lv">
                    {a.level === "crit" ? "[ ALERTA ]" : a.level === "warn" ? "[ AVISO ]" : "[ OK ✓ ]"}
                  </span>
                  <div>
                    <b>{a.title}</b>
                    <p>{a.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {checkResult.gpuUpgrades.length > 0 ? (
              <div className="stack">
                <span className="label">MEJORAS DE GPU RECOMENDADAS PARA {checkRes} (SIN CUELLO DE VRAM)</span>
                <div className="grid-3">
                  {checkResult.gpuUpgrades.map((g) => (
                    <div key={g.id} className="stat stack" style={{ justifyContent: "space-between" }}>
                      <div>
                        <span className="label">
                          {g.brand} · {g.vram} GB
                        </span>
                        <b>{g.name}</b>
                        <span className="muted" style={{ fontSize: 12 }}>
                          ~{Math.round(gpuFps(g, checkRes))} FPS a {checkRes} · MSRP {usd(g.msrp)}
                        </span>
                      </div>
                      <BuyLinks id={g.id} query={`${g.brand} ${g.name}`} streetUsd={g.streetUsd} />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </Panel>
      ) : null}

      {/* ────────────────── 03: COMPARE ────────────────── */}
      {mode === "compare" ? (
        <Panel title="nexo.benchmark.compare" badge={`[ ${cmpKind} // ${cmpKind === "GPU" ? cmpRes : "1080P GAMING"} ]`} inverted>
          <div className="stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div className="row">
                <span className="label">Tipo:</span>
                {(["GPU", "CPU"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="chip"
                    aria-pressed={cmpKind === k}
                    onClick={() => setCmpKind(k)}
                  >
                    [ {k}s ]
                  </button>
                ))}
              </div>

              {cmpKind === "GPU" ? (
                <div className="row">
                  <span className="label">Resolución:</span>
                  {RESOLUTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="chip"
                      aria-pressed={cmpRes === r}
                      onClick={() => setCmpRes(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {cmpKind === "GPU" ? (
              <>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="gpu-a" className="label">
                      [ GPU A ]
                    </label>
                    <select id="gpu-a" className="select" value={gpuAId} onChange={(e) => setGpuAId(e.target.value)}>
                      {GPUS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.vram} GB · {usd(g.msrp)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="gpu-b" className="label">
                      [ GPU B ]
                    </label>
                    <select id="gpu-b" className="select" value={gpuBId} onChange={(e) => setGpuBId(e.target.value)}>
                      {GPUS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.vram} GB · {usd(g.msrp)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(() => {
                  const fpsA = gpuFps(gpuA, cmpRes);
                  const fpsB = gpuFps(gpuB, cmpRes);
                  const maxFps = Math.max(fpsA, fpsB, 100);
                  const diffPct = Math.round(((fpsA - fpsB) / Math.max(1, fpsB)) * 100);
                  const valA = gpuValue(gpuA);
                  const valB = gpuValue(gpuB);
                  return (
                    <div className="stack">
                      <Bar
                        label={`${gpuA.name} (${gpuA.vram} GB)`}
                        value={fpsA}
                        max={maxFps}
                        display={`~${Math.round(fpsA)} FPS`}
                        highlight={fpsA >= fpsB}
                      />
                      <Bar
                        label={`${gpuB.name} (${gpuB.vram} GB)`}
                        value={fpsB}
                        max={maxFps}
                        display={`~${Math.round(fpsB)} FPS`}
                        highlight={fpsB > fpsA}
                      />

                      <table className="cmp">
                        <thead>
                          <tr>
                            <th>Métrica</th>
                            <th>{gpuA.name}</th>
                            <th>{gpuB.name}</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>FPS est. ({cmpRes} Ultra)</td>
                            <td className={fpsA >= fpsB ? "win" : "lose"}>~{Math.round(fpsA)} FPS</td>
                            <td className={fpsB > fpsA ? "win" : "lose"}>~{Math.round(fpsB)} FPS</td>
                          </tr>
                          <tr>
                            <td>VRAM / Bus</td>
                            <td className={gpuA.vram >= gpuB.vram ? "win" : "lose"}>
                              {gpuA.vram} GB ({gpuA.bus}-bit)
                            </td>
                            <td className={gpuB.vram > gpuA.vram ? "win" : "lose"}>
                              {gpuB.vram} GB ({gpuB.bus}-bit)
                            </td>
                          </tr>
                          <tr>
                            <td>FPS por US$100 (MSRP)</td>
                            <td className={valA >= valB ? "win" : "lose"}>{valA.toFixed(1)} FPS/$100</td>
                            <td className={valB > valA ? "win" : "lose"}>{valB.toFixed(1)} FPS/$100</td>
                          </tr>
                          <tr>
                            <td>Consumo (TBP)</td>
                            <td className={gpuA.tbp <= gpuB.tbp ? "win" : "lose"}>{gpuA.tbp} W</td>
                            <td className={gpuB.tbp < gpuA.tbp ? "win" : "lose"}>{gpuB.tbp} W</td>
                          </tr>
                          <tr>
                            <td>Reescalado</td>
                            <td>{gpuA.upscaler}</td>
                            <td>{gpuB.upscaler}</td>
                          </tr>
                        </tbody>
                      </table>

                      <div className="verdict">
                        DIFERENCIA //{" "}
                        {diffPct === 0
                          ? `Empate técnico a ${cmpRes}. Decide por VRAM (${gpuA.vram} vs ${gpuB.vram} GB) y precio en tu país.`
                          : diffPct > 0
                            ? `${gpuA.name} rinde ~${diffPct}% más a ${cmpRes} (${gpuA.vram} GB vs ${gpuB.vram} GB VRAM).`
                            : `${gpuB.name} rinde ~${Math.abs(diffPct)}% más a ${cmpRes} (${gpuB.vram} GB vs ${gpuA.vram} GB VRAM).`}
                      </div>

                      <div className="grid-2">
                        <div className="stat stack">
                          <b>{gpuA.name}</b>
                          <BuyLinks id={gpuA.id} query={`${gpuA.brand} ${gpuA.name}`} streetUsd={gpuA.streetUsd} />
                        </div>
                        <div className="stat stack">
                          <b>{gpuB.name}</b>
                          <BuyLinks id={gpuB.id} query={`${gpuB.brand} ${gpuB.name}`} streetUsd={gpuB.streetUsd} />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="cpu-a" className="label">
                      [ CPU A ]
                    </label>
                    <select id="cpu-a" className="select" value={cpuAId} onChange={(e) => setCpuAId(e.target.value)}>
                      {CPUS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.socket} · {usd(c.msrp)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="cpu-b" className="label">
                      [ CPU B ]
                    </label>
                    <select id="cpu-b" className="select" value={cpuBId} onChange={(e) => setCpuBId(e.target.value)}>
                      {CPUS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.socket} · {usd(c.msrp)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(() => {
                  const diffPct = Math.round(((cpuA.gaming - cpuB.gaming) / Math.max(1, cpuB.gaming)) * 100);
                  const valA = cpuValue(cpuA);
                  const valB = cpuValue(cpuB);
                  return (
                    <div className="stack">
                      <Bar
                        label={`${cpuA.name} (${cpuA.socket})`}
                        value={cpuA.gaming}
                        max={100}
                        display={`${cpuA.gaming} pts (~${Math.round(cpuCap(cpuA))} FPS techo)`}
                        highlight={cpuA.gaming >= cpuB.gaming}
                      />
                      <Bar
                        label={`${cpuB.name} (${cpuB.socket})`}
                        value={cpuB.gaming}
                        max={100}
                        display={`${cpuB.gaming} pts (~${Math.round(cpuCap(cpuB))} FPS techo)`}
                        highlight={cpuB.gaming > cpuA.gaming}
                      />

                      <table className="cmp">
                        <thead>
                          <tr>
                            <th>Métrica</th>
                            <th>{cpuA.name}</th>
                            <th>{cpuB.name}</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Índice Gaming 1080p</td>
                            <td className={cpuA.gaming >= cpuB.gaming ? "win" : "lose"}>{cpuA.gaming} pts</td>
                            <td className={cpuB.gaming > cpuA.gaming ? "win" : "lose"}>{cpuB.gaming} pts</td>
                          </tr>
                          <tr>
                            <td>Núcleos / Hilos</td>
                            <td className={cpuA.cores >= cpuB.cores ? "win" : "lose"}>
                              {cpuA.cores}C / {cpuA.threads}T
                            </td>
                            <td className={cpuB.cores > cpuA.cores ? "win" : "lose"}>
                              {cpuB.cores}C / {cpuB.threads}T
                            </td>
                          </tr>
                          <tr>
                            <td>Plataforma / RAM</td>
                            <td>
                              {cpuA.socket} ({cpuA.ram})
                            </td>
                            <td>
                              {cpuB.socket} ({cpuB.ram})
                            </td>
                          </tr>
                          <tr>
                            <td>Valor gaming / US$100</td>
                            <td className={valA >= valB ? "win" : "lose"}>{valA.toFixed(1)} pts/$100</td>
                            <td className={valB > valA ? "win" : "lose"}>{valB.toFixed(1)} pts/$100</td>
                          </tr>
                        </tbody>
                      </table>

                      <div className="verdict">
                        VEREDICTO //{" "}
                        {diffPct === 0
                          ? "Empate en juegos. Elige la plataforma con mejor precio de placa + RAM."
                          : diffPct > 0
                            ? `${cpuA.name} rinde ~${diffPct}% más en juegos a 1080p.`
                            : `${cpuB.name} rinde ~${Math.abs(diffPct)}% más en juegos a 1080p.`}
                      </div>

                      <div className="grid-2">
                        <div className="stat stack">
                          <b>{cpuA.name}</b>
                          <BuyLinks id={cpuA.id} query={`${cpuA.brand} ${cpuA.name}`} streetUsd={cpuA.streetUsd} />
                        </div>
                        <div className="stat stack">
                          <b>{cpuB.name}</b>
                          <BuyLinks id={cpuB.id} query={`${cpuB.brand} ${cpuB.name}`} streetUsd={cpuB.streetUsd} />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </Panel>
      ) : null}

      {/* ────────────────── 01: BUILDS ────────────────── */}
      {mode === "builds" ? (
        <Panel title="nexo.builds.dic2026" badge="[ 3 NIVELES // PRECIOS REALES DIC 2026 ]" inverted>
          <div className="market-banner">
            <p>
              <b>MERCADO DIC 2026:</b> 32 GB DDR5 ronda <b>US$470–$540</b> (y $545–$760 equiv. LATAM) y 1 TB SSD ronda{" "}
              <b>US$146–$175</b>. Arrancamos con 500 GB en entrada y DDR4 en gama media para proteger tu GPU.{" "}
              <span className="muted">
                Referencias aproximadas en Amazon US, Colombia, México y Argentina (sin enlaces de afiliado).
              </span>
            </p>
            <button type="button" className="alt-toggle" onClick={() => openGlossary("ALL")}>
              [ ? ¿NO ENTIENDES UNA SIGLA? ]
            </button>
          </div>

          <div className="country-bar" role="group" aria-label="Filtrar precios por país">
            <div className="row" style={{ gap: 6 }}>
              <span className="label">Tu país:</span>
              {REGION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="chip"
                  aria-pressed={region === opt.id}
                  onClick={() => setRegion(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="muted" style={{ fontSize: 11 }}>
              {REGION_OPTIONS.find((r) => r.id === region)?.note}
            </span>
          </div>

          <div className="builds-grid">
            {BUILDS.map((b) => {
              const activeRouteId = selectedRoutes[b.id] ?? b.defaultRouteId;
              const route = b.routes.find((r) => r.id === activeRouteId) ?? b.routes[0];
              const isUsedRoute =
                route.id.includes("usada") ||
                route.parts.some((pt) => pt.role === "GPU" && pt.prices.some((pr) => pr.region === "USADA"));
              const localEst = formatLocalEstimate(route.budgetUsd, region);
              return (
                <article key={b.id} className={`build${b.featured ? " featured" : ""}`}>
                  <div className="row" style={{ justifyContent: "space-between", gap: 6 }}>
                    <span className="label">{b.tier}</span>
                    <span className={`cond-badge${isUsedRoute ? " warn" : " ok"}`}>
                      {isUsedRoute ? "GPU USADA C/ GARANTÍA" : "TODO NUEVO"}
                    </span>
                  </div>
                  <div className="row" style={{ justifyContent: "space-between", gap: 6 }}>
                    <span className={`badge${b.featured ? " inv" : ""}`} style={{ whiteSpace: "normal" }}>
                      {route.budgetLabel}
                    </span>
                    {localEst ? <span className="local-est">{localEst}</span> : null}
                  </div>

                  {b.routes.length > 1 ? (
                    <div className="build-routes" role="group" aria-label={`Rutas para ${b.tier}`}>
                      {b.routes.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className="route-btn"
                          aria-pressed={route.id === r.id}
                          onClick={() => setSelectedRoutes((prev) => ({ ...prev, [b.id]: r.id }))}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div>
                    <div className="h2">{route.title}</div>
                    <span className="label">{route.target}</span>
                  </div>
                  <p className="text">{route.summary}</p>

                  <div className="part-list">
                    {route.parts.map((p) => {
                      const altKey = `${route.id}:${p.role}`;
                      const isOpen = Boolean(openAlts[altKey]);
                      const hasAlts = Boolean(p.alternatives && p.alternatives.length > 0);
                      const visiblePrices = getVisiblePrices(p.prices, region);
                      return (
                        <div key={altKey} className="part-card">
                          <div className="part-main">
                            <div className="part-thumb">
                              <Image src={p.image} alt={p.name} width={72} height={72} unoptimized />
                            </div>
                            <div className="part-info">
                              <div className="part-head">
                                <span className="row" style={{ gap: 5 }}>
                                  <span className="part-role">[{p.role}]</span>
                                  <button
                                    type="button"
                                    className="role-help"
                                    aria-label={`Aprender qué significa ${p.role}`}
                                    title={`Entender términos de ${p.role}`}
                                    onClick={() => openGlossary(ROLE_TO_GLOSSARY[p.role])}
                                  >
                                    ?
                                  </button>
                                </span>
                                <span className="part-voice">{p.shortVoice}</span>
                              </div>
                              <div className="part-name">{p.name}</div>
                              <div className="price-ref-row">
                                {visiblePrices.items.map((pr, idx) => (
                                  <span
                                    key={idx}
                                    className={`price-pill${pr.match ? " region-match" : pr.hi ? " hi" : ""}`}
                                  >
                                    {pr.label}
                                  </span>
                                ))}
                                {visiblePrices.fallback ? (
                                  <span className="price-pill muted">Sin ref. {region} directa</span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          {hasAlts ? (
                            <>
                              <button
                                type="button"
                                className="alt-toggle"
                                aria-expanded={isOpen}
                                onClick={() => setOpenAlts((prev) => ({ ...prev, [altKey]: !isOpen }))}
                              >
                                {isOpen
                                  ? `[ − OCULTAR ALTERNATIVAS ]`
                                  : `[ + ${p.alternatives!.length} ALTERNATIVA${p.alternatives!.length > 1 ? "S" : ""} CONFIABLE${p.alternatives!.length > 1 ? "S" : ""} ]`}
                              </button>
                              {isOpen ? (
                                <div className="alt-drawer">
                                  {p.alternatives!.map((alt, i) => {
                                    const altIsUsed = alt.prices.some((x) => x.region === "USADA");
                                    const altPrices = getVisiblePrices(alt.prices, region);
                                    return (
                                      <div key={i} className="alt-item">
                                        <div className="alt-thumb-head">
                                          {alt.image ? (
                                            <div className="alt-thumb">
                                              <Image src={alt.image} alt={alt.name} width={36} height={36} unoptimized />
                                            </div>
                                          ) : null}
                                          <div style={{ minWidth: 0, flex: 1 }}>
                                            <b>{alt.name}</b>
                                            <div className="price-ref-row">
                                              <span className={`cond-badge tiny${altIsUsed ? " warn" : " ok"}`}>
                                                {altIsUsed ? "USADA" : "NUEVA"}
                                              </span>
                                              {altPrices.items.map((pr, j) => (
                                                <span
                                                  key={j}
                                                  className={`price-pill${pr.match ? " region-match" : ""}`}
                                                >
                                                  {pr.label}
                                                </span>
                                              ))}
                                            </div>
                                          </div>
                                        </div>
                                        {alt.note ? <span>{alt.note}</span> : null}
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : null}
                            </>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>

                  <div className="row" style={{ marginTop: "auto", paddingTop: 8 }}>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => loadBuildIntoAuditor(route.cpuId, route.gpuId, route.ramGb, route.res)}
                    >
                      [ AUDITAR ESTE PC ]
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => {
                        const txt =
                          `${route.title} (${route.budgetLabel})\n` +
                          route.parts
                            .map((p) => `- ${p.role}: ${p.name} [${p.prices.map((x) => x.label).join(" / ")}]`)
                            .join("\n") +
                          `\n\nMás detalles y glosario: https://nexo-lab-web.vercel.app/`;
                        navigator.clipboard?.writeText(txt);
                        setCopiedId(route.id);
                        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
                        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 2200);
                      }}
                    >
                      {copiedId === route.id ? "[ COPIADO ✓ ]" : "[ COPIAR LISTA ]"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </Panel>
      ) : null}

      {/* ────────────────── VIDEOS DEL CANAL ────────────────── */}
      <section className="videos-section" aria-label="Guías en video de Nexo Lab">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <span className="label">GUÍAS EN VIDEO // @NEXOLABCO21</span>
          <a
            href="https://www.youtube.com/@nexolabco21"
            target="_blank"
            rel="noopener noreferrer"
            className="alt-toggle"
            style={{ textDecoration: "none" }}
          >
            [ IR AL CANAL EN YOUTUBE ↗ ]
          </a>
        </div>
        <div className="videos-grid">
          {CHANNEL_VIDEOS.map((v) => (
            <article key={v.id} className="video-card">
              <span className="part-role">[ {v.tag} ]</span>
              <h3>{v.title}</h3>
              <p className="text">{v.summary}</p>
              <div className="row" style={{ marginTop: "auto", paddingTop: 6 }}>
                <a href={v.url} target="_blank" rel="noopener noreferrer" className="btn">
                  [ VER VIDEO ↗ ]
                </a>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    if (v.targetMode === "learn") {
                      openGlossary(v.learnCategory ?? "ALL");
                    } else {
                      setMode(v.targetMode);
                      scrollToPanel();
                    }
                  }}
                >
                  {v.ctaLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div>
          <b>FUENTES TÉCNICAS Y PRECIOS ({DATA_VERIFIED_AT}):</b> Los FPS e índices se basan en promedios públicos de
          rasterizado nativo; los precios mostrados son referencias aproximadas por tienda consultadas el 8 de diciembre de
          2026 y fluctúan semanalmente según stock e impuestos locales.
        </div>
        <ul>
          {SOURCES.map((s) => (
            <li key={s.name}>
              ·{" "}
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.name}
              </a>{" "}
              — {s.use}
            </li>
          ))}
        </ul>
        <div>
          Transparencia:{" "}
          {hasAffiliateConfig()
            ? "Algunos enlaces pueden incluir código de afiliado de Nexo Lab (@NexoLabCO21) sin costo extra para ti."
            : "Actualmente Nexo Lab (@NexoLabCO21) no utiliza enlaces de afiliado activos; los precios y alternativas son 100 % informativos."}
        </div>
      </footer>
    </main>
  );
}
