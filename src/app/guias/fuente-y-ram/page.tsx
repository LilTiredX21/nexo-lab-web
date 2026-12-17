import { pageMeta } from "@/lib/meta";
import { Academy } from "@/components/Academy";

export const metadata = pageMeta(
  "Fuente y RAM",
  "Entiende el riel de 12 V y elige una fuente.",
  "/guias/fuente-y-ram",
);
export default function Page() {
  return (
    <>
      <Academy psu />
    </>
  );
}
