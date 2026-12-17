import { pageMeta } from "@/lib/meta";
import { Builds } from "@/components/Builds";

export const metadata = pageMeta(
  "PC gamer · Guía de diciembre de 2026",
  "Las configuraciones de la guía de YouTube por país.",
  "/guias/pc-gamer-diciembre-2026",
);
export default function Page() {
  return (
    <>
      <Builds />
    </>
  );
}
