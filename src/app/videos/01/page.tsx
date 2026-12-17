import { Film } from "@/components/Film";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "Cómo combinar CPU y GPU",
  "Prueba tu procesador y tu gráfica a distintas resoluciones.",
  "/videos/01",
);
export default function Page() {
  return <Film number={1} />;
}
