import { pageMeta } from "@/lib/meta";
import { Builds } from "@/components/Builds";
import { Tools, Episodes } from "@/components/NexoTerminal";
export const metadata = pageMeta(
  "Inicio",
  "Presupuestos y herramientas para armar tu PC",
  "/",
);
export default function Page() {
  return (
    <>
      <Builds home />
      <Tools />
      <section className="block">
        <small className="accent">Desde YouTube</small>
        <h2>Guías del canal</h2>
        <Episodes />
      </section>
    </>
  );
}
