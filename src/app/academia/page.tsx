import { pageMeta } from "@/lib/meta";
import { Academy } from "@/components/Academy";

export const metadata = pageMeta(
  "Academia",
  "Glosario de hardware con ejemplos de compra.",
  "/academia",
);
export default function Page() {
  return (
    <>
      <Academy />
    </>
  );
}
