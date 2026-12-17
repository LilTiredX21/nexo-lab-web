import { pageMeta } from "@/lib/meta";
import { Episodes } from "@/components/NexoTerminal";

export const metadata = pageMeta(
  "Videos y guías",
  "De YouTube a tu lista de compra.",
  "/videos",
);
export default function Page() {
  return (
    <>
      <div className="intro">
        <div>
          <small className="accent">Canal / Nexo Lab</small>
          <h1>
            Videos y guías<em>.</em>
          </h1>
          <p>Elige un episodio para abrir su herramienta.</p>
        </div>
      </div>
      <Episodes />
    </>
  );
}
