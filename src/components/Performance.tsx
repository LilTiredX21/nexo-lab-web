import { CPUS } from "@/data/cpus";
import { GPUS } from "@/data/gpus";
import { gpuFps, runCheck, cpuCap, type Resolution } from "@/lib/estimate";
import { Tower } from "./Tower";
const games: [string, number][] = [
  ["Delta Force", 105],
  ["God of War Ragnarök", 101],
  ["The Last of Us Part I", 65],
  ["Oblivion Remastered", 41],
];
export function Performance({
  cpu,
  gpu,
  ram,
  res,
  board,
  memory,
  power,
  tier,
}: {
  cpu: string;
  gpu: string;
  ram: number;
  res: Resolution;
  board: string;
  memory: string;
  power: string;
  tier: number;
}) {
  const c = CPUS.find((i) => i.id === cpu),
    g = GPUS.find((i) => i.id === gpu);
  if (!c || !g)
    return <p>Faltan datos del modelo para estimar el rendimiento.</p>;
  const socket = /B550|A520/.test(board)
    ? "AM4"
    : /B650|B850|A620/.test(board)
      ? "AM5"
      : /B760|B660/.test(board)
        ? "LGA1700"
        : "";
  const ddr = memory.match(/DDR[45]/)?.[0],
    watts = Number(power.match(/(\d{3,4})\s*W/i)?.[1]);
  const check = runCheck(c, g, ram, res);
  const ref = GPUS.find((x) => x.id === "rx-9060-xt-16")!;
  const ratio = gpuFps(g, res) / gpuFps(ref, "1440p");
  const checks: [boolean, string][] = [
    [!!socket && socket === c.socket, "Socket " + c.socket],
    [
      !!ddr &&
        c.ram.includes(ddr) &&
        ddr === (socket === "AM5" ? "DDR5" : "DDR4"),
      ddr || "RAM",
    ],
    [watts >= check.psu, "Potencia estimada ≥ " + check.psu + " W"],
  ];
  return (
    <div className="performance">
      <div>
        <h3>Tu configuración</h3>
        <Tower label={g.name} tier={tier} />
      </div>
      <div>
        <small className="accent">Estimación · {res}</small>
        <h3>
          {c.name} + {g.name}
        </h3>
        {games.map(([title, n]) => {
          const fps = Math.round(Math.min(n * ratio, cpuCap(c)));
          return (
            <div className="game" key={title}>
              <span>{title}</span>
              <div className="meter">
                <i style={{ width: Math.min(100, fps / 2) + "%" }} />
              </div>
              <b>≈ {fps} FPS</b>
            </div>
          );
        })}
        <div className="checks">
          {checks.map(([ok, label]) => (
            <span key={label} className={ok ? "accent" : "warning"}>
              {ok ? "✓ " : "Revisar · "}
              {label}
            </span>
          ))}
        </div>
        <details>
          <summary>Cómo estimamos los FPS y qué falta revisar</summary>
          <p>
            Partimos de las{" "}
            <a
              href="https://www.techspot.com/review/2996-amd-radeon-9060-xt/"
              target="_blank"
              rel="noreferrer"
            >
              pruebas de TechSpot con RX 9060 XT de 16 GB a 1440p
            </a>
            . Ajustamos cada promedio por el rendimiento relativo de la GPU a tu
            resolución y aplicamos el límite estimado de la CPU. Son
            aproximaciones, pueden variar según el juego y los ajustes.
          </p>
          <p>
            El esquema es ilustrativo. Verificamos socket, generación de RAM y
            potencia orientativa en estas listas. Comprueba la potencia
            recomendada por el fabricante de la tarjeta, BIOS, conectores y
            espacio del gabinete antes de comprar.
          </p>
        </details>
      </div>
    </div>
  );
}
