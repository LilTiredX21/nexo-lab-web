import { pageMeta } from "@/lib/meta";
import { RamGuide } from "@/components/Tools";

export const metadata = pageMeta(
  "DDR4 frente a DDR5",
  "Calcula cuánto puedes dedicar a la gráfica.",
  "/guias/ram-y-grafica",
);
export default function Page() {
  return (
    <>
      <RamGuide />
    </>
  );
}
