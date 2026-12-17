import { gpuFps, type Resolution } from "@/lib/estimate";
import { GPUS, type Gpu } from "@/data/gpus";
export const games: [string, number][] = [
  ["Delta Force", 105],
  ["God of War Ragnarök", 101],
  ["The Last of Us Part I", 65],
  ["Oblivion Remastered", 41],
];
export const source =
  "https://www.techspot.com/review/2996-amd-radeon-9060-xt/";
const ref = GPUS.find((g) => g.id === "rx-9060-xt-16")!;
export function gameRate(g: Gpu, res: Resolution, n: number) {
  if (g.vram < 8 || !g.fps1440 || (res === "4K" && g.vram < 12)) return null;
  return Math.round((n * gpuFps(g, res)) / gpuFps(ref, "1440p"));
}
export function GameBars({ a, b, res }: { a: Gpu; b: Gpu; res: Resolution }) {
  const rows = games.map(([title, n]) => ({
    title,
    x: gameRate(a, res, n),
    y: gameRate(b, res, n),
  }));
  const max = Math.max(1, ...rows.flatMap((g) => [g.x || 0, g.y || 0]));
  return (
    <div className="battle">
      <h3>Juegos a {res}</h3>
      <p className="caption">
        A · {a.name}　 B · {b.name}
      </p>
      {rows.map(({ title, x, y }) => (
        <div className="match" key={title}>
          <b>{title}</b>
          {[x, y].map((v, i) => (
            <div className="barline" key={i}>
              <span>{i ? "B" : "A"}</span>
              {v ? (
                <>
                  <i>
                    <em style={{ width: (100 * v) / max + "%" }} />
                  </i>
                  <strong>
                    {[a, b][i].id === ref.id && res === "1440p" ? "" : "≈ "}
                    {v} FPS
                  </strong>
                </>
              ) : (
                <span>Sin datos suficientes</span>
              )}
            </div>
          ))}
        </div>
      ))}
      <p className="caption">
        <a href={source} target="_blank" rel="noreferrer">
          Benchmark verificado · TechSpot
        </a>{" "}
        en RX 9060 XT 16 GB a 1440p con Ryzen 7 9800X3D. Las cifras con ≈ son
        estimaciones por GPU. El procesador y los ajustes pueden cambiar el
        resultado.
      </p>
    </div>
  );
}
