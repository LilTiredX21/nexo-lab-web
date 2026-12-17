import { pageMeta } from "@/lib/meta";
import { Compare } from "@/components/Tools";

export const metadata = pageMeta(
  "Comparador",
  "Compara rendimiento, especificaciones y precios de CPU y GPU.",
  "/comparador",
);
export default function Page() {
  return (
    <>
      <Compare />
    </>
  );
}
