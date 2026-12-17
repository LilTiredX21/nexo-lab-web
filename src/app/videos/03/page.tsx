import { Film } from "@/components/Film";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "Tres presupuestos para jugar",
  "Personaliza las piezas y calcula cuánto puedes gastar.",
  "/videos/03",
);
export default function Page() {
  return <Film number={3} />;
}
