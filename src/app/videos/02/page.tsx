import { Film } from "@/components/Film";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "Fuente, placa y memoria RAM",
  "Revisa los tres componentes que pueden limitar tu equipo.",
  "/videos/02",
);
export default function Page() {
  return <Film number={2} />;
}
