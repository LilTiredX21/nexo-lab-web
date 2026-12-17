import { Film } from "@/components/Film";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "RTX 5060 Ti vs. RX 9060 XT",
  "Compara 8 y 16 GB, precios regionales y rendimiento.",
  "/videos/04",
);
export default function Page() {
  return <Film number={4} />;
}
